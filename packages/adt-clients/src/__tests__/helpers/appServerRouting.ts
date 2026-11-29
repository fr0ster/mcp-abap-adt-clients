/**
 * Which application server answered, and a session routed to one.
 *
 * A multi-node system (ABAP Cloud) names the server that answered in
 * `sap-adt-saplb`, and the load balancer sends a request carrying `saplb`
 * to the server it names (Eclipse ADT does this; so does the debugger's
 * attach, `runtime/debugger/abap.ts`).
 *
 * Why the lock-release check needs it (measured on the ABAP Cloud system,
 * 2026-11-29, LocalIncludes): its second session got `404 … does not exist
 * [OO/003]` for a class created and activated seconds before. That answer
 * came from `appserver-lnrq9`; every answer of the session that created the
 * class, its UNLOCK included, from `appserver-qnv4v`. Routed to the creating
 * session's server, eight of eight second sessions answered from it and took
 * the lock. The second session is still a session of its own, with its own
 * logon: whether the UNLOCK released the lock is what it tells, and on the
 * server that holds the object — enqueue is the system's, not the server's.
 */

type AdtRequester = {
  makeAdtRequest: (request: never) => Promise<unknown>;
};

/** The server the last answer of a test connection named (or `undefined`). */
let lastServer: string | undefined;

/** `sap-adt-saplb` of an answer's headers, read case-insensitively. */
function serverIn(headers: unknown): string | undefined {
  if (typeof headers !== 'object' || headers === null) return undefined;
  for (const [name, value] of Object.entries(headers)) {
    if (name.toLowerCase() === 'sap-adt-saplb' && typeof value === 'string')
      return value;
  }
  return undefined;
}

/** Records the server of every answer of `connection`, refusals included. */
export function rememberApplicationServer(connection: AdtRequester): void {
  const send = connection.makeAdtRequest.bind(connection) as (
    request: unknown,
  ) => Promise<unknown>;
  const note = (headers: unknown) => {
    const server = serverIn(headers);
    if (server !== undefined) lastServer = server;
  };
  (connection as { makeAdtRequest: unknown }).makeAdtRequest = async (
    request: unknown,
  ) => {
    try {
      const answer = await send(request);
      note((answer as { headers?: unknown } | undefined)?.headers);
      return answer;
    } catch (error) {
      note(
        (error as { response?: { headers?: unknown } } | undefined)?.response
          ?.headers,
      );
      throw error;
    }
  };
}

/** The server the last answer of a test connection named. */
export function lastApplicationServer(): string | undefined {
  return lastServer;
}

/** Every request of `connection` from now on goes to `server` (`saplb`). */
export function routedTo(
  connection: AdtRequester,
  server: string | undefined,
): void {
  if (server === undefined) return;
  const send = connection.makeAdtRequest.bind(connection) as (
    request: unknown,
  ) => Promise<unknown>;
  (connection as { makeAdtRequest: unknown }).makeAdtRequest = (request: {
    headers?: Record<string, string>;
  }) => send({ ...request, headers: { ...request.headers, saplb: server } });
}
