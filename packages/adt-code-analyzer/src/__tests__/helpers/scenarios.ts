/**
 * The recorded worlds the call tests run against: a program with its
 * include, and a function group whose local class is defined in `…D01` and
 * implemented in `…P01` (the shapes measured on premise, 2026-11-29). Each
 * answers the outline, the sources (with an `etag`) and the navigations as
 * SAP did: a local class's link at its implementation without a body and at
 * its definition with its include's source; an event and a local class's
 * event are a failing test, never an answer.
 */

import { AdtCodeAnalyzer } from '../../AdtCodeAnalyzer';
import { readNavigationTarget } from '../../readings/navigation';
import { readObjectOutline } from '../../readings/outline';
import { blockEndScanner } from '../../scanner';
import type { BlockEndScanner } from '../../types';
import { fixture, recorded } from './fixtures';
import {
  type Answer,
  adtMembers,
  RecordingConnection,
  type Traced,
} from './recording';

export const PROGRAM = '/sap/bc/adt/programs/programs/zprog/source/main';
export const INCLUDE = '/sap/bc/adt/programs/includes/zprog_i01/source/main';
export const GROUP = '/sap/bc/adt/functions/groups/zfg';
export const D01 = `${GROUP}/includes/lzfgd01/source/main`;
export const D02 = `${GROUP}/includes/lzfgd02/source/main`;
export const P01 = `${GROUP}/includes/lzfgp01/source/main`;
export const F01 = `${GROUP}/includes/lzfgf01/source/main`;
export const I01 = `${GROUP}/includes/lzfgi01/source/main`;
export const MODULE = `${GROUP}/fmodules/z_fg_run/source/main`;
export const E01 = `${GROUP}/includes/lzfge01/source/main`;
export const CLASS = '/sap/bc/adt/oo/classes/zmcp_d1_276d_cl';
export const CLASS_MAIN = `${CLASS}/source/main`;
export const CLASS_DEFINITIONS = `${CLASS}/includes/definitions`;
export const CLASS_IMPLEMENTATIONS = `${CLASS}/includes/implementations`;
/** The recorded report of event handlers (`report-events-*`) and its includes. */
export const REPORT =
  '/sap/bc/adt/programs/programs/zprobe_evt_abbr/source/main';
const reportInclude = (suffix: string) =>
  `/sap/bc/adt/programs/includes/zprobe_evt_abbr_${suffix}/source/main`;
export const REPORT_I1 = reportInclude('i1');
export const REPORT_I2 = reportInclude('i2');
export const REPORT_I3 = reportInclude('i3');

const reference = (include: string, line: number, column: number) =>
  `<?xml version="1.0" encoding="utf-8"?><adtcore:objectReference adtcore:uri="${include}#start=${line},${column}" xmlns:adtcore="http://www.sap.com/adt/core"/>`;

const refusal = (code: string) =>
  `<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="uriMappingError"/><message lang="EN">${code}</message></exc:exception>`;

/** Which requests a world refuses, by a part of their URL. */
export interface Refusals {
  outline?: boolean;
  envelope?: boolean;
  /** Navigations whose `uri` names this fragment's name. */
  navigation?: readonly string[];
  /** Source reads of these includes. */
  source?: readonly string[];
  /** Includes that do not exist: their source read is answered `404`. */
  absent?: readonly string[];
  /** Answer a navigation at another place: name → `[include, line, column]`. */
  moved?: Readonly<Record<string, [string, number, number]>>;
  /** Answer a navigation sent with a body at another place: name → `[include, line, column]`. */
  movedWithBody?: Readonly<Record<string, [string, number, number]>>;
  /** Replace the program's outline. */
  programOutline?: string;
  /** Replace the function group include's outline. */
  groupIncludeOutline?: string;
  /** Replace a source: include → text. */
  texts?: Readonly<Record<string, string>>;
  /** The scanner the analyzer is given (default: the shipped one). */
  scanner?: BlockEndScanner;
}

