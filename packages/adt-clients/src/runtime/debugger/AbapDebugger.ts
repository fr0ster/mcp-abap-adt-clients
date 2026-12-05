/**
 * AbapDebugger - Domain object for the standard ABAP debugger
 *
 * One member per request of the measured sequence in `./abap.ts`; the order,
 * the stateful session and the second session that runs the program are the
 * caller's.
 */

import type {
  IAbapDebugger,
  IAdtAnalyseOptions,
  IAdtError,
  IAdtHeaders,
  IAdtResponse,
  IAnalyse,
  IDebuggerBreakpoint,
  IDebuggerBreakpointSync,
  IDebuggerIdentity,
  IDebuggerSettings,
  IDebuggerStepMethod,
  IDebuggerStepToLineMethod,
  IResultStrategy,
} from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type {
  AdtHandlerOptions,
  AdtShippedOptions,
} from '../../core/shared/handlerOptions';
import { answering } from '../../utils/adtResponse';
import { withRequestTrace } from '../../utils/requestTrace';
import {
  nothing,
  type ResultStrategiesOf,
  type ResultValuesOf,
  rawDocument,
} from '../../utils/resultStrategy';
import {
  attach,
  checkListener,
  createMemorySnapshot,
  createWatchpoint,
  deleteBreakpoint,
  deleteWatchpoint,
  detachDebugger,
  getChildVariables,
  getMemorySizes,
  getStack,
  getVariables,
  type IDebuggerListenerConflict,
  listen,
  listWatchpoints,
  setBreakpoints,
  setDebuggerSettings,
  setStackPosition,
  setVariableValue,
  step,
  stepToLine,
  stopListener,
  syncBreakpoints,
  terminateDebuggee,
  terminateDebugger,
} from './abap';

/** One strategy per kind of answer the debugger gives. */
export interface IAbapDebuggerResults {
  readonly breakpoints: IResultStrategy<unknown>;
  readonly listener: IResultStrategy<unknown>;
  readonly attach: IResultStrategy<unknown>;
  readonly stack: IResultStrategy<unknown>;
  readonly variables: IResultStrategy<unknown>;
  readonly step: IResultStrategy<unknown>;
  /** Answers with nothing to read: deletes, the cursor move, termination. */
  readonly done: IResultStrategy<unknown>;
  readonly watchpoints: IResultStrategy<unknown>;
  /** The memory sizes and the snapshot's confirmation. */
  readonly memory: IResultStrategy<unknown>;
  /** The debugger settings' confirmation. */
  readonly settings: IResultStrategy<unknown>;
}

/**
 * The shipped default: every document as it arrived, and nothing where the
 * answer carries nothing.
 *
 * `satisfies`, never an annotation — see `classDocuments` for why.
 */
export const abapDebuggerDocuments = {
  breakpoints: rawDocument,
  listener: rawDocument,
  attach: rawDocument,
  stack: rawDocument,
  variables: rawDocument,
  step: rawDocument,
  done: nothing,
  watchpoints: rawDocument,
  memory: rawDocument,
  settings: rawDocument,
} satisfies IAbapDebuggerResults;

/** How this implementation behaves, fixed when it is constructed. */
export interface IAbapDebuggerOptions {
  /**
   * When another listener already holds the user's debugging — an Eclipse,
   * another agent: `refuse` (the default) is answered 409 and leaves it
   * alone, `takeOver` displaces it. A consumer wanting both constructs two
   * debuggers.
   */
  readonly onConflict?: IDebuggerListenerConflict;
}

/**
 * What `new AbapDebugger` takes after its connection: its results (required),
 * a logger, and the settings of `IAbapDebuggerOptions`, by name.
 */
export type AbapDebuggerConstructorOptions<R extends IAbapDebuggerResults> =
  AdtHandlerOptions<R, 'logger'> & IAbapDebuggerOptions;

/** What each slot of the result set answers. */
export type AbapDebuggerValues = {
  readonly [K in keyof IAbapDebuggerResults]: unknown;
};

/**
 * The ABAP debugger on one connection, with the settings it was constructed
 * with (`onConflict`).
 *
 * **One debug session per identity.** The server binds the listener context -
 * request user and IDE id - to the ABAP session the connection carries (see
 * `listen` in `abap.ts`), so one debugger serves one identity. Another
 * identity - another request user, another mode, another `ideId` - needs
 * another debug session: a new `AbapDebugger` on a connection of its own,
 * with its own settings. The library does not guard this; a call naming an
 * identity other than the one the session was bound to is answered by the
 * server as it is.
 */
