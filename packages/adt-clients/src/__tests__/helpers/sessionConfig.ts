/**
 * Test configuration helper
 * Provides SAP configuration from environment variables
 */

import type { AgentOptions } from 'node:https';
import {
  BasicAuthProvider,
  TokenAuthProvider,
} from '@mcp-abap-adt/auth-providers';
import {
  type ConnectionSpec,
  type CreatedConnection,
  createConnection,
  type OnPremHttpSpec,
  type SapConfig,
  type SapHttpConfig,
  type SapRfcConfig,
} from '@mcp-abap-adt/connection';
import type { IAdtClientOptions } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  ISessionLifecycleAware,
} from '@mcp-abap-adt/interfaces-adt-connection';
import type { IAuthProvider } from '@mcp-abap-adt/interfaces-auth';
import type { ISapRfcLogon } from '@mcp-abap-adt/interfaces-auth-sap';
import type { ILogger } from '@mcp-abap-adt/interfaces-utils';
import { AdtClient } from '../../clients/AdtClient';
import { getSystemInformation } from '../../utils/systemInfo';
import { rememberApplicationServer } from './appServerRouting';
import { failureOf } from './contract';
import {
  RFC_ADDRESS_KEYS,
  RFC_APPLICATION_SERVER_KEYS,
  RFC_MESSAGE_SERVER_KEYS,
  sapIsConfigured,
  statedEnv,
  statedTarget,
} from './sapConfigured';
import {
  type ISessionMaterial,
  type ISessionSharing,
  publishSessionMaterial,
  readSessionMaterial,
  withSessionSharing,
} from './sharedSession';
import { createConnectionLogger, createRunIntegrityLogger } from './testLogger';
import { withWireLog } from './wireLog';

export { sapIsConfigured };

/**
 * What a test's `beforeAll` does when setup threw.
 *
 * Returns `false` — meaning "no SAP here, skip" — for the one case that is
 * genuinely a skip, and rethrows everything else.
 *
 * This exists because the shape it replaces was a trap. Every test file caught
 * whatever setup threw, warned "No .env file or SAP configuration found", and
 * set `hasConfig = false`; every `it` then returned early and the file reported
 * PASS. So an incomplete configuration, a token that expired mid-run, or a
 * connector that could not open a session all produced the same thing: a green
 * run that had tested nothing, explaining itself with a sentence that was false
 * on a machine where SAP was configured perfectly well.
 *
 * A skip is now only ever "there is no SAP here". Anything else fails, loudly,
 * naming what actually went wrong.
 */
export function skipUnlessConfigured(error: unknown, logger: ILogger): false {
  if (!sapIsConfigured()) {
    logger.warn?.(
      '⚠️ Skipping tests: neither SAP_URL nor an RFC address is set — no system to run against.',
    );
    return false;
  }
  const reason = error instanceof Error ? error.message : String(error);
  throw new Error(
    `Test setup failed against ${statedTarget()} — this is a failure, not a skip.\n` +
      `  ${reason}\n\n` +
      'SAP is configured on this machine, so the setup was expected to work. ' +
      'Check test-config.yaml (environment.system must be "onprem" or "cloud"), ' +
      'the credentials in .env, and that the system is reachable.',
    { cause: error },
  );
}

/**
 * The wire, `environment.connection_type`: `'http'` or `'rfc'`, as stated.
 * Required: absent or any other value is refused naming the key — the
 * configuration comes from outside the type system, and the wire is never
 * guessed.
 *
 * Exported because a suite occasionally has to know. `available_in` gates on the
 * kind of system; this gates on the wire.
 */
export function getConnectionType(): 'http' | 'rfc' {
  const { getEnvironmentConfig } = require('./test-helper');
  // A configuration that cannot be read throws: reading it as "http" would
  // run a test on a wire nobody configured.
  const stated = getEnvironmentConfig()?.connection_type;
  if (stated === 'http' || stated === 'rfc') return stated;
  throw new Error(
    'environment.connection_type is not "http" or "rfc": state the wire in test-config.overlay.yaml — it is never guessed',
  );
}