const SOURCES: Record<string, string> = {
  [PROGRAM]: 'zprog.abap.txt',
  [INCLUDE]: 'zprog_i01.abap.txt',
  [D01]: 'lzfgd01.abap.txt',
  [D02]: 'lzfgd02.abap.txt',
  [P01]: 'lzfgp01.abap.txt',
  [F01]: 'lzfgf01.abap.txt',
  [I01]: 'lzfgi01.abap.txt',
  [MODULE]: 'z_fg_run.abap.txt',
  [E01]: 'lzfge01.abap.txt',
  [CLASS_MAIN]: 'zcl_main.abap.txt',
  [CLASS_DEFINITIONS]: 'zcl_definitions.abap.txt',
  [CLASS_IMPLEMENTATIONS]: 'zcl_implementations.abap.txt',
  [REPORT]: 'report-events.abap.txt',
  [REPORT_I1]: 'report-events-i1.abap.txt',
  [REPORT_I2]: 'report-events-i2.abap.txt',
  [REPORT_I3]: 'report-events-i3.abap.txt',
};

/** The place each fragment's name navigates to, without a body and with one. */
const NAVIGATIONS: Record<
  string,
  { bare: [string, number, number]; body?: [string, number, number] }
> = {
  'PROG/PU;name=CALC': { bare: [PROGRAM, 23, 5] },
  'PROG/PU;name=INC_FORM': { bare: [INCLUDE, 1, 5] },
  'PROG/PM;name=USER_COMMAND': { bare: [PROGRAM, 32, 7] },
  'PROG/PU;name=ODD': { bare: ['/sap/bc/adt/other/odd/source/main', 1, 5] },
  'PROG/PN;name=LIF': { bare: [PROGRAM, 2, 10] },
  'PROG/PL;name=LCL': { bare: [PROGRAM, 11, 6], body: [PROGRAM, 5, 6] },
  'PROG/PLM;name=LCL': { bare: [PROGRAM, 12, 9] },
  'FUGR/PU;name=FG_FORM': { bare: [F01, 1, 5] },
  'FUGR/PM;name=FG_MODULE': { bare: [I01, 1, 7] },
  'FUGR/PL;name=LCL_FG': { bare: [D01, 1, 6], body: [P01, 1, 6] },
  'FUGR/PLM;name=LCL_FG': { bare: [P01, 2, 9] },
  'FUGR/PLM;name=LCL_TWO': { bare: [P01, 6, 9] },
};

export function world(refusals: Refusals = {}) {
  const respond = (request: Traced): Answer => {
    const { method, url } = request;
    if (url === '/sap/bc/adt/communication/batch')
      return { status: refusals.envelope ? 500 : 202 };
    if (method === 'GET' && url.includes('/objectstructure')) {
      if (refusals.outline) return { status: 404, data: refusal('no outline') };
      if (url.startsWith('/sap/bc/adt/programs/programs/zprog/'))
        return {
          status: 200,
          data: refusals.programOutline ?? fixture('program-outline.xml'),
        };
      if (url.startsWith('/sap/bc/adt/programs/programs/zprobe_evt_abbr/'))
        return { status: 200, data: fixture('report-events-outline.xml') };
      if (url.startsWith(`${GROUP}/objectstructure`))
        return { status: 200, data: fixture('group-outline.xml') };
      if (url.startsWith('/sap/bc/adt/programs/includes/lzfgtop/'))
        return {
          status: 200,
          data:
            refusals.groupIncludeOutline ??
            fixture('group-include-outline.xml'),
        };
      if (url.startsWith(`${CLASS}/objectstructure`))
        return { status: 200, data: recorded('read-outline-local-class') };
    }
    if (method === 'GET') {
      const include = url.split('?')[0] ?? '';
      const file = SOURCES[include];
      if (file !== undefined) {
        if (refusals.source?.includes(include))
          return { status: 500, data: refusal('no source') };
        return {
          status: 200,
          data: refusals.texts?.[include] ?? fixture(file),
          headers: {
            'content-type': 'text/plain; charset=utf-8',
            etag: `etag-${file}`,
          },
        };
      }
      if (refusals.absent?.includes(include))
        return { status: 404, data: refusal('no such include') };
    }
    if (
      method === 'POST' &&
      url.startsWith('/sap/bc/adt/navigation/target?uri=')
    ) {
      if (url.includes('%2FPE;') || url.includes('%2FPLE;'))
        throw new Error(`navigated an event: ${url}`);
      for (const [name, place] of Object.entries(NAVIGATIONS)) {
        const [type, rest] = name.split(';');
        if (!url.includes(`${type?.replace('/', '%2F')};${rest}`)) continue;
        if (refusals.navigation?.some((each) => name.endsWith(each)))
          return { status: 400, data: refusal('EU/061') };
        const moved =
          request.body !== undefined &&
          refusals.movedWithBody?.[name] !== undefined
            ? refusals.movedWithBody[name]
            : refusals.moved?.[name];
        const [include, line, column] =
          moved ??
          (request.body !== undefined && place.body !== undefined
            ? place.body
            : place.bare);
        return { status: 200, data: reference(include, line, column) };
      }
      // Any other form of a replaced program: its FORM statement there.
      const name = url.slice(url.indexOf('name=') + 5).toLowerCase();
      const text = refusals.texts?.[PROGRAM];
      if (text !== undefined && url.includes('PROG%2FPU;')) {
        const line = text.split('\n').indexOf(`FORM ${name}.`);
        if (line !== -1)
          return { status: 200, data: reference(PROGRAM, line + 1, 5) };
      }
    }
    throw new Error(`no answer for ${method} ${url}`);
  };
  const connection = new RecordingConnection(respond);
  const analyzer = new AdtCodeAnalyzer({
    client: adtMembers,
    connection,
    variant: 'onprem',
    readings: { outline: readObjectOutline, navigation: readNavigationTarget },
    scanner: refusals.scanner ?? blockEndScanner,
  });
  return { connection, analyzer };
}

