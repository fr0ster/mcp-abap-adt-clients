/**
 * The conformance check's search-name rules (spec 3.6): the search type
 * tables `ADT_SEARCH_TYPES_ONPREM`, `_CLOUD` and `_BASIS_740` against each
 * release's recorded answers (`corpus/adt/informationsystem/<release>/`).
 *
 * Per release: on S/4HANA 2025 and ABAP cloud the table equals the recorded
 * object types list, name for name, `type` for `type`, groups as groups; on
 * SAP_BASIS 7.40, which has no list, every name has a recorded search with a
 * hit and every recorded name the table lacks answered none; on all three,
 * every `main` of the variant's type table is a search name of it, and every
 * evidence name is a recorded case. Every conflict found must be in
 * `SEARCH_TYPE_DIVERGENCES` with its reason, and every entry there must still
 * be found.
 *
 * The second half proves the check bites: a minimal table and answers that
 * pass, and for each rule one change that makes that rule, and only it, fail.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ADT_SEARCH_TYPES_BASIS_740,
  ADT_SEARCH_TYPES_CLOUD,
  ADT_SEARCH_TYPES_ONPREM,
  type AdtApiTable,
} from '@mcp-abap-adt/interfaces-adt';
import { assertEqual, assertThrows } from '../../helpers/assertions';
import { each } from '../../helpers/eachTitle';
import {
  RELEASES,
  type RecordedRelease,
  recordedSearchTypes,
} from '../../helpers/recordedConformance';
import {
  checkSearchTypes,
  type IListedName,
  type ISearchTypeAnswers,
  type ISearchTypeConflict,
  quickSearchHits,
  readObjectTypesList,
  type SearchTypeTable,
} from '../../helpers/searchTypesConformance';
import { TYPE_TABLES } from '../../helpers/typeTableConformance';
import { SEARCH_TYPE_DIVERGENCES } from './recorded';

const SEARCH_TABLES: { readonly [R in RecordedRelease]: SearchTypeTable } = {
  's4-2025': ADT_SEARCH_TYPES_ONPREM,
  'abap-cloud': ADT_SEARCH_TYPES_CLOUD,
  'basis-740': ADT_SEARCH_TYPES_BASIS_740,
};

function typeTableOf(release: RecordedRelease): AdtApiTable<string> {
  const table = TYPE_TABLES[RELEASES[release]];
  if (!table) throw new Error(`no type table for ${release}`);
  return table;
}

const RECORDED: readonly RecordedRelease[] = [
  's4-2025',
  'abap-cloud',
  'basis-740',
];

each(describe, RECORDED)(
  '%s: the search type table against the recorded answers',
  (release) => {
    it('reports exactly the recorded divergences', () => {
      const conflicts = checkSearchTypes(
        SEARCH_TABLES[release],
        typeTableOf(release),
        recordedSearchTypes(release),
      );
      assertEqual(
        conflicts,
        SEARCH_TYPE_DIVERGENCES[release].map(({ rule, name, detail }) => ({
          rule,
          name,
          detail,
        })),
      );
    });
  },
);

describe('what each release recorded', () => {
  it('S/4HANA 2025 lists 385 names in 386 items, HOTA a code and a group', () => {
    const { listed } = recordedSearchTypes('s4-2025');
    assert.equal(listed?.size, 385);
    assertEqual(listed?.get('HOTA'), { type: 'HOTA/HDI', group: true });
    assertEqual(listed?.get('STRU'), { type: 'TABL/DS', group: false });
  });

  it('ABAP cloud lists 372 names in 373 items', () => {
    assert.equal(recordedSearchTypes('abap-cloud').listed?.size, 372);
  });

  it('7.40 answers no list, and a search per name', () => {
    const { listed, searches } = recordedSearchTypes('basis-740');
    assert.equal(listed, undefined);
    assertEqual(
      [...searches.keys()].sort(),
      [
        ...Object.keys(ADT_SEARCH_TYPES_BASIS_740),
        'STRU',
        'DTAB',
        'REPO',
        'INCL',
        'BADI',
        'NOPE',
      ].sort(),
    );
  });
});

describe('a deliberate break fails the check against the recorded answers', () => {
  it('a recorded list losing a name the table holds: unlisted alone', () => {
    const answers = recordedSearchTypes('s4-2025');
    const listed = new Map(answers.listed);
    listed.delete('DEVC');
    assertEqual(
      checkSearchTypes(ADT_SEARCH_TYPES_ONPREM, typeTableOf('s4-2025'), {
        ...answers,
        listed,
      }),
      [
        {
          rule: 'unlisted',
          name: 'DEVC',
          detail: 'DEVC is no name of the recorded list',
        },
      ],
    );
  });

  it('a table entry with another code: type alone', () => {
    const { STRU: _stru, ...rest } = ADT_SEARCH_TYPES_ONPREM;
    const table: SearchTypeTable = {
      ...rest,
      STRU: { type: 'TABL/DT', evidence: 'search-types-s4-2025--objecttypes' },
    };
    assertEqual(
      checkSearchTypes(
        table,
        typeTableOf('s4-2025'),
        recordedSearchTypes('s4-2025'),
      ),
      [
        {
          rule: 'type',
          name: 'STRU',
          detail: 'the table says type TABL/DT, the list type TABL/DS',
        },
      ],
    );
  });
});

/** A type table with one class code whose main type is `CLAS`. */
const FIXTURE_TYPES: AdtApiTable<string> = {
  class: {
    kind: 'class',
    collection: '/sap/bc/adt/oo/classes',
    codes: {
      'CLAS/OC': {
        main: 'CLAS',
        parent: null,
        nameMaxLength: 30,
        operations: ['read'],
        evidence: 'system-description-fixture--07-typestructure',
      },
    },
  },
};