/**
 * A boolean the system's configuration must state under `environment` —
 * `environment.<name>` in the overlay. Required: absent or not a boolean is
 * refused naming the key; there is no default and no environment variable.
 */
export function requiredEnvironmentFlag(name: string): boolean {
  const { getEnvironmentConfig } = require('./test-helper');
  const value = getEnvironmentConfig()?.[name];
  if (typeof value !== 'boolean') {
    throw new Error(
      `environment.${name} is not set (found ${JSON.stringify(value)}): state true or false for this system in test-config.overlay.yaml`,
    );
  }
  return value;
}

/** How an RFC refusal of the test configuration starts. */
const RFC_CONFIG =
  'The test configuration is RFC (environment.connection_type "rfc")';

/** Where an RFC address is stated, said the same way in every refusal. */
const RFC_ADDRESS_HINT =
  'set SAP_ASHOST and SAP_SYSNR, or SAP_MSHOST with SAP_MSSERV or SAP_SYSID and SAP_GROUP';

/** The keys of `keys` that the environment states. */
function statedKeys(keys: readonly string[]): string[] {
  return keys.filter((key) => statedEnv(key) !== undefined);
}

/**
 * The RFC address the environment states, read as given: one application
 * server, or one message server with its service and group. Refused, naming
 * keys only, when two addresses, none, or an incomplete one is stated.
 */
type StatedRfcAddress =
  | { kind: 'application-server'; ashost: string; sysnr: string }
  | {
      kind: 'message-server';
      mshost: string;
      group: string;
      msserv: string;
      sysid: string | undefined;
    }
  | {
      kind: 'message-server-by-sysid';
      mshost: string;
      group: string;
      sysid: string;
    };

function statedRfcAddress(): StatedRfcAddress {
  const application = statedKeys(RFC_APPLICATION_SERVER_KEYS);
  const message = statedKeys(RFC_MESSAGE_SERVER_KEYS);
  if (application.length > 0 && message.length > 0) {
    throw new Error(
      `${RFC_CONFIG} and states two addresses — an application server and a message server: ${[...application, ...message].join(', ')}`,
    );
  }
  if (application.length === 0 && message.length === 0) {
    throw new Error(`${RFC_CONFIG} and states no address: ${RFC_ADDRESS_HINT}`);
  }
  const lacks = (missing: string[]) =>
    new Error(`${RFC_CONFIG} and its address lacks: ${missing.join(', ')}`);
  if (application.length > 0) {
    const ashost = statedEnv('SAP_ASHOST');
    const sysnr = statedEnv('SAP_SYSNR');
    if (ashost === undefined || sysnr === undefined) {
      throw lacks([
        ...(ashost === undefined ? ['SAP_ASHOST'] : []),
        ...(sysnr === undefined ? ['SAP_SYSNR'] : []),
      ]);
    }
    return { kind: 'application-server', ashost, sysnr };
  }
  const mshost = statedEnv('SAP_MSHOST');
  const msserv = statedEnv('SAP_MSSERV');
  const sysid = statedEnv('SAP_SYSID');
  const group = statedEnv('SAP_GROUP');
  const missing = [
    ...(mshost === undefined ? ['SAP_MSHOST'] : []),
    ...(msserv === undefined && sysid === undefined
      ? ['SAP_MSSERV or SAP_SYSID']
      : []),
    ...(group === undefined ? ['SAP_GROUP'] : []),
  ];
  if (mshost === undefined || group === undefined) throw lacks(missing);
  if (msserv !== undefined) {
    return { kind: 'message-server', mshost, group, msserv, sysid };
  }
  if (sysid !== undefined) {
    return { kind: 'message-server-by-sysid', mshost, group, sysid };
  }
  // Host and group stated, neither service: `missing` names the service.
  throw lacks(missing);
}

/**
 * The RFC configuration: the address, the client and the logon language as
 * stated — no URL, nothing derived, nothing defaulted. The RFC wire logs on
 * with a user and a password.
 */
