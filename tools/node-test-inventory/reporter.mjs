// A node:test reporter that writes the inventory of a run (spec §7.2): one JSON
// line per test, `{ "file": <absolute path>, "title": <full title> }`, the full
// title being the titles of its suites and its own joined by one space, as
// Jest prints them. Skipped tests are listed too: an entry point still holds
// them. A test registered by a helper (eachTitle's each()) is the running
// test file's.
//
//   node tools/run-tests.mjs --test-reporter <this file> \
//     --test-reporter-destination <out.jsonl> …
//
// A runner's `--test-reporter` takes it like any reporter; a second reporter
// (`spec`) can be given beside it for the person running.
export default async function* inventory(source) {
  // Per file, the names of the suites and tests started and not yet ended,
  // by nesting level.
  const open = new Map();
  // node:test names the file a test was registered from: a helper such as
  // eachTitle's each() registers tests for the test file that called it.
  // Files run one at a time, so a test registered outside a test file belongs
  // to the test file running: the one node:test dequeued last (it enqueues
  // every later file before the first one's tests report, so an enqueue says
  // nothing about which file runs).
  let current;
  for await (const event of source) {
    const { type, data } = event;
    if (!data || typeof data.file !== 'string') continue;
    // The event of a file itself: named as the runner was given the file.
    const fileRun =
      data.nesting === 0 &&
      (data.name === data.file || data.file.endsWith(`/${data.name}`));
    if (type === 'test:dequeue' && fileRun && data.file.endsWith('.test.js'))
      current = data.file;
    if (type === 'test:enqueue' || type === 'test:dequeue') continue;
    if (data.file.endsWith('.test.js')) current = data.file;
    else if (current !== undefined) data.file = current;
    if (type === 'test:start') {
      const stack = open.get(data.file) ?? [];
      stack.length = data.nesting;
      stack.push(data.name);
      open.set(data.file, stack);
      continue;
    }
    if (type !== 'test:pass' && type !== 'test:fail') continue;
    const stack = open.get(data.file) ?? [];
    const names = stack.slice(0, data.nesting);
    if (data.details?.type === 'suite') continue;
    yield `${JSON.stringify({ file: data.file, title: [...names, data.name].join(' ') })}\n`;
  }
}