const LISTED_EVIDENCE = 'search-types-fixture--objecttypes';
const SEARCHED_EVIDENCE = 'search-types-basis-740--quick-search';

/** A listed table: a main type, an alias, a group, and a name twice. */
const FIXTURE_LISTED_TABLE: SearchTypeTable = {
  CLAS: { type: 'CLAS/OC', evidence: LISTED_EVIDENCE },
  STRU: { type: 'TABL/DS', evidence: LISTED_EVIDENCE },
  ABAP_TEST_COCKPIT: { group: true, evidence: LISTED_EVIDENCE },
  HOTA: { type: 'HOTA/HDI', group: true, evidence: LISTED_EVIDENCE },
};

const FIXTURE_LIST = new Map<string, IListedName>([
  ['CLAS', { type: 'CLAS/OC', group: false }],
  ['STRU', { type: 'TABL/DS', group: false }],
  ['ABAP_TEST_COCKPIT', { type: undefined, group: true }],
  ['HOTA', { type: 'HOTA/HDI', group: true }],
]);

const FIXTURE_LISTED_ANSWERS: ISearchTypeAnswers = {
  evidence: new Set([LISTED_EVIDENCE]),
  listed: FIXTURE_LIST,
  searches: new Map(),
};

/** A measured table (7.40's shape): one name. */
const FIXTURE_MEASURED_TABLE: SearchTypeTable = {
  CLAS: { answered: ['CLAS/OC'], evidence: SEARCHED_EVIDENCE },
};

const FIXTURE_MEASURED_ANSWERS: ISearchTypeAnswers = {
  evidence: new Set([SEARCHED_EVIDENCE]),
  listed: undefined,
  searches: new Map<string, readonly string[]>([
    ['CLAS', ['CLAS/OC']],
    ['STRU', []],
  ]),
};

const only = (conflicts: ISearchTypeConflict[]) =>
  conflicts.map(({ rule, name }) => `${rule} ${name}`);

describe('the check bites: the fixtures pass', () => {
  it('a listed table that equals its list', () => {
    assertEqual(
      checkSearchTypes(
        FIXTURE_LISTED_TABLE,
        FIXTURE_TYPES,
        FIXTURE_LISTED_ANSWERS,
      ),
      [],
    );
  });

  it('a measured table whose name answered a hit, and an alias that answered none', () => {
    assertEqual(
      checkSearchTypes(
        FIXTURE_MEASURED_TABLE,
        FIXTURE_TYPES,
        FIXTURE_MEASURED_ANSWERS,
      ),
      [],
    );
  });
});