function rfcConfigFromEnv(): SapRfcConfig {
  if (statedEnv('SAP_URL') !== undefined) {
    throw new Error(
      `${RFC_CONFIG} and states SAP_URL, which an RFC destination does not take: ${RFC_ADDRESS_HINT}`,
    );
  }
  const address = statedRfcAddress();
  const client = statedEnv('SAP_CLIENT');
  const language = statedEnv('SAP_LANGUAGE');
  if (client === undefined || language === undefined) {
    const missing = [
      ...(client === undefined ? ['SAP_CLIENT'] : []),
      ...(language === undefined ? ['SAP_LANGUAGE'] : []),
    ];
    throw new Error(`${RFC_CONFIG} and lacks: ${missing.join(', ')}`);
  }
  const username = process.env.SAP_USERNAME;
  const password = process.env.SAP_PASSWORD;
  if (!username || !password) {
    throw new Error('Missing SAP_USERNAME or SAP_PASSWORD for RFC connection');
  }
  const saprouter = statedEnv('SAP_SAPROUTER');
  const logon: ISapRfcLogon = {
    connectionType: 'rfc',
    authType: 'basic',
    client,
    language,
    username,
    password,
    ...(saprouter === undefined ? {} : { saprouter }),
  };
  switch (address.kind) {
    case 'application-server':
      return { ...logon, ashost: address.ashost, sysnr: address.sysnr };
    case 'message-server':
      return {
        ...logon,
        mshost: address.mshost,
        group: address.group,
        msserv: address.msserv,
        ...(address.sysid === undefined ? {} : { sysid: address.sysid }),
      };
    case 'message-server-by-sysid':
      return {
        ...logon,
        mshost: address.mshost,
        group: address.group,
        sysid: address.sysid,
      };
  }
}

/**
 * The SAP configuration the tests connect with, from the environment.
 *
 * The boundary where the environment enters the type system: the wire is
 * read first (`environment.connection_type`), then each wire's keys. HTTP
 * requires an http(s) `SAP_URL` and takes no RFC address key; RFC takes no
 * URL and states its address, `SAP_CLIENT` and `SAP_LANGUAGE`. A refusal
 * names keys, never a value.
 */
export function getConfig(): SapConfig {
  const connectionType = getConnectionType();
  const rawAuthType = process.env.SAP_AUTH_TYPE;
  const authType = rawAuthType
    ? rawAuthType.split('#')[0].trim().toLowerCase()
    : '';
  // SAP_AUTH_TYPE is required and taken as stated: absent, or a value
  // outside the set, is refused — the mode is never read off the credentials.
  if (!authType) {
    throw new Error(
      'SAP_AUTH_TYPE is not set — state basic, jwt or xsuaa in .env',
    );
  }
  if (!['basic', 'jwt', 'xsuaa'].includes(authType)) {
    throw new Error(
      'SAP_AUTH_TYPE is not one of basic, jwt, xsuaa — fix it in .env',
    );
  }

  // RFC routes through SADT_REST_RFC_ENDPOINT and logs on with a user and a
  // password, whatever the HTTP auth type says.
  if (connectionType === 'rfc') return rfcConfigFromEnv();

  const rfcKeys = statedKeys(RFC_ADDRESS_KEYS);
  if (rfcKeys.length > 0) {
    throw new Error(
      `The test configuration is HTTP (environment.connection_type "http") and states RFC address keys, which HTTP does not take: ${rfcKeys.join(', ')}`,
    );
  }
  const url = statedEnv('SAP_URL');
  if (
    url === undefined ||
    !(url.startsWith('http://') || url.startsWith('https://'))
  ) {
    throw new Error(
      'Missing or invalid SAP_URL: state the http(s) URL of the system in .env',
    );
  }
  const client = statedEnv('SAP_CLIENT');

  const effectiveAuthType: 'basic' | 'jwt' =
    authType === 'basic' ? 'basic' : 'jwt';

  const config: SapHttpConfig = {
    url,
    authType: effectiveAuthType,
  };

  if (client) {
    config.client = client;
  }

  if (effectiveAuthType === 'jwt') {
    const jwtToken = process.env.SAP_JWT_TOKEN;
    if (!jwtToken) {
      throw new Error('Missing SAP_JWT_TOKEN for JWT authentication');
    }
    config.jwtToken = jwtToken;

    const refreshToken = process.env.SAP_REFRESH_TOKEN;
    if (refreshToken) {
      config.refreshToken = refreshToken;
    }

    const uaaUrl = process.env.SAP_UAA_URL || process.env.UAA_URL;
    const uaaClientId =
      process.env.SAP_UAA_CLIENT_ID || process.env.UAA_CLIENT_ID;
    const uaaClientSecret =
      process.env.SAP_UAA_CLIENT_SECRET || process.env.UAA_CLIENT_SECRET;

    if (uaaUrl) config.uaaUrl = uaaUrl;
    if (uaaClientId) config.uaaClientId = uaaClientId;
    if (uaaClientSecret) config.uaaClientSecret = uaaClientSecret;
  } else {
    const username = process.env.SAP_USERNAME;
    const password = process.env.SAP_PASSWORD;
    if (!username || !password) {
      throw new Error(
        'Missing SAP_USERNAME or SAP_PASSWORD for basic authentication',
      );
    }
    config.username = username;
    config.password = password;
  }

  return config;
}

