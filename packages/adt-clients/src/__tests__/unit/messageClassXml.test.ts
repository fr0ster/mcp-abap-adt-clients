import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildMessageClassXml,
  parseMessageClass,
} from '../../core/messageClass/xml';
import {
  assertContains,
  assertEqual,
  assertLength,
  assertMatch,
  assertNotContains,
  assertNotMatch,
} from '../helpers/assertions';

// class with an UNKNOWN root attr (mc:futureflag) + two messages, one carrying extra attrs
const XML = `<?xml version="1.0" encoding="utf-8"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZT" adtcore:type="MSAG/N" adtcore:description="Desc" adtcore:language="DE" adtcore:masterLanguage="DE" adtcore:masterSystem="SID" adtcore:responsible="U1" mc:futureflag="X"><adtcore:packageRef adtcore:name="ZP"/><mc:messages adtcore:name="" mc:documented="false" mc:msgno="001" mc:msgtext="T1" mc:selfexplainatory="true"/><mc:messages mc:documented="true" mc:msgno="002" mc:msgtext="T2"/></mc:messageClass>`;

describe('parseMessageClass', () => {
  it('parses named fields + rawAttrs (class and messages)', () => {
    const c = parseMessageClass(XML);
    assert.equal(c.name, 'ZT');
    assert.equal(c.description, 'Desc');
    assert.equal(c.masterLanguage, 'DE');
    assert.equal(c.packageName, 'ZP');
    assert.equal(c.rawAttrs?.['mc:futureflag'], 'X');
    assertEqual(
      c.messages.map((m) => m.msgno),
      ['001', '002'],
    );
    assert.equal(c.messages[0].msgtext, 'T1');
    assert.equal(c.messages[0].rawAttrs?.['mc:documented'], 'false');
  });
});

describe('buildMessageClassXml round-trip preservation', () => {
  it('changing one message keeps other message + class attrs verbatim', () => {
    const c = parseMessageClass(XML);
    // change ONLY msg 001 text
    c.messages[0].msgtext = 'CHANGED';
    const out = buildMessageClassXml(c, {
      messageLockHandles: { '001': 'LH1' },
    });
    const re = parseMessageClass(out);
    // class-level future attr preserved
    assert.equal(re.rawAttrs?.['mc:futureflag'], 'X');
    assert.equal(re.masterLanguage, 'DE');
    // target message: text changed, other attrs kept
    const m1 = re.messages.find((m) => m.msgno === '001')!;
    assert.equal(m1.msgtext, 'CHANGED');
    assert.equal(m1.rawAttrs?.['mc:documented'], 'false');
    // untouched message preserved
    const m2 = re.messages.find((m) => m.msgno === '002')!;
    assert.equal(m2.msgtext, 'T2');
    assert.equal(m2.rawAttrs?.['mc:documented'], 'true');
    // lock handle emitted on the target
    assertContains(out, 'mc:lockhandle="LH1"');
    // namespaces appear exactly once (rawAttrs must not duplicate xmlns:*)
    assertLength(out.match(/xmlns:mc=/g), 1);
    assertLength(out.match(/xmlns:adtcore=/g), 1);
  });

  it('omits a deleted message (old filter-based path)', () => {
    const c = parseMessageClass(XML);
    c.messages = c.messages.filter((m) => m.msgno !== '002');
    const out = buildMessageClassXml(c);
    assertNotContains(out, 'mc:msgno="002"');
    assertContains(out, 'mc:msgno="001"');
  });

  it('emits <mc:deletedmessages> with lockhandle for deleted msgno; keeps other in <mc:messages>', () => {
    const c = parseMessageClass(XML);
    // Pass 001 as the message to delete (with its lock handle); 002 should stay as <mc:messages>
    const out = buildMessageClassXml(c, {
      deletedMsgnos: ['001'],
      messageLockHandles: { '001': 'LH' },
    });
    // 001 appears inside <mc:deletedmessages> carrying the lock handle
    assertMatch(out, /<mc:deletedmessages[^>]*mc:msgno="001"/);
    assertMatch(out, /<mc:deletedmessages[^>]*mc:lockhandle="LH"/);
    // 002 stays in the regular <mc:messages> element (preserved, not deleted)
    assertMatch(out, /<mc:messages[^>]*mc:msgno="002"/);
    // 002 must NOT appear inside a <mc:deletedmessages> element
    assertNotMatch(out, /<mc:deletedmessages[^>]*mc:msgno="002"/);
  });

  it('preserves an unknown/future namespace declaration + its attr (stays bound)', () => {
    const withNs = `<?xml version="1.0"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:foo="urn:foo" adtcore:name="ZT" adtcore:type="MSAG/N" foo:bar="baz"><adtcore:packageRef adtcore:name="ZP"/></mc:messageClass>`;
    const out = buildMessageClassXml(parseMessageClass(withNs));
    // foo:bar kept AND its xmlns:foo declaration kept (no unbound prefix)
    assertContains(out, 'foo:bar="baz"');
    assertContains(out, 'xmlns:foo="urn:foo"');
    // template-owned namespaces still exactly once
    assertLength(out.match(/xmlns:mc=/g), 1);
    assertLength(out.match(/xmlns:adtcore=/g), 1);
  });
});
