# Recording batch transport

> **Since adt-clients 36.0.0** every call below to one of the members that
> take `options.headers` (`create`, `update`, `updateMetadata`, `delete`,
> `checkDeletion`, `check`, `activate` and the others listed in
> [A request's own headers](../../README.md#a-requests-own-headers)) passes the request's own `Accept` / `Content-Type` pair.
> In these samples `headers` stands for that pair, an `IAdtHeaders`
> (`{ accept, contentType }`); the member sends exactly it.

`AdtBatchConnection` implements `IAbapConnection`. Each member still issues one
request; the wrapper records it and settles its promise after `execute()`.
Do not await recorded calls before executing: their answers do not exist yet.
The constructor requires `endpoint: 'communication' | 'debugger'` and accepts
`logger?: ILogger`. It delegates connection initialization, base URL and session
identity to the wrapped connection. Session switches while recording are local.

> The examples import their readings from `./readings`: the reading of an answer is yours, and this library ships none. The reference readings they name are in the source of the last `@mcp-abap-adt/adt-strategies` (0.30.7), at [tag `adt-strategies-v0.30.7`](https://github.com/fr0ster/mcp-abap-adt-clients/tree/adt-strategies-v0.30.7/packages/adt-strategies/src): copy what you use.

```typescript
import { AdtBatchConnection, AdtClient, utilDocuments } from '@mcp-abap-adt/adt-clients';
import { analyseActivation, utilActivationRunId } from './readings'; // your own strategies

const batch = new AdtBatchConnection(connection, { endpoint: 'communication' });
const domains = new AdtClient(batch).getDomain();
// configs: { domainName, packageName, transportRequest, description }[]
const created = configs.map(config => domains.create(config, { headers }));
const locked = configs.map(config => domains.lock(config));
await batch.execute();
const handles = await Promise.all(created.map(async (pending, i) => {
  const creation = await pending;
  if (!creation.ok) throw new Error(creation.getError().message);
  const lock = await locked[i];
  if (!lock.ok) throw new Error(lock.getError().message);
  return lock.getResult().value;
}));
const writes = configs.map((config, i) =>
  domains.updateMetadata(config, { headers,
    source: documents[i], // Full domain XML, including datatype CHAR and length 000001.
    lockHandle: handles[i],
  }),
);
const unlocked = configs.map((config, i) => domains.unlock(config, handles[i]));
await batch.execute();
for (const answer of await Promise.all([...writes, ...unlocked])) {
  if (!answer.ok) throw new Error(answer.getError().message);
}
const utils = new AdtClient(connection).getUtils({
  ...utilDocuments,
  activation: utilActivationRunId, // Reads the run id from Location.
});
const started = await utils.activateObjectsGroup(
  configs.map(config => ({ type: 'DOMA', name: config.domainName })),
  false,
  { headers, analyse: analyseActivation },
);
if (!started.ok) throw new Error(started.getError().message);
const runId = started.getResult().value;
if (!runId) throw new Error('Activation did not return a run id');
const deadline = Date.now() + 300_000;
// Polling and waiting belong to the consumer.
for (;;) {
  const run = await utils.getActivationRun(runId);
  if (!run.ok) throw new Error(run.getError().message);
  const body = String(run.getResult().value);
  const status = /\b(?:\w+:)?status\s*=\s*["']([^"']*)["']/.exec(body)?.[1];
  if (Date.now() >= deadline) throw new Error(`Activation ${runId} timed out`);
  if (status === 'finished') break;
  if (status === 'error' || status === 'failed') throw new Error(body);
  await new Promise(resolve => setTimeout(resolve, 1000));
}
const activation = await utils.getActivationResults(runId, { analyse: analyseActivation });
if (!activation.ok) throw new Error(activation.getError().message);
const results = String(activation.getResult().value);
if (!/activationExecuted\s*=\s*["']true["']/.test(results) || /type\s*=\s*["']E["']/.test(results)) {
  throw new Error(`Activation refused: ${results}`);
}
```

A lock handle comes from the lock envelope; placeholders cannot refer to another
part's answer. A wrong UNLOCK handle can answer 200 while leaving the lock held.
Use the real handles and inspect activation messages, including `type="E"`.
The transport provides no transaction or rollback; callers own recovery and
cleanup after partial failures.

Nothing corrects or resends an envelope or its parts: accept negotiation was
removed in 36.0.0. A `406` or `415` answered to the envelope reaches `execute()`
and every part of that envelope as it came; a part's own `401`, `406` or `415`
is that part's answer like any other status. A part answered outside `2xx`
rejects with its own answer as `response` and its own request as `request`
(`{ method, url }`, as the part was recorded; since 49.1.1), so the member's
`IAdtError.request` names the part, not the envelope's `POST`. The envelope is
sent through the connection's own `makeAdtRequest`, once. (`exemptFromAcceptNegotiation` and
`getBaseRequest`, which kept a wrapped connection's negotiation off the
envelope, are gone with it: a forwarder of yours forwards through the
connection's `makeAdtRequest`.)

To correct a part that SAP answered with `406` yourself, read the acceptable
formats from that answer with `extractSupportedAccept(error)` (exported): it
takes the error the `406` came as — any value; one without a response yields an
empty list — and returns the supported media types as a `string[]`. It reads
only the list SAP writes into the body of its `406` — the exception message
ends `Accepted content types: …`, comma-separated, and the list is often empty
(measured on an on-premise system) — without duplicates, and no header. Until
35.x it also scanned the headers and every `type/subtype` in the body, so each
`406` answered two fragments of the exception's namespace URI as types.
Record the part again with the `headers` you choose; nothing in this package
remembers the correction for you. A batch is yours, and so is what SAP answered
to each of its parts. The envelope request itself still goes through the
connection's own handling — credential renewal, CSRF recovery and session — as
every request does: that is about the connection to the endpoint, not about
what the parts answered.

Envelope/parse failures stop execution immediately and reject `execute()` and
the parts in the failed envelope with that same object. Unsent runs and queued
follow-ups reject with a library error saying the request was not sent because
an earlier envelope failed;
that error carries the cause, without a SAP response and without a `request` of
its own. A failure before an envelope is handed to the connection (its mode
switch, the logger, looking up the connection's `makeAdtRequest`) leaves that
envelope's parts unsent too. The one exception is a credential refusal SAP was
never asked about: every part not yet settled — the failed envelope's, the
unsent runs' and queued follow-ups — rejects with that refusal itself, never
with the "not sent" error. Parts of envelopes answered before keep their
answers. Missing parts reject with a part-count error. A count
mismatch also rejects `execute()`. Attach rejection handlers before execution when
using raw connection promises. Each execute sends follow-up envelopes for requests recorded during settlement
by member continuations. It yields one event-loop turn
after settling each envelope to let member continuations record requests. It
returns the last outer response once that queue is empty. A limit of 100 envelopes
rejects execution and all remaining requests rather than looping forever.
Envelope failures also reject queued follow-ups. Concurrent executes are rejected;
calls made after execution resolves belong to the next execute.

On communication/batch, `execute()` partitions the queue into consecutive runs
of LOCKs, UNLOCKs, or stateless requests and sends them in order, without
reordering requests. Stateful actions are parsed from the URL query or request
`params`. Other stateful requests use a separate `stateful` group; no ordinary
member currently records one besides LOCK/UNLOCK. Debugger requests retain their
single stateful group.
For ordinary client members, LOCK and UNLOCK run stateful; creates, writes, reads,
and deletes run stateless. Group creates before locks, and writes before unlocks,
to avoid one envelope per alternating request. One execute can send several
envelopes and provides no transaction across them. Inner HTTP failures remain
per-part failures and do not stop later runs.

Stateful parts carry `X-sap-adt-sessiontype: stateful`. The wrapped session mode
is restored afterward. Connections exposing `getSessionMode()` or
`getSessionType()` supply the previous mode; minimum-contract connections without
a getter are assumed stateless. A getter that throws fails the batch before
anything is sent: every part rejects with the "not sent" error carrying what it
threw (with the refusal itself, when it threw an unanswered credential
refusal), and no mode is restored. A restore that throws after a batch that
succeeded rejects `execute()`; after a batch that failed, `execute()` keeps the
batch's own error and the restore's failure is logged at `warn`. The restore is
not retried. Whatever fails, every recorded part settles and the same instance
runs the next `execute()`. An explicit local `setSessionType` applies only
to the next recorded request. Recording then returns to the endpoint default:
communication is always stateless, independent of the wrapped connection's mode;
debugger is always stateful because it uses an attached debugging session.

Measurements on 2026-10-15 on an on-premise system and ABAP Cloud accepted mixed GET + POST on
`/sap/bc/adt/communication/batch`, including a 404 part beside successful parts.
The mixed-method 500 behind the 2026-09 removal was on `/debugger/batch`.
Debugger step + stack + variables worked at a live stop on both systems; keep
its member-specific variable Accept headers. RFC, payload limits and per-part
authorization remain unmeasured.

Several steps fit one debugger envelope: five `stepOver` + `getVariables` pairs
after an initial read (11 parts) answered every part 200, and the variable
history matched the one read step by step. Measured on 2026-10-16:

| Way | Requests | On premise | ABAP Cloud |
|---|---|---|---|
| One envelope, one `execute()` | 1 | ~130–180 ms | ~570–610 ms |
| One `execute()` per step | 6 | ~520 ms | ~2.7–3.6 s |
| Plain `AbapDebugger`, no batch | 11 | ~1.1 s | ~6.4–6.8 s |

Domains on the on-premise system: 100 created, locked, written and unlocked
through the batch connection, then group-activated, in 19.3 s against 111.9 s
for the same 500 requests one at a time.

Integration configuration uses `batch.test_cases`: `domains` (params `count`,
default 100; `name_prefix`, default `ZAC_BD_`; optional `package_name` and
`transport_request`, otherwise environment defaults) and `debugger_client`.
Both are disabled by default and support onprem/cloud. The debugger case uses
the existing `runtime_debugger.adt_abap_debugger` params and debugger_batch fixture.
The domain test writes timings to a temporary JSON file and logs its path via ILogger.

## A part's request (48.0.0)

`AdtBatchConnection.makeAdtRequest(options)` is the connection contract's:
it takes no type parameters and answers `IAdtWireResponse`, its `data`
`unknown` until you read it. A part's `params` is a string, a
`URLSearchParams` or a plain object of string, number or boolean values;
anything else throws `BATCH_REFUSES_PARAMS` before anything is queued.
A request carrying `noLog`, `noResend` or `admitNotModified` (49.0.1; a
`304` inside a `$batch` answer is not measured) throws `BATCH_REFUSES_FLAGGED`
the same way.