describe('the check bites: each rule, alone', () => {
  it('unlisted: a table name the list lacks', () => {
    const listed = new Map(FIXTURE_LIST);
    listed.delete('STRU');
    assertEqual(
      only(
        checkSearchTypes(FIXTURE_LISTED_TABLE, FIXTURE_TYPES, {
          ...FIXTURE_LISTED_ANSWERS,
          listed,
        }),
      ),
      ['unlisted STRU'],
    );
  });

  it('unentered: a list name the table lacks', () => {
    const listed = new Map(FIXTURE_LIST);
    listed.set('DTAB', { type: 'TABL/DT', group: false });
    assertEqual(
      only(
        checkSearchTypes(FIXTURE_LISTED_TABLE, FIXTURE_TYPES, {
          ...FIXTURE_LISTED_ANSWERS,
          listed,
        }),
      ),
      ['unentered DTAB'],
    );
  });

  it('type: a code other than the list says', () => {
    assertEqual(
      only(
        checkSearchTypes(
          {
            ...FIXTURE_LISTED_TABLE,
            STRU: { type: 'TABL/DT', evidence: LISTED_EVIDENCE },
          },
          FIXTURE_TYPES,
          FIXTURE_LISTED_ANSWERS,
        ),
      ),
      ['type STRU'],
    );
  });

  it('type: a group entered as no group', () => {
    assertEqual(
      only(
        checkSearchTypes(
          {
            ...FIXTURE_LISTED_TABLE,
            HOTA: { type: 'HOTA/HDI', evidence: LISTED_EVIDENCE },
          },
          FIXTURE_TYPES,
          FIXTURE_LISTED_ANSWERS,
        ),
      ),
      ['type HOTA'],
    );
  });

  it('type: a name twice in the list, entered as its code alone', () => {
    const listed = new Map(FIXTURE_LIST);
    listed.set('CLAS', { type: 'CLAS/OC', group: true });
    assertEqual(
      only(
        checkSearchTypes(FIXTURE_LISTED_TABLE, FIXTURE_TYPES, {
          ...FIXTURE_LISTED_ANSWERS,
          listed,
        }),
      ),
      ['type CLAS'],
    );
  });

  it('main: a code whose main type is no search name', () => {
    const { CLAS: _clas, ...table } = FIXTURE_MEASURED_TABLE;
    assertEqual(
      only(
        checkSearchTypes(
          {
            ...table,
            INTF: { answered: ['INTF/OI'], evidence: SEARCHED_EVIDENCE },
          },
          FIXTURE_TYPES,
          {
            ...FIXTURE_MEASURED_ANSWERS,
            searches: new Map<string, readonly string[]>([
              ['INTF', ['INTF/OI']],
              ['CLAS', []],
            ]),
          },
        ),
      ),
      ['main CLAS/OC'],
    );
  });

  it('evidence: an evidence name no recorded case carries', () => {
    assertEqual(
      only(
        checkSearchTypes(FIXTURE_LISTED_TABLE, FIXTURE_TYPES, {
          ...FIXTURE_LISTED_ANSWERS,
          evidence: new Set(['search-types-fixture--01-objecttypes']),
        }),
      ),
      [
        'evidence ABAP_TEST_COCKPIT',
        'evidence CLAS',
        'evidence HOTA',
        'evidence STRU',
      ],
    );
  });

  it('no-hits: a measured name whose recorded search answered none', () => {
    assertEqual(
      only(
        checkSearchTypes(FIXTURE_MEASURED_TABLE, FIXTURE_TYPES, {
          ...FIXTURE_MEASURED_ANSWERS,
          searches: new Map<string, readonly string[]>([
            ['CLAS', []],
            ['STRU', []],
          ]),
        }),
      ),
      ['no-hits CLAS'],
    );
  });

  it('answered: a measured name whose hits carry another code than the table says', () => {
    assertEqual(
      checkSearchTypes(FIXTURE_MEASURED_TABLE, FIXTURE_TYPES, {
        ...FIXTURE_MEASURED_ANSWERS,
        searches: new Map<string, readonly string[]>([
          ['CLAS', ['PROG/P', 'PROG/P']],
          ['STRU', []],
        ]),
      }).map(({ rule, name, detail }) => `${rule} ${name}: ${detail}`),
      [
        'answered CLAS: the recorded search for CLAS answered PROG/P, the table says CLAS/OC',
      ],
    );
  });

  it('answered: a hit of one more code than the table says', () => {
    assertEqual(
      only(
        checkSearchTypes(FIXTURE_MEASURED_TABLE, FIXTURE_TYPES, {
          ...FIXTURE_MEASURED_ANSWERS,
          searches: new Map<string, readonly string[]>([
            ['CLAS', ['CLAS/OC', 'INTF/OI']],
            ['STRU', []],
          ]),
        }),
      ),
      ['answered CLAS'],
    );
  });

  it('no-hits: a measured name with no recorded search', () => {
    assertEqual(
      only(
        checkSearchTypes(FIXTURE_MEASURED_TABLE, FIXTURE_TYPES, {
          ...FIXTURE_MEASURED_ANSWERS,
          searches: new Map<string, readonly string[]>([['STRU', []]]),
        }),
      ),
      ['no-hits CLAS'],
    );
  });

  it('hits-unentered: a recorded name the table lacks that answered a hit', () => {
    assertEqual(
      only(
        checkSearchTypes(FIXTURE_MEASURED_TABLE, FIXTURE_TYPES, {
          ...FIXTURE_MEASURED_ANSWERS,
          searches: new Map<string, readonly string[]>([
            ['CLAS', ['CLAS/OC']],
            ['STRU', ['TABL/DS', 'TABL/DS', 'TABL/DS']],
          ]),
        }),
      ),
      ['hits-unentered STRU'],
    );
  });
});

