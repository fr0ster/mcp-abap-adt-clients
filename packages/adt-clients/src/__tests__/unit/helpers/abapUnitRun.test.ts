/**
 * `readRunResult` reads the tests that ran and the failures they raised from
 * a result document in the format it was asked for; a format it cannot read
 * is thrown, never read as "no failures".
 */
import { describe, it } from 'node:test';
import { readMethodVerdicts, readRunResult } from '../../helpers/abapUnitRun';
import {
  assertEqual,
  assertMatchObject,
  assertThrows,
} from '../../helpers/assertions';

describe('readRunResult', () => {
  it('reads an abapunit document: its methods and alert kinds', () => {
    const doc =
      '<aunit:runResult><testMethod adtcore:name="TEST_A"/><testMethod adtcore:name="TEST_B"><alerts><alert kind="failedAssertion"/></alerts></testMethod></aunit:runResult>';
    assertMatchObject(readRunResult(doc, 'abapunit'), {
      methods: ['TEST_A', 'TEST_B'],
      alerts: ['failedAssertion'],
    });
  });

  it('reads a junit document: its testcases and failures', () => {
    const doc =
      '<testsuites><testsuite><testcase name="TEST_A"/><testcase name="TEST_B"><failure message="x"/></testcase></testsuite></testsuites>';
    assertMatchObject(readRunResult(doc, 'junit'), {
      methods: ['TEST_A', 'TEST_B'],
      alerts: ['failure'],
    });
  });

  it('throws for a format it cannot read', () => {
    assertThrows(() => readRunResult('<x/>', 'tap'), /cannot be read/);
  });
});

describe('readRunResult reads the document, not its spelling', () => {
  it('finds an alert whose kind is not its first attribute', () => {
    const doc =
      '<aunit:runResult xmlns:aunit="http://www.sap.com/adt/aunit" xmlns:adtcore="http://www.sap.com/adt/core"><program><testClasses><testClass><testMethods><testMethod adtcore:uri="/x" adtcore:name="FAILS"><alerts><alert severity="critical" kind="failedAssertion"><title>x</title></alert></alerts></testMethod></testMethods></testClass></testClasses></program></aunit:runResult>';
    assertMatchObject(readRunResult(doc, 'abapunit'), {
      methods: ['FAILS'],
      alerts: ['failedAssertion'],
    });
  });

  it('reads other prefixes and line breaks inside a tag', () => {
    const doc =
      '<a:runResult xmlns:a="u" xmlns:c="v"><a:testMethod\n  c:name="TEST_A"\n><a:alert\n   kind="exception"/></a:testMethod></a:runResult>';
    assertMatchObject(readRunResult(doc), {
      methods: ['TEST_A'],
      alerts: ['exception'],
    });
  });

  it('finds a junit failure nested with attributes in any order', () => {
    const doc =
      '<testsuites><testsuite name="s"><testcase classname="c" name="T1"><error type="x" message="y"/></testcase></testsuite></testsuites>';
    assertMatchObject(readRunResult(doc, 'junit'), {
      methods: ['T1'],
      alerts: ['error'],
    });
  });
});

describe('readRunResult refuses what it cannot read', () => {
  it('throws for a result that is not XML', () => {
    assertThrows(
      () => readRunResult('<runResult><testMethod name="A"></runResult>'),
      /not XML/,
    );
  });
});

describe('readMethodVerdicts', () => {
  it('names each method with its class and the alerts under it, attributes in any order', () => {
    const doc =
      '<aunit:runResult xmlns:aunit="a" xmlns:adtcore="c"><program adtcore:name="ZP" adtcore:type="PROG/P"><testClasses><testClass adtcore:uri="/u" adtcore:name="LTC"><testMethods><testMethod adtcore:name="OK"/><testMethod adtcore:uri="/m" adtcore:name="FAILS"><alerts><alert severity="critical" kind="failedAssertion"/></alerts></testMethod></testMethods></testClass></testClasses></program></aunit:runResult>';
    assertMatchObject(readMethodVerdicts(doc), {
      programTypes: ['PROG/P'],
      methods: [
        { testClass: 'LTC', name: 'OK', alerts: [] },
        { testClass: 'LTC', name: 'FAILS', alerts: ['failedAssertion'] },
      ],
    });
  });

  it('throws for a result that is not XML', () => {
    assertThrows(() => readMethodVerdicts('<x><y></x>'), /not XML/);
  });
});

describe('readRunResult judges every scope and the document itself', () => {
  const RUN = (inner: string) =>
    `<aunit:runResult xmlns:aunit="http://www.sap.com/adt/aunit" xmlns:adtcore="http://www.sap.com/adt/core">${inner}</aunit:runResult>`;

  it('keeps a run-level alert beside an empty method list', () => {
    const run = readRunResult(
      RUN(
        '<alerts><alert kind="exception" severity="critical"><title>no run</title></alert></alerts>',
      ),
    );
    assertEqual(run.methods, []);
    assertEqual(run.failures, [
      { kind: 'exception', severity: 'critical', scope: 'run' },
    ]);
  });

  it('keeps a class-level alert', () => {
    const run = readRunResult(
      RUN(
        '<program><testClasses><testClass adtcore:name="LTC"><alerts><alert severity="fatal" kind="exception"/></alerts><testMethods/></testClass></testClasses></program>',
      ),
    );
    assertEqual(run.failures, [
      { kind: 'exception', severity: 'fatal', scope: 'class' },
    ]);
  });

  it('does not count a tolerable warning as a failure', () => {
    const run = readRunResult(
      RUN('<alerts><alert kind="warning" severity="tolerable"/></alerts>'),
    );
    assertEqual(run.alerts, ['warning']);
    assertEqual(run.failures, []);
  });

  it('refuses an exception document inside a 200, naming its message', () => {
    assertThrows(
      () =>
        readRunResult(
          '<exc:exception xmlns:exc="x"><type id="ExceptionResourceNoAccess"/><message lang="EN">No authorization</message></exc:exception>',
        ),
      /exception document: No authorization/,
    );
  });

  it('refuses a document of another root', () => {
    assertThrows(
      () => readRunResult('<chkl:messages xmlns:chkl="c"/>'),
      /root "messages", not "runResult"/,
    );
    assertThrows(
      () => readRunResult('<runResult/>', 'junit'),
      /not "testsuites" or "testsuite"/,
    );
  });

  it('readMethodVerdicts answers the run-level alerts too', () => {
    const { methods, alerts } = readMethodVerdicts(
      RUN('<alerts><alert kind="exception" severity="critical"/></alerts>'),
    );
    assertEqual(methods, []);
    assertEqual(alerts, [
      { kind: 'exception', severity: 'critical', scope: 'run' },
    ]);
  });
});
