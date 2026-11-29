/**
 * The one escaping every XML body this library writes goes through. Each
 * character is pinned here; that a value reads back as given through a
 * conforming parser is shown in `core/createWhiteSpace.test.ts` and
 * `core/shared/documentPatch.test.ts`.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { escapeXmlAttr, escapeXmlText } from '../../../utils/xml';

describe('escapeXmlAttr', () => {
  it('escapes all five XML attribute metacharacters', () => {
    assert.equal(
      escapeXmlAttr(`a&b<c>d"e'f`),
      'a&amp;b&lt;c&gt;d&quot;e&apos;f',
    );
  });

  it('writes LF, tab and CR as references, which a parser would read as spaces', () => {
    assert.equal(
      escapeXmlAttr('a\nb\tc\rd\r\ne'),
      'a&#10;b&#9;c&#13;d&#13;&#10;e',
    );
  });

  it('leaves plain text unchanged', () => {
    assert.equal(escapeXmlAttr('ZOK_TEST_FUNC'), 'ZOK_TEST_FUNC');
  });
});

describe('escapeXmlText', () => {
  it('escapes &, < and >, and leaves the quotes', () => {
    assert.equal(escapeXmlText(`a&b<c>d"e'f`), `a&amp;b&lt;c&gt;d"e'f`);
  });

  it('writes CR as a reference, which a parser would read as LF; LF and tab as they are', () => {
    assert.equal(escapeXmlText('a\rb\r\nc\td\ne'), 'a&#13;b&#13;\nc\td\ne');
  });

  it('leaves plain text unchanged', () => {
    assert.equal(escapeXmlText('ZOK_TEST_FUNC'), 'ZOK_TEST_FUNC');
  });
});