describe('the readers refuse what is not the recorded shape', () => {
  const list = (items: string, total: number) =>
    '<?xml version="1.0" encoding="utf-8"?><nameditem:namedItemList xmlns:nameditem="http://www.sap.com/adt/nameditem">' +
    `<nameditem:totalItemCount>${total}</nameditem:totalItemCount>${items}</nameditem:namedItemList>`;
  const item = (name: string, data: string) =>
    `<nameditem:namedItem><nameditem:name>${name}</nameditem:name><nameditem:data>${data}</nameditem:data></nameditem:namedItem>`;

  it('reads a name twice as the union of its items', () => {
    assertEqual(
      readObjectTypesList(
        list(
          item('HOTA', 'type:HOTA/HDI;usedBy:quick_search') +
            item('HOTA', 'type:WGRP;usedBy:quick_search'),
          2,
        ),
      ),
      new Map([['HOTA', { type: 'HOTA/HDI', group: true }]]),
    );
  });

  it('leaves out an item not used by the quick search', () => {
    assertEqual(
      readObjectTypesList(
        list(
          item('CLAS', 'type:CLAS/OC;usedBy:quick_search') +
            item('XXXX', 'type:XXXX;usedBy:virtual_folders'),
          2,
        ),
      ),
      new Map([['CLAS', { type: 'CLAS/OC', group: false }]]),
    );
  });

  it('an item count other than totalItemCount', () => {
    assertThrows(
      () => readObjectTypesList(list(item('CLAS', 'type:CLAS/OC'), 2)),
      'object types list: 1 items, totalItemCount 2',
    );
  });

  it('an item without a type', () => {
    assertThrows(
      () => readObjectTypesList(list(item('CLAS', 'usedBy:quick_search'), 1)),
      'object types list: CLAS has no type',
    );
  });

  it('a name twice with two codes', () => {
    assertThrows(
      () =>
        readObjectTypesList(
          list(
            item('CLAS', 'type:CLAS/OC;usedBy:quick_search') +
              item('CLAS', 'type:CLAS/OCX;usedBy:quick_search'),
            2,
          ),
        ),
      'object types list: CLAS twice, as CLAS/OC and CLAS/OCX',
    );
  });

  it("a quick search answer reads each object reference's code", () => {
    assertEqual(
      quickSearchHits(
        '<?xml version="1.0" encoding="utf-8"?><adtcore:objectReferences xmlns:adtcore="http://www.sap.com/adt/core">' +
          '<adtcore:objectReference adtcore:type="CLAS/OC" adtcore:name="A"/>' +
          '<adtcore:objectReference adtcore:type="CLAS/OC" adtcore:name="B"/>' +
          '</adtcore:objectReferences>',
      ),
      ['CLAS/OC', 'CLAS/OC'],
    );
    assertThrows(
      () => quickSearchHits('<x/>'),
      'quick search: not one objectReferences',
    );
  });
});