/**
 * The system a config dials, for a message: its URL over HTTP, its address
 * over RFC. Address fields only — no credential.
 */
export function targetOf(config: SapConfig): string {
  if (config.connectionType !== 'rfc') return config.url;
  const router =
    config.saprouter === undefined ? '' : ` saprouter=${config.saprouter}`;
  if (config.ashost !== undefined) {
    return `rfc ashost=${config.ashost} sysnr=${config.sysnr}${router}`;
  }
  const service = [
    ...(config.msserv === undefined ? [] : [`msserv=${config.msserv}`]),
    ...(config.sysid === undefined ? [] : [`sysid=${config.sysid}`]),
  ].join(' ');
  return `rfc mshost=${config.mshost} ${service} group=${config.group}${router}`;
}

/**
 * Resolve masterSystem/responsible for AdtClient options.
 * Cloud: from systeminformation endpoint.
 * On-premise: masterSystem from test-config.yaml, responsible from the SAP_USERNAME
 * env var, upper-cased — the login IS the responsible person here.
 */
export async function resolveSystemContext(
  connection: IAbapConnection,
  isCloud: boolean,
): Promise<
  Pick<
    IAdtClientOptions,
    'masterSystem' | 'responsible' | 'unicode' | 'masterLanguage'
  >
> {
  const { getEnvironmentConfig } = require('./test-helper');
  // Optional master/original language for created objects (e.g. "DE", "ZH").
  // Empty/undefined → the library defaults to EN. Sourced from test-config so
  // each system can pin a language it actually has installed.
  const masterLanguage =
    getEnvironmentConfig().default_master_language || undefined;

  if (isCloud) {
    const answer = await getSystemInformation(connection);
    if (!answer.ok) throw new Error(failureOf(answer, 'system information'));
    const found = answer.getResult().value;
    const systemInfo = found.present ? found.info : undefined;
    return {
      masterSystem: systemInfo?.systemID,
      responsible: systemInfo?.userName,
      unicode: true,
      masterLanguage,
    };
  }
  const envConfig = getEnvironmentConfig();
  const rawUnicode = process.env.SAP_UNICODE;
  const unicode = rawUnicode
    ? rawUnicode.trim().toLowerCase() !== 'false'
    : undefined;
  return {
    masterSystem: envConfig.default_master_system,
    // On-prem the responsible person is simply the logged-on user — cloud is the
    // one that gets it from the system. Upper-cased because the user master
    // record stores it that way and ADT validates against it: the on-premise system answered a
    // package create with `400 Enter a valid user, not okyslytsia, as the person
    // responsible`, on the same credential it had just authenticated.
    responsible: process.env.SAP_USERNAME?.split('#')[0].trim().toUpperCase(),
    unicode,
    masterLanguage,
  };
}