export class AbapDebugger<
  T extends AbapDebuggerValues = ResultValuesOf<typeof abapDebuggerDocuments>,
> implements
    IAbapDebugger<
      T['breakpoints'],
      T['listener'],
      T['attach'],
      T['stack'],
      T['variables'],
      T['step'],
      T['done'],
      T['watchpoints'],
      T['memory'],
      T['settings']
    >
{
  readonly kind = 'abapDebugger' as const;

  private readonly results: ResultStrategiesOf<T>;
  private readonly options: IAbapDebuggerOptions;

  /**
   * A debugger with the shipped documents, or with the caller's results.
   * No client hands a debugger out (it needs a session of its own), so this
   * is where the shipped documents are the default, as a getter's are.
   */
  static create(
    connection: IAbapConnection,
    options?: AdtShippedOptions<'logger'> & IAbapDebuggerOptions,
  ): AbapDebugger<ResultValuesOf<typeof abapDebuggerDocuments>>;
  static create<R extends IAbapDebuggerResults>(
    connection: IAbapConnection,
    options: AbapDebuggerConstructorOptions<R>,
  ): AbapDebugger<ResultValuesOf<R>>;
  static create(
    connection: IAbapConnection,
    options: Partial<AbapDebuggerConstructorOptions<IAbapDebuggerResults>> = {},
  ): AbapDebugger<AbapDebuggerValues> {
    return new AbapDebugger<AbapDebuggerValues>(connection, {
      ...options,
      results: options.results ?? abapDebuggerDocuments,
    });
  }

  private readonly connection: IAbapConnection;

  constructor(
    connection: IAbapConnection,
    options: AbapDebuggerConstructorOptions<ResultStrategiesOf<T>>,
  ) {
    // The request trace, as on every client's connection: a failure names the
    // request it answered, so a caller can decide by its method.
    this.connection = withRequestTrace(connection);
    const { results, logger: _logger, ...settings } = options;
    this.results = results;
    this.options = settings;
  }

  private reading<K extends keyof T>(key: K): IResultStrategy<T[K]> {
    return this.results[key];
  }

  /**
   * Arm breakpoints under the identity's key, replacing what the key held -
   * a `validationOnly` request too (see `setBreakpoints` in `abap.ts`).
   *
   * `clientId` on a breakpoint tags it; the server echoes it on every answer
   * row, placed and refused, in an order of its own (see `setBreakpoints` in
   * `abap.ts`).
   */
  setBreakpoints<E extends IAdtError>(
    identity: IDebuggerIdentity,
    breakpoints: readonly IDebuggerBreakpoint[],
    options: ({ headers: IAdtHeaders } & {
      validationOnly?: boolean;
    } & IAdtAnalyseOptions<E>) & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['breakpoints'], E | IAdtError>>;
  setBreakpoints(
    identity: IDebuggerIdentity,
    breakpoints: readonly IDebuggerBreakpoint[],
    options: { headers: IAdtHeaders } & {
      validationOnly?: boolean;
    } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['breakpoints'], IAdtError>>;
  async setBreakpoints<E extends IAdtError = IAdtError>(
    identity: IDebuggerIdentity,
    breakpoints: readonly IDebuggerBreakpoint[],
    options: { headers: IAdtHeaders } & {
      validationOnly?: boolean;
    } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['breakpoints'], E | IAdtError>> {
    return answering(
      () =>
        setBreakpoints(
          this.connection,
          options.headers,
          identity,
          breakpoints,
          options?.validationOnly,
        ),
      this.reading('breakpoints'),
      options?.analyse,
    );
  }

  deleteBreakpoint<E extends IAdtError>(
    identity: IDebuggerIdentity,
    breakpointId: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['done'], E | IAdtError>>;
  deleteBreakpoint(
    identity: IDebuggerIdentity,
    breakpointId: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['done'], IAdtError>>;
  async deleteBreakpoint<E extends IAdtError = IAdtError>(
    identity: IDebuggerIdentity,
    breakpointId: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['done'], E | IAdtError>> {
    return answering(
      () => deleteBreakpoint(this.connection, identity, breakpointId),
      this.reading('done'),
      options?.analyse,
    );
  }

  /**
   * Start a listener for the identity, with the conflict behaviour this
   * debugger was constructed with (`onConflict`).
   *
   * The listener belongs to the identity's debug session: a listener for
   * another identity needs a new `AbapDebugger` on a connection of its own
   * (see the class and `listen` in `abap.ts`).
   */
  listen<E extends IAdtError>(
    identity: IDebuggerIdentity,
    options: ({ holdSeconds?: number } & IAdtAnalyseOptions<E>) & {
      analyse: IAnalyse<E>;
    },
  ): Promise<IAdtResponse<T['listener'], E | IAdtError>>;
  listen(
    identity: IDebuggerIdentity,
    options?: { holdSeconds?: number } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['listener'], IAdtError>>;
  async listen<E extends IAdtError = IAdtError>(
    identity: IDebuggerIdentity,
    options?: { holdSeconds?: number } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['listener'], E | IAdtError>> {
    return answering(
      () =>
        listen(
          this.connection,
          identity,
          this.options.onConflict ?? 'refuse',
          options?.holdSeconds,
        ),
      this.reading('listener'),
      options?.analyse,
    );
  }

  /**
   * Release the listener - and delete the key's breakpoints with it, whether
   * or not a listener was running (see `stopListener` in `abap.ts`). Stop the
   * listener last, or arm again before the next listen. It acts for the
   * identity's debug session; another identity needs a debugger of its own.
   */
  stopListener<E extends IAdtError>(
    identity: IDebuggerIdentity,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['done'], E | IAdtError>>;
  stopListener(
    identity: IDebuggerIdentity,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['done'], IAdtError>>;
  async stopListener<E extends IAdtError = IAdtError>(
    identity: IDebuggerIdentity,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['done'], E | IAdtError>> {
    return answering(
      () => stopListener(this.connection, identity),
      this.reading('done'),
      options?.analyse,
    );
  }

  /**
   * Attach to the debuggee a listener caught. The attach, and everything after
   * it, goes on a debugger with a connection opened for this debuggee, never
   * the listener's (see `attach` in `abap.ts`); the identity is the one the
   * session was bound to - another identity needs a debugger of its own.
   */
  attach<E extends IAdtError>(
    identity: IDebuggerIdentity,
    debuggeeId: string,
    options: ({
      dynproDebugging?: boolean;
      /** The debuggee's application server (`INSTANCE_NAME` in the listener's answer). */
      server?: string;
    } & IAdtAnalyseOptions<E>) & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['attach'], E | IAdtError>>;
  attach(
    identity: IDebuggerIdentity,
    debuggeeId: string,
    options?: {
      dynproDebugging?: boolean;
      /** The debuggee's application server (`INSTANCE_NAME` in the listener's answer). */
      server?: string;
    } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['attach'], IAdtError>>;
  async attach<E extends IAdtError = IAdtError>(
    identity: IDebuggerIdentity,
    debuggeeId: string,
    options?: {
      dynproDebugging?: boolean;
      /** The debuggee's application server (`INSTANCE_NAME` in the listener's answer). */
      server?: string;
    } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['attach'], E | IAdtError>> {
    return answering(
      () =>
        attach(
          this.connection,
          identity,
          debuggeeId,
          options?.dynproDebugging,
          options?.server,
        ),
      this.reading('attach'),
      options?.analyse,
    );
  }

  getStack<E extends IAdtError>(
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['stack'], E | IAdtError>>;
  getStack(
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['stack'], IAdtError>>;
  async getStack<E extends IAdtError = IAdtError>(
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['stack'], E | IAdtError>> {
    return answering(
      () => getStack(this.connection),
      this.reading('stack'),
      options?.analyse,
    );
  }

  getChildVariables<E extends IAdtError>(
    parentIds: readonly string[],
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['variables'], E | IAdtError>>;
  getChildVariables(
    parentIds: readonly string[],
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['variables'], IAdtError>>;
  async getChildVariables<E extends IAdtError = IAdtError>(
    parentIds: readonly string[],
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['variables'], E | IAdtError>> {
    return answering(
      () => getChildVariables(this.connection, options.headers, parentIds),
      this.reading('variables'),
      options?.analyse,
    );
  }

  getVariables<E extends IAdtError>(
    variableIds: readonly string[],
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['variables'], E | IAdtError>>;
  getVariables(
    variableIds: readonly string[],
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['variables'], IAdtError>>;
  async getVariables<E extends IAdtError = IAdtError>(
    variableIds: readonly string[],
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['variables'], E | IAdtError>> {
    return answering(
      () => getVariables(this.connection, options.headers, variableIds),
      this.reading('variables'),
      options?.analyse,
    );
  }

  step<E extends IAdtError>(
    method: IDebuggerStepMethod,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['step'], E | IAdtError>>;
  step(
    method: IDebuggerStepMethod,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['step'], IAdtError>>;
  async step<E extends IAdtError = IAdtError>(
    method: IDebuggerStepMethod,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['step'], E | IAdtError>> {
    return answering(
      () => step(this.connection, method),
      this.reading('step'),
      options?.analyse,
    );
  }

  stepToLine<E extends IAdtError>(
    method: IDebuggerStepToLineMethod,
    uri: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['step'], E | IAdtError>>;
  stepToLine(
    method: IDebuggerStepToLineMethod,
    uri: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['step'], IAdtError>>;
  async stepToLine<E extends IAdtError = IAdtError>(
    method: IDebuggerStepToLineMethod,
    uri: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['step'], E | IAdtError>> {
    return answering(
      () => stepToLine(this.connection, method, uri),
      this.reading('step'),
      options?.analyse,
    );
  }

  setStackPosition<E extends IAdtError>(
    position: number,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['done'], E | IAdtError>>;
  setStackPosition(
    position: number,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['done'], IAdtError>>;
  async setStackPosition<E extends IAdtError = IAdtError>(
    position: number,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['done'], E | IAdtError>> {
    return answering(
      () => setStackPosition(this.connection, position),
      this.reading('done'),
      options?.analyse,
    );
  }

  setVariableValue<E extends IAdtError>(
    variableName: string,
    value: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['variables'], E | IAdtError>>;
  setVariableValue(
    variableName: string,
    value: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['variables'], IAdtError>>;
  async setVariableValue<E extends IAdtError = IAdtError>(
    variableName: string,
    value: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['variables'], E | IAdtError>> {
    return answering(
      () => setVariableValue(this.connection, variableName, value),
      this.reading('variables'),
      options?.analyse,
    );
  }

  terminateDebuggee<E extends IAdtError>(
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['done'], E | IAdtError>>;
  terminateDebuggee(
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['done'], IAdtError>>;
  async terminateDebuggee<E extends IAdtError = IAdtError>(
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['done'], E | IAdtError>> {
    return answering(
      () => terminateDebuggee(this.connection),
      this.reading('done'),
      options?.analyse,
    );
  }

  createWatchpoint<E extends IAdtError>(
    variableName: string,
    options: ({ condition?: string } & IAdtAnalyseOptions<E>) & {
      analyse: IAnalyse<E>;
    },
  ): Promise<IAdtResponse<T['watchpoints'], E | IAdtError>>;
  createWatchpoint(
    variableName: string,
    options?: { condition?: string } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['watchpoints'], IAdtError>>;
  async createWatchpoint<E extends IAdtError = IAdtError>(
    variableName: string,
    options?: { condition?: string } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['watchpoints'], E | IAdtError>> {
    return answering(
      () => createWatchpoint(this.connection, variableName, options?.condition),
      this.reading('watchpoints'),
      options?.analyse,
    );
  }

  listWatchpoints<E extends IAdtError>(
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['watchpoints'], E | IAdtError>>;
  listWatchpoints(
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['watchpoints'], IAdtError>>;
  async listWatchpoints<E extends IAdtError = IAdtError>(
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['watchpoints'], E | IAdtError>> {
    return answering(
      () => listWatchpoints(this.connection),
      this.reading('watchpoints'),
      options?.analyse,
    );
  }

  deleteWatchpoint<E extends IAdtError>(
    watchpointId: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['done'], E | IAdtError>>;
  deleteWatchpoint(
    watchpointId: string,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['done'], IAdtError>>;
  async deleteWatchpoint<E extends IAdtError = IAdtError>(
    watchpointId: string,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['done'], E | IAdtError>> {
    return answering(
      () => deleteWatchpoint(this.connection, watchpointId),
      this.reading('done'),
      options?.analyse,
    );
  }

  getMemorySizes<E extends IAdtError>(
    options: ({ includeAbap?: boolean } & IAdtAnalyseOptions<E>) & {
      analyse: IAnalyse<E>;
    },
  ): Promise<IAdtResponse<T['memory'], E | IAdtError>>;
  getMemorySizes(
    options?: { includeAbap?: boolean } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['memory'], IAdtError>>;
  async getMemorySizes<E extends IAdtError = IAdtError>(
    options?: { includeAbap?: boolean } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['memory'], E | IAdtError>> {
    return answering(
      () => getMemorySizes(this.connection, options?.includeAbap),
      this.reading('memory'),
      options?.analyse,
    );
  }

  createMemorySnapshot<E extends IAdtError>(
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['memory'], E | IAdtError>>;
  createMemorySnapshot(
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['memory'], IAdtError>>;
  async createMemorySnapshot<E extends IAdtError = IAdtError>(
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['memory'], E | IAdtError>> {
    return answering(
      () => createMemorySnapshot(this.connection),
      this.reading('memory'),
      options?.analyse,
    );
  }

  /**
   * Replace the key's breakpoints, `full` or by object with `partial` (see
   * `syncBreakpoints` in `abap.ts`).
   *
   * `clientId` on a breakpoint tags it; the server echoes it on every answer
   * row, placed and refused, in an order of its own (see `setBreakpoints` in
   * `abap.ts`).
   */
  syncBreakpoints<E extends IAdtError>(
    identity: IDebuggerIdentity,
    sync: IDebuggerBreakpointSync,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['breakpoints'], E | IAdtError>>;
  syncBreakpoints(
    identity: IDebuggerIdentity,
    sync: IDebuggerBreakpointSync,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['breakpoints'], IAdtError>>;
  async syncBreakpoints<E extends IAdtError = IAdtError>(
    identity: IDebuggerIdentity,
    sync: IDebuggerBreakpointSync,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['breakpoints'], E | IAdtError>> {
    return answering(
      () => syncBreakpoints(this.connection, options.headers, identity, sync),
      this.reading('breakpoints'),
      options?.analyse,
    );
  }

  /**
   * Ask whether a listener for the identity would conflict; starts nothing.
   * The answer is read in the identity's debug session: for another identity,
   * use a debugger on a connection of its own (see the class).
   */
  checkListener<E extends IAdtError>(
    identity: IDebuggerIdentity,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['done'], E | IAdtError>>;
  checkListener(
    identity: IDebuggerIdentity,
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['done'], IAdtError>>;
  async checkListener<E extends IAdtError = IAdtError>(
    identity: IDebuggerIdentity,
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['done'], E | IAdtError>> {
    return answering(
      () => checkListener(this.connection, identity),
      this.reading('done'),
      options?.analyse,
    );
  }

  detachDebugger<E extends IAdtError>(
    options: ({ debuggeeId?: string } & IAdtAnalyseOptions<E>) & {
      analyse: IAnalyse<E>;
    },
  ): Promise<IAdtResponse<T['done'], E | IAdtError>>;
  detachDebugger(
    options?: { debuggeeId?: string } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['done'], IAdtError>>;
  async detachDebugger<E extends IAdtError = IAdtError>(
    options?: { debuggeeId?: string } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['done'], E | IAdtError>> {
    return answering(
      () => detachDebugger(this.connection, options?.debuggeeId),
      this.reading('done'),
      options?.analyse,
    );
  }

  /**
   * Free the debugger; the program runs on. SAP answers it with a plain ICF
   * `500` (no ADT exception document) when it worked: pass
   * `analyseDebuggerFreed` from `@mcp-abap-adt/adt-strategies` (0.9.0) to take
   * that `500` as no failure, or `analyseException` to let it stop you. See
   * the errata entry "The debugger freeing its session is answered as an ICF
   * 500" and `terminateDebugger` in `abap.ts`.
   */
  terminateDebugger<E extends IAdtError>(
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<T['done'], E | IAdtError>>;
  terminateDebugger(
    options?: IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['done'], IAdtError>>;
  async terminateDebugger<E extends IAdtError = IAdtError>(
    options?: IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['done'], E | IAdtError>> {
    return answering(
      () => terminateDebugger(this.connection),
      this.reading('done'),
      options?.analyse,
    );
  }

  setDebuggerSettings<E extends IAdtError>(
    settings: IDebuggerSettings,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<T['settings'], E | IAdtError>>;
  setDebuggerSettings(
    settings: IDebuggerSettings,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<IAdtError>,
  ): Promise<IAdtResponse<T['settings'], IAdtError>>;
  async setDebuggerSettings<E extends IAdtError = IAdtError>(
    settings: IDebuggerSettings,
    options: { headers: IAdtHeaders } & IAdtAnalyseOptions<E>,
  ): Promise<IAdtResponse<T['settings'], E | IAdtError>> {
    return answering(
      () => setDebuggerSettings(this.connection, options.headers, settings),
      this.reading('settings'),
      options?.analyse,
    );
  }
}
