/**
 * The README's check variant sequence ("ATC check variants"), copied whole:
 * the imports, the declarations and the helper as written, the awaited
 * statements inside one async function (a module of this tree has no
 * top-level await). Compiled against the shipped result sets.
 *
 * Compiled by `npm run test:check` under `tsconfig.test.exact.json`, against
 * the built declarations (`npm run build` first). Nothing here runs.
 */

import { AdtClientOnPrem, AdtRuntimeClient } from '@mcp-abap-adt/adt-clients';
import type { IAdtResponse } from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';

declare const connection: IAbapConnection; // yours, connected

const variants = new AdtClientOnPrem(connection).getCheckVariant();
const catalogue = new AdtRuntimeClient(connection).getAtcCheckCatalogue();
const id = { checkVariantName: 'ZMY_VARIANT' };
const chkv = {
  accept: 'application/vnd.sap.adt.chkvv4+xml',
  contentType: 'application/vnd.sap.adt.chkvv4+xml',
};

/** The value of a successful answer; a refusal stops the sequence. */
function valueOf<T>(answer: IAdtResponse<T>, what: string): T {
  if (!answer.ok) throw new Error(`${what}: ${answer.getError().message}`);
  return answer.getResult().value;
}

export async function checkVariantSequence(): Promise<void> {
  valueOf(
    await variants.create(
      { ...id, packageName: '$TMP', description: 'my variant' },
      { headers: chkv },
    ),
    'create',
  );
  const defaults = String(
    valueOf(
      await catalogue.readCheckDefaults('CI_ANALYZE_WHERE'),
      'readCheckDefaults',
    ),
  );
  const document = String(
    valueOf(await variants.readMetadata(id), 'readMetadata'),
  );
  const escaped = defaults
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
  const check =
    '<chkvcheck:check xmlns:chkvcheck="http://www.sap.com/wbobj/atc/chkvCheck">' +
    '<chko:checkObject adtcore:name="CI_ANALYZE_WHERE" xmlns:chko="http://www.sap.com/wbobj/atc/chko"><chko:content/></chko:checkObject>' +
    `<chkvcheck:parameterValueXml>${escaped}</chkvcheck:parameterValueXml></chkvcheck:check>`;
  const at = document.lastIndexOf('</chkv:content>');

  const lockHandle = valueOf(await variants.lock(id), 'lock');
  try {
    const source = document.slice(0, at) + check + document.slice(at);
    valueOf(
      await variants.updateMetadata(id, { headers: chkv, source, lockHandle }),
      'updateMetadata',
    );
  } finally {
    valueOf(await variants.unlock(id, lockHandle), 'unlock');
  }
  valueOf(
    await variants.activate(id, {
      headers: { accept: 'application/xml', contentType: 'application/xml' },
    }),
    'activate',
  );
}