/**
 * Which system the tests are pointed at, from `environment.system`.
 *
 * Stated in the config, never worked out from the URL or the credential: the
 * two systems do not manage sessions the same way, and asking the server which
 * it is does not answer — `/sap/bc/adt/core/http/sessions` replies on both, and
 * its `DELETE` on on-prem leaves the session open while the platform logoff
 * removes it. Whoever wrote the config knows where it points; nothing else does.
 */
export function getTargetSystem(): 'onprem' | 'cloud' {
  const { getEnvironmentConfig } = require('./test-helper');
  const stated = getEnvironmentConfig()?.system;
  if (stated === 'onprem' || stated === 'cloud') return stated;
  throw new Error(
    'test-config.yaml: environment.system must be "onprem" or "cloud". ' +
      'It is not derived from SAP_URL or from the authentication type — a bearer ' +
      'token against on-prem and a communication user against cloud are both ' +
      'ordinary, and guessing gets one of them wrong.',
  );
}

/**
 * Whether each test file works on a session of its own.
 *
 * Read at the call rather than once, so a probe can set it for one file without
 * the module having been imported at a different moment deciding for it.
 */
function perFileSession(): boolean {
  return process.env.PER_FILE_SESSION === '1';
}

/** How a caller of {@link createTestConnection} wants its session. */
export interface ITestConnectionOptions {
  /**
   * Open a session of this connection's own instead of joining the run's.
   *
   * For a second ABAP session that must NOT be the one the test works on —
   * `expectLockReleased` locks from here to prove the test's UNLOCK released
   * what its LOCK took, which the test's own session cannot prove: a lock is
   * granted again to the session that already holds it. The caller closes it
   * with {@link closeOwnTestConnection}; a trial ABAP Cloud account grants two sessions, and
   * this is the second.
   */
  ownSession?: boolean;
  /**
   * The on-premise HTTP wire. Absent: plain `http`. The harness chooses no
   * other: a caller whose system needs another wire names it here. Cloud and
   * RFC have one wire each and ignore it.
   */
  onPremHttpTransport?: OnPremHttpSpec['transport'];
}

/**
 * The run's session material to adopt, or `null` to open a new session.
 *
 * Factored out so the decision is testable without a system: an own session
 * and `PER_FILE_SESSION=1` both answer `null` without reading the material.
 */
export function sessionToJoin(
  options: ITestConnectionOptions = {},
  read: () => ISessionMaterial | null = readSessionMaterial,
): ISessionMaterial | null {
  if (options.ownSession || perFileSession()) return null;
  return read();
}

/**
 * The one place a test gets a connection.
 *
 * Every test used to build its own with `createAbapConnection(config, logger)`,
 * in eighty-six files, which meant eighty-six chances to differ in which system
 * was assumed, which logger was passed, and whether `connect()` was called at
 * all. This takes both from the configuration — where we are dialling, and how
 * we authenticate — and returns a connection that is already open.
 *
 * The logger is the shared one, so every test's connection logs the same way.
 */
