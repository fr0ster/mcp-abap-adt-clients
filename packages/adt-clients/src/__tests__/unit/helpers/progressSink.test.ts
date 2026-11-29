/**
 * `withProgressSink` (spec §6.3): the progress lines go to the sink while the
 * work runs and to the default sink (stderr) again after it, also when the
 * work rejects.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  logTestSkip,
  withProgressSink,
} from '../../helpers/testProgressLogger';

describe('withProgressSink', () => {
  it('collects the lines logged while the work runs', async () => {
    const lines: string[] = [];
    await withProgressSink(
      (line) => lines.push(line),
      () => logTestSkip(undefined, 'a thing', 'no system'),
    );
    assert.equal(lines.length > 0, true);
    assert.equal(lines.join('').includes('a thing'), true);
  });

  it('puts the default sink back after a rejection', async () => {
    const lines: string[] = [];
    await assert.rejects(
      withProgressSink(
        (line) => lines.push(line),
        async () => {
          throw new Error('work failed');
        },
      ),
      /work failed/,
    );
    const after: string[] = [];
    // A second sink proves the first is no longer installed.
    await withProgressSink(
      (line) => after.push(line),
      () => logTestSkip(undefined, 'second', 'r'),
    );
    assert.equal(lines.join('').includes('second'), false);
    assert.equal(after.join('').includes('second'), true);
  });

  it('puts the outer sink back when a nested one ends', async () => {
    const outer: string[] = [];
    const inner: string[] = [];
    await withProgressSink(
      (line) => outer.push(line),
      async () => {
        await withProgressSink(
          (line) => inner.push(line),
          () => logTestSkip(undefined, 'inside', 'r'),
        );
        logTestSkip(undefined, 'after', 'r');
      },
    );
    assert.equal(inner.join('').includes('inside'), true);
    assert.equal(outer.join('').includes('after'), true);
    assert.equal(inner.join('').includes('after'), false);
  });
});
