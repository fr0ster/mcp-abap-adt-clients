import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AdtClass } from '../../../../core/class/AdtClass';
import { classDocuments } from '../../../../core/class/types';
import { AdtDomain } from '../../../../core/domain/AdtDomain';
import { domainDocuments } from '../../../../core/domain/types';
import { AdtServiceDefinition } from '../../../../core/serviceDefinition/AdtServiceDefinition';
import { serviceDefinitionDocuments } from '../../../../core/serviceDefinition/types';
import { assertCompare } from '../../../helpers/assertions';
import { each } from '../../../helpers/eachTitle';

/**
 * Records session toggles AND requests in ONE ordered trace, so the test can
 * assert the older-BASIS ordering (stateful must precede the UNLOCK request,
 * stateless must follow it) rather than only the final session state.
 */
function recordingConnection() {
  const trace: string[] = [];
  return {
    trace,
    setSessionType: (t: string) => trace.push(`session:${t}`),
    makeAdtRequest: async (req: any) => {
      const url: string = req?.url ?? '';
      const action = /_action=(\w+)/.exec(url)?.[1] ?? 'GET';
      trace.push(`request:${action}`);
      return {
        status: 200,
        headers: {},
        // minimal LOCK response shape the low-level parsers accept
        data: `<?xml version="1.0"?><asx:abap xmlns:asx="http://www.sap.com/abapxml"><asx:values><DATA><LOCK_HANDLE>H1</LOCK_HANDLE></DATA></asx:values></asx:abap>`,
      };
    },
  } as any;
}

const noopLogger = { info() {}, warn() {}, error() {}, debug() {} } as any;

/** The two members the cases call: one plain signature each, not a union of overload sets. */
interface ILockPair {
  lock(config: never): Promise<unknown>;
  unlock(config: never, lockHandle: string): Promise<unknown>;
}

const cases: { name: string; make: (c: any) => ILockPair; cfg: never }[] = [
  {
    name: 'AdtClass',
    make: (c: any) =>
      new AdtClass(c, { logger: noopLogger, results: classDocuments }),
    cfg: { className: 'ZC' } as never,
  },
  {
    name: 'AdtDomain',
    make: (c: any) =>
      new AdtDomain(c, { logger: noopLogger, results: domainDocuments }),
    cfg: { domainName: 'ZD' } as never,
  },
  {
    name: 'AdtServiceDefinition',
    make: (c: any) =>
      new AdtServiceDefinition(c, {
        logger: noopLogger,
        results: serviceDefinitionDocuments,
      }),
    // `never`: each case's handler takes its own identity, which the
    // union of the three cannot name; each is the identity of its handler.
    cfg: { serviceDefinitionName: 'ZS' } as never,
  },
];

describe('LockCapability conformance across handlers', () => {
  each(it, cases)(
    '$name: lock is stateful → LOCK → stateless, in order',
    async ({ make, cfg }) => {
      const conn = recordingConnection();
      const handler = make(conn);
      await handler.lock(cfg);
      const iSession = conn.trace.indexOf('session:stateful');
      const iRequest = conn.trace.findIndex((e: string) =>
        e.startsWith('request:'),
      );
      assertCompare(iSession, '>=', 0);
      assertCompare(iRequest, '>', iSession); // stateful BEFORE the request

      // and stateless again after it. This used to assert the opposite — that
      // the session is "left stateful (the lock is held)" — which made every
      // write in the window run inside the session. Eclipse holds its stateful
      // session for LOCK and UNLOCK alone; measured on premise (BASIS 816), its source PUT is
      // stateless and carries only `lockHandle` and `corrNr`. What a request
      // takes while it runs inside the session stays with that session, which
      // is how an activation left `E_ABAP_GENPH` behind for hours.
      assert.equal(
        conn.trace.filter((e: string) => e.startsWith('session:')).pop(),
        'session:stateless',
      );
    },
  );

  each(it, cases)(
    '$name: unlock is stateful → UNLOCK → stateless, in order',
    async ({ make, cfg }) => {
      const conn = recordingConnection();
      const handler = make(conn);
      await handler.unlock(cfg, 'H1');
      const iStateful = conn.trace.indexOf('session:stateful');
      const iUnlock = conn.trace.indexOf('request:UNLOCK');
      const iStateless = conn.trace.indexOf('session:stateless');
      assertCompare(iStateful, '>=', 0);
      assertCompare(iUnlock, '>', iStateful); // stateful BEFORE unlock (older BASIS)
      assertCompare(iStateless, '>', iUnlock); // stateless AFTER unlock
    },
  );
});