export async function createTestConnection(
  logger: ILogger = createConnectionLogger(),
  options: ITestConnectionOptions = {},
): Promise<IAbapConnection & ISessionLifecycleAware & ISessionSharing> {
  const config = getConfig();
  const system = getTargetSystem();
  const credential = credentialFor(config);

  // One instance, one SAP session (connection 16): a new session is a new
  // call to this, never a reconnect of an instance that was disconnected.
  // The system and the wire are stated, as `createConnection` requires.
  const connection = withSessionSharing(
    withWireLogOn(
      createConnection(
        connectionSpec(config, system, credential, logger, {
          onPremHttpTransport: options.onPremHttpTransport,
        }),
      ),
    ),
  );

  // Join the session globalSetup opened, rather than asking for another. A
  // trial ABAP Cloud account grants two at a time, and a suite that took one per file was already
  // spending fifty-three of them on work that is one conversation.
  //
  // No material means nobody published any — a single file run on its own —
  // and opening one is then the right thing.
  // `PER_FILE_SESSION=1` opts out: the file opens its own session and closes it
  // in `afterAll`, instead of joining the run's.
  //
  // An experiment, not a default. What it is for: `E_ABAP_GENPH` is released
  // when the session that took it ends, so a run on one session carries every
  // activation's lock until the very end — and past it, since the teardown's
  // goodbye is dispatched rather than awaited. A session per file would end
  // them file by file.
  //
  // What it costs is the reason it is not the default: sixty-nine sessions
  // where there was one, against a pool this suite has already exhausted twice.
  // Each has to close for that to stay bounded, which is exactly what this
  // measures. HTTP only — an RFC conversation IS its session, and adopts
  // nothing.
  const shared = sessionToJoin(options);
  if (shared) connection.adoptSession(shared);

  // Which application server answers it: the lock-release check routes its
  // second session to the server of the answer just before it (the UNLOCK's).
  rememberApplicationServer(connection);

  // Still connect(): adopting the cookies does not make the connection
  // usable — `isConnected()` is what the connector checks before it sends
  // anything, and only connect() sets it. With the cookies already in the jar
  // this lands on the session that exists instead of opening one; measured, the
  // `SAP_SESSIONID` comes back identical.
  await connection.connect();

  // Say so when the run's session was NOT the one this file ended up on.
  //
  // Compared on the `SAP_SESSIONID` cookie, which is the ABAP session — the
  // thing locks are bound to. NOT on `getSessionId()`: that is our own
  // conversation id, sent as `sap-adt-connection-id`, and `adoptSession()` sets
  // it from the material, so comparing it compares a value with itself. A first
  // version did exactly that and reported a clean run, which proved nothing.
  //
  // A session that dies mid-run takes down whichever test is running, and SAP's
  // `Session Timed Out or Not Found` names the test rather than the cause — so
  // it reads as that test being broken. Measured on premise (BASIS 816): two full runs in seven
  // lost the session once, with the run continuously busy, the session 3m35s
  // old, no logoff from this side and no network event. Whatever the cause, the
  // swap itself should not be silent.
  const abapSession = (cookies: string | null | undefined) =>
    /SAP_SESSIONID_[A-Z0-9_]+=([^;]+)/.exec(cookies ?? '')?.[1];

  if (shared) {
    const before = abapSession(shared.cookies);
    const after = abapSession(connection.exportSession().cookies);
    if (before && after && before !== after) {
      // Not `logger`: the connection logger is `emptyLogger` unless DEBUG_TESTS
      // is set, and a swap nobody sees is the whole problem.
      createRunIntegrityLogger().warn?.(
        `⚠️ Session swapped: the run published ABAP session ${before} but this file is on ${after}. ` +
          'Anything held against the old one — locks, and writes under them — is gone.',
      );
    }
  }

  return connection;
}

/**
 * What releasing a connection needs of it, and no more.
 *
 * Structural rather than an interface from the library: RFC exposes `close()`,
 * HTTP exposes `disconnect()`, and the harness has always had to handle both
 * without knowing which it holds.
 */
export interface IReleasableConnection {
  close?: () => Promise<unknown>;
  disconnect?: () => Promise<unknown>;
  isConnected?: () => boolean;
  flushGoodbye?: () => Promise<unknown>;
}

/**
 * close() first, because RFC has only that; disconnect() is the ADT one.
 *
 * Once per instance: since connection 16 a second `disconnect()` rejects, and
 * an instance whose session already ended — disconnected, or lost — has
 * nothing left to log off.
 */
async function endSession(
  connection: IReleasableConnection | IAbapConnection,
): Promise<void> {
  const conn = connection as IReleasableConnection;
  if (typeof conn.isConnected === 'function' && !conn.isConnected()) return;
  if (typeof conn.close === 'function') {
    await conn.close();
  } else if (typeof conn.disconnect === 'function') {
    await conn.disconnect();
  }
}

/**
 * End a session opened with `createTestConnection(logger, { ownSession: true })`.
 *
 * Unconditional, unlike {@link releaseTestConnection}: the session is this
 * caller's alone, so `disconnect()` — the platform logoff on on-prem — ends
 * only it, and nobody else is on it. `close()` for RFC.
 */