/** The group include's outline with a second provisional RUN of LCL_FG, linked into `…D02`, which SAP places in `…P01` too. */
export function twoRuns(): string {
  return fixture('group-include-outline.xml').replace(
    '<abapsource:objectStructureElement adtcore:name="FG_FORM"',
    `<abapsource:objectStructureElement adtcore:name="LCL_FG" include="LZFGD02" adtcore:type="FUGR/PL"><atom:link rel="http://www.sap.com/adt/relations/source/definitionIdentifier" href="${GROUP}/includes/lzfgd02/source/main#type=FUGR%2FPL;name=LCL_FG"/><abapsource:objectStructureElement adtcore:name="RUN" clif_name="LCL_FG" adtcore:type="FUGR/PLM"><atom:link rel="http://www.sap.com/adt/relations/source/implementationIdentifier" href="${GROUP}/includes/lzfgd02/source/main#type=FUGR%2FPLM;name=LCL_FG%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20RUN"/></abapsource:objectStructureElement></abapsource:objectStructureElement>\n  <abapsource:objectStructureElement adtcore:name="FG_FORM"`,
  );
}

/** The group include's outline with RUN of LCL_FG listed twice, identically (one link). */
export function identicalRuns(): string {
  const outline = fixture('group-include-outline.xml');
  const start = outline.indexOf(
    '    <abapsource:objectStructureElement adtcore:name="RUN"',
  );
  const end =
    outline.indexOf('</abapsource:objectStructureElement>', start) +
    '</abapsource:objectStructureElement>'.length;
  const run = outline.slice(start, end);
  return `${outline.slice(0, end)}\n${run}${outline.slice(end)}`;
}

/** The group include's outline with event handlers in an include `…E01`, `GET PERNR` among them. */
export function groupEvents(): string {
  return fixture('group-include-outline.xml').replace(
    '<abapsource:objectStructureElement adtcore:name="FG_FORM"',
    `<abapsource:objectStructureElement adtcore:name="START-OF-SELECTION" adtcore:type="FUGR/PE"><atom:link rel="http://www.sap.com/adt/relations/source/definitionIdentifier" href="${E01}#type=FUGR%2FPE;name=START-OF-SELECTION"/></abapsource:objectStructureElement>\n  <abapsource:objectStructureElement adtcore:name="GET PERNR" adtcore:type="FUGR/PE"><atom:link rel="http://www.sap.com/adt/relations/source/definitionIdentifier" href="${E01}#type=FUGR%2FPE;name=GET%20PERNR"/></abapsource:objectStructureElement>\n  <abapsource:objectStructureElement adtcore:name="FG_FORM"`,
  );
}
