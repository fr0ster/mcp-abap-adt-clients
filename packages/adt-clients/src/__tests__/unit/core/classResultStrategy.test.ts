/**
 * The class's default readings.
 *
 * A set is given to an implementation once, at the factory, rather than a
 * strategy per call: a consumer that wants documents whole wants them for every
 * member it touches, and none of them changes its mind between `create` and
 * `read` of the same object.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IAdtWireResponse } from '@mcp-abap-adt/interfaces-adt-connection';
import { classDocuments } from '../../../core/class/types';

const wire = (data: string): IAdtWireResponse => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: {},
});

describe('the class default result strategies', () => {
  it('answers the source as it arrived', () => {
    assert.equal(classDocuments.source(wire('CLASS zcl_x.')), 'CLASS zcl_x.');
  });

  it('answers an empty source as empty rather than as absence', () => {
    // ADT answers a read for a missing class with 200 and no body. Whether that
    // is absence is the error strategy's question, not this one's — and the two
    // readings of those same bytes are why the axes are separate.
    assert.equal(classDocuments.source(wire('')), '');
  });

  it('answers nothing for an update', () => {
    // ADT answers a write with nothing worth reading. `void`, not a document
    // nobody asked for.
    assert.equal(classDocuments.updated(wire('')), undefined);
  });

  it('reads every member from the same answer, without parsing it', () => {
    // Decision 5: the document is the consumer's to parse, and this library does
    // not know which fields they need. Every default is that document.
    const document = '<class:abapClass adtcore:name="ZCL_X"/>';
    assert.equal(classDocuments.created(wire(document)), document);
    assert.equal(classDocuments.metadata(wire(document)), document);
    assert.equal(classDocuments.check(wire(document)), document);
    assert.equal(classDocuments.activation(wire(document)), document);
    assert.equal(classDocuments.validation(wire(document)), document);
    assert.equal(classDocuments.deletion(wire(document)), document);
  });

  it('answers a non-string body as its string, not as [object Object]', () => {
    // A connection that parsed JSON for us still owes the caller a document.
    assert.equal(classDocuments.source(wire(undefined as never)), '');
  });
});