export async function closeOwnTestConnection(
  connection: IReleasableConnection | IAbapConnection | undefined | null,
): Promise<void> {
  if (!connection) return;
  await endSession(connection);
}

/**
 * Give a connection back at the end of a test file.
 *
 * A test file does not own the session it works on. `globalSetup` opens one for
 * the whole run and publishes it; every file adopts that one. On on-prem
 * `disconnect()` is the platform logoff — it ends the session for EVERYONE, so
 * the first file to reach `afterAll` took the session away from every file
 * after it.
 *
 * Measured on premise (BASIS 816): `discovery` and `search` each pass alone; run together, the
 * second one fails `ADT_NOT_CONNECTED` — whichever of the two that is. Remove
 * both `disconnect()` calls and both pass. Across the full suite it cost 38 red
 * suites, and worse, some green ones: a dead session sends
 * `isModernAdtSystem()` into its `catch`, which reports the system as legacy,
 * so files skipped their tests as "not available for legacy environment" and
 * reported PASS having run nothing. `sqlQuery.test.ts` passed that way in the
 * full run and fails when run alone.
 *
 * So a file releases only a session it opened itself — the single-file run,
 * where nobody published shared material and the session would otherwise sit
 * until the server's idle timeout.
 */
export async function releaseTestConnection(
  connection: IReleasableConnection | IAbapConnection | undefined | null,
): Promise<void> {
  if (!connection) return;
  // Material on disk means the run owns the session, and `globalTeardown` is
  // the one place that knows the run is over — unless this file opened its own,
  // in which case it is the one place that knows to close it.
  if (!perFileSession() && readSessionMaterial()) return;
  await endSession(connection);
}

/**
 * End the session mid-file and take a fresh one, on a new instance.
 *
 * `cleanup_session_after_test` exists to drop locks a failed step left behind,
 * by ending the session holding them. On a shared session that is still a
 * logoff for everyone, so the replacement must be published — otherwise the
 * files that follow adopt the session this just ended, which is the same defect
 * one level down.
 *
 * Returns the new connection: since connection 16 one instance is one SAP
 * session, so the instance given here is spent once its session ends and
 * `connect()` on it is refused. The caller works on the returned one from
 * here on — and so must anything built over the old one (a client, a handler).
 *
 * **The replacement is opened only once SAP has answered the old session's
 * logoff.** `disconnect()` resolves when the logoff is written, not answered,
 * and SAP may hold the old session — and its locks — until it answers. Opening
 * the replacement before that would put a second session beside the first,
 * which a recycle never does. So `flushGoodbye()` is awaited, with no bound.
 *
 * `open` builds the replacement; a unit test passes its own.
 */
export async function recycleTestSession(
  connection: IReleasableConnection | IAbapConnection | undefined | null,
  open: () => Promise<
    IAbapConnection & ISessionLifecycleAware & ISessionSharing
  > = () =>
    // Its own session: the material on disk names the one just ended, and
    // adopting it would land on a session that is gone.
    createTestConnection(createConnectionLogger(), { ownSession: true }),
): Promise<IAbapConnection & ISessionLifecycleAware & ISessionSharing> {
  const wasShared = readSessionMaterial() !== null;
  if (connection) {
    await endSession(connection);
    const ended = connection as IReleasableConnection;
    if (typeof ended.flushGoodbye === 'function') await ended.flushGoodbye();
  }
  const fresh = await open();
  if (wasShared) publishSessionMaterial(fresh.exportSession());
  return fresh;
}

/**
 * The credential, from what the configuration says the authentication is.
 *
 * A test names neither the class nor the flow: `.env` says how we authenticate
 * and this turns that into the provider that does it.
 */
export function credentialFor(config: SapConfig): IAuthProvider {
  if (config.authType === 'jwt') {
    // A bare string, deliberately: the token in `.env` is what a test run has,
    // and there is nothing behind it to renew from. It is good for the length
    // of a run — which is why an expired one must fail loudly rather than be
    // mistaken for "SAP is not configured here".
    return TokenAuthProvider.fixed(config.jwtToken as string);
  }
  return new BasicAuthProvider(
    config.username as string,
    config.password as string,
  );
}

/**
 * The wire a session takes beyond what the configuration states: HTTP or RFC
 * is the config's own discriminant (`connectionType`), read from
 * `environment.connection_type` by {@link getConfig}.
 */
export interface ITestWire {
  /** The on-premise HTTP wire the caller named. Absent: plain `http`. */
  onPremHttpTransport?: OnPremHttpSpec['transport'] | undefined;
}

/**
 * The system and the wire, from the configuration.
 *
 * Cloud has one wire. On-prem has HTTP and RFC — RFC for a system where
 * stateful HTTP sessions are not usable at all — and over HTTP the wire the
 * caller names (`ITestConnectionOptions.onPremHttpTransport`), plain `http`
 * unless it names another.
 *
 * Agent settings only: the credential's TLS material reaches the wire at
 * logon, through the provider's establish() (connection 10). `client` is not
 * decoration: SAP answers `sap-usercontext` with the system default rather
 * than the client that was asked for, and later requests then route to a
 * client nobody named — `createConnection` takes it from `config.client`.
 */
export function connectionSpec(
  config: SapConfig,
  system: 'onprem' | 'cloud',
  credential: IAuthProvider,
  logger: ILogger,
  wire: ITestWire,
): ConnectionSpec {
  // Each spec's config is built inside the branch that narrowed it: an RFC
  // spec takes an RFC config, an HTTP spec an HTTP one.
  if (config.connectionType === 'rfc') {
    if (system === 'cloud') {
      throw new Error(
        'The test configuration is ABAP Cloud over RFC, which ABAP Cloud does not offer: environment.system "cloud" with environment.connection_type "rfc" — state connection_type "http" for a cloud system',
      );
    }
    return {
      config,
      credential,
      logger,
      wireLogger: logger,
      system: 'onprem',
      transport: 'rfc',
    };
  }
  const agentOptions = (): AgentOptions => ({});
  if (system === 'cloud') {
    return {
      config,
      credential,
      logger,
      wireLogger: logger,
      system: 'cloud',
      transport: 'http',
      agentOptions,
    };
  }
  return {
    config,
    credential,
    logger,
    wireLogger: logger,
    system: 'onprem',
    transport: wire.onPremHttpTransport ?? 'http',
    agentOptions,
  };
}

/**
 * `WIRE_LOG` on the wire `createConnection` built.
 *
 * The wire log wraps the transport (see `wireLog.ts` for why), and
 * `createConnection` builds the transport itself, so the wrapper goes onto the
 * connector's own `transport` field — the harness reaching a protected member,
 * as it does for the session seams. Without it `WIRE_LOG` would be silently a
 * no-op. With `WIRE_LOG` unset `withWireLog` returns the transport as it is.
 */
function withWireLogOn(connection: CreatedConnection): CreatedConnection {
  const seam = connection as unknown as { transport: object };
  seam.transport = withWireLog(seam.transport);
  return connection;
}

/** What {@link createTestAdtClient} hands a test. */
export interface ITestAdtClient {
  client: AdtClient;
}

/** How a test's client is built. */
export type TestClientFactory = (
  connection: IAbapConnection,
  logger: ILogger,
  options?: IAdtClientOptions,
) => Promise<ITestAdtClient>;

/**
 * The modern factory. A run targets an on-premise or a cloud system, and its
 * tests are the same for both: the client is `AdtClient` of the modern
 * variant, whose gates are what both tables serve.
 */
export const modernClientFactory: TestClientFactory = async (
  connection,
  logger,
  options,
) => ({
  client: new AdtClient(connection, logger, options),
});

/**
 * The client a test works with, built by `clientFactory` — the modern one
 * unless the caller names another. The harness chooses no client of its own:
 * a caller whose system needs another client passes the factory that builds
 * it.
 */
export async function createTestAdtClient(
  connection: IAbapConnection,
  logger: ILogger,
  options?: IAdtClientOptions,
  clientFactory: TestClientFactory = modernClientFactory,
): Promise<ITestAdtClient> {
  return clientFactory(connection, logger, options);
}
