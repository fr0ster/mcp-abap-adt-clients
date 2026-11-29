import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';
import { assertEqual, assertThrows } from '../../helpers/assertions';
import {
  configurationDefect,
  gateAll,
  gateOn,
  MISSING_TEST_CONFIG,
  missingCaseMessage,
  type Registrar,
  gate as registrationGate,
  gateStandardObject as registrationGateStandardObject,
  skipReasonOf,
} from '../../helpers/caseGate';
import { each } from '../../helpers/eachTitle';
import { isolatedRegistry } from '../../helpers/isolatedRegistry';
import { callsOf, implement } from '../../helpers/mockFn';

const gate: typeof registrationGate = (handler, name, loader) =>
  registrationGate(handler, name, loader, {
    loadEnv: () => {},
    sapConfigured: () => true,
    templateInUse: () => false,
  });

const gateStandardObject = (
  type: string,
  parsed: unknown,
  standardObject: (type: string, cloud: boolean) => unknown,
) =>
  registrationGateStandardObject(type, () => parsed, {
    loadEnv: () => {},
    sapConfigured: () => true,
    templateInUse: () => false,
    standardObject,
  });

function config(system = 'onprem', enabled = true, availableIn = ['onprem']) {
  return {
    environment: { system },
    enhancement: {
      test_cases: [{ name: 'enhoxhh', enabled, available_in: availableIn }],
    },
  };
}

/** node:test's own `it` and `it.skip`, as the gates' Registrar type holds them. */
const IT = it as unknown as Registrar;
const SKIP = it.skip as unknown as Registrar;

/** A skip a gate answered, with a reason that says why (`reason`, when given). */
function assertSkips(
  registrar: Registrar,
  reason?: RegExp,
  of: (r: Registrar) => string | undefined = skipReasonOf,
): void {
  const said = of(registrar);
  assert.notEqual(said, undefined, 'not a skip with a reason');
  if (reason) assert.match(said ?? '', reason);
}

describe('case registration gate', () => {
  it('registers an enabled, available case normally', () => {
    assert.equal(
      gate('enhancement', 'enhoxhh', () => config()),
      it,
    );
  });

  it('skips a disabled case', () => {
    assertSkips(
      gate('enhancement', 'enhoxhh', () => config('onprem', false)),
      /is not enabled in the test configuration/,
    );
  });

  it('skips a case unavailable on the configured system', () => {
    assertSkips(gate('enhancement', 'enhoxhh', () => config('cloud')));
  });

  it('uses cloud from config for cloud-only cases', () => {
    assert.equal(
      gate('enhancement', 'enhoxhh', () => config('cloud', true, ['cloud'])),
      it,
    );
  });

  each(it, [undefined, {}, { environment: {} }, config('invalid')])(
    'registers normally when config or system is missing or invalid: %p',
    (parsed) => {
      assert.equal(
        gate('enhancement', 'enhoxhh', () => parsed),
        configurationDefect,
      );
    },
  );

  it('registers normally when loading config fails', () => {
    assert.equal(
      gate('enhancement', 'enhoxhh', () => {
        throw new Error('Unreadable config');
      }),
      configurationDefect,
    );
  });

  it('registers a missing case in an otherwise configured system normally', () => {
    assert.equal(
      gate('enhancement', 'missing', () => config()),
      configurationDefect,
    );
  });

  it('registers normally when the handler section is absent', () => {
    assert.equal(
      gate('missing', 'enhoxhh', () => config()),
      configurationDefect,
    );
  });

  it('skips a case with enabled omitted', () => {
    const parsed = config();
    const { enabled: _enabled, ...testCase } = parsed.enhancement.test_cases[0];
    assertSkips(
      gate('enhancement', 'enhoxhh', () => ({
        ...parsed,
        enhancement: { test_cases: [testCase] },
      })),
    );
  });

  it('skips a case with a non-boolean enabled value', () => {
    const parsed = config();
    assertSkips(
      gate('enhancement', 'enhoxhh', () => ({
        ...parsed,
        enhancement: {
          test_cases: [
            { ...parsed.enhancement.test_cases[0], enabled: 'true' },
          ],
        },
      })),
    );
  });

  it('allows cases with available_in omitted', () => {
    const parsed = config('cloud');
    const { available_in: _availableIn, ...testCase } =
      parsed.enhancement.test_cases[0];
    assert.equal(
      gate('enhancement', 'enhoxhh', () => ({
        ...parsed,
        enhancement: { test_cases: [testCase] },
      })),
      it,
    );
  });

  each(it, ['onprem', null, {}, true])(
    'allows cases with non-array available_in: %p',
    (availableIn) => {
      const parsed = config('cloud');
      assert.equal(
        gate('enhancement', 'enhoxhh', () => ({
          ...parsed,
          enhancement: {
            test_cases: [
              {
                ...parsed.enhancement.test_cases[0],
                available_in: availableIn,
              },
            ],
          },
        })),
        it,
      );
    },
  );

  it('allows cases with no availability restriction', () => {
    assert.equal(
      gate('enhancement', 'enhoxhh', () => config('cloud', true, [])),
      it,
    );
  });
});

describe('SAP configuration at registration', () => {
  const originalUrl = process.env.SAP_URL;
  afterEach(() => {
    if (originalUrl === undefined) delete process.env.SAP_URL;
    else process.env.SAP_URL = originalUrl;
  });

  each(it, [
    [undefined, SKIP],
    ['   ', SKIP],
    ['sap.example.com', it],
    ['https://x', it],
  ])('registers SAP_URL %p correctly', (url, expected) => {
    if (url === undefined) delete process.env.SAP_URL;
    else process.env.SAP_URL = url;
    const registered = registrationGate(
      'enhancement',
      'enhoxhh',
      () => config(),
      {
        loadEnv: () => {},
        templateInUse: () => false,
      },
    );
    if (expected === SKIP) assertSkips(registered, /no SAP system configured/);
    else assert.equal(registered, expected);
  });

  it('registers an RFC address without SAP_URL: an RFC destination has no URL', () => {
    delete process.env.SAP_URL;
    const original = process.env.SAP_ASHOST;
    process.env.SAP_ASHOST = 'host';
    try {
      assert.equal(
        registrationGate('enhancement', 'enhoxhh', () => config(), {
          loadEnv: () => {},
          templateInUse: () => false,
        }),
        it,
      );
    } finally {
      if (original === undefined) delete process.env.SAP_ASHOST;
      else process.env.SAP_ASHOST = original;
    }
  });

  it('skips without SAP before reading even broken configuration', () => {
    delete process.env.SAP_URL;
    assertSkips(
      registrationGate(
        'enhancement',
        'enhoxhh',
        () => {
          throw new Error('Configuration must not be read without SAP');
        },
        { loadEnv: () => {} },
      ),
      /no SAP system configured/,
    );
  });

  it('loads the environment before deciding whether SAP is configured', () => {
    delete process.env.SAP_URL;
    assert.equal(
      registrationGate('enhancement', 'enhoxhh', () => config(), {
        loadEnv: () => {
          process.env.SAP_URL = 'https://sap.invalid';
        },
        templateInUse: () => false,
      }),
      it,
    );
  });

  it('registers a template case as a failure even when disabled', () => {
    assert.equal(
      registrationGate(
        'enhancement',
        'enhoxhh',
        () => config('onprem', false),
        {
          loadEnv: () => {},
          sapConfigured: () => true,
          templateInUse: () => true,
        },
      ),
      configurationDefect,
    );
  });
});

describe('real environment loader and config provenance', () => {
  let originalEnv: NodeJS.ProcessEnv;
  let directory: string;

  beforeEach(() => {
    originalEnv = { ...process.env };
    directory = mkdtempSync(join(tmpdir(), 'case-gate-'));
    delete process.env.SAP_URL;
    process.env.MCP_ENV_PATH = join(directory, '.env');
  });

  afterEach(() => {
    process.env = originalEnv;
    rmSync(directory, { recursive: true, force: true });
  });

  it('chooses MCP_ENV_PATH over the repository .env', () => {
    writeFileSync(
      process.env.MCP_ENV_PATH!,
      'SAP_URL=https://chosen.invalid\n',
    );
    isolatedRegistry(() => {
      const { gate } = require('../../helpers/caseGate');
      assert.equal(
        gate('enhancement', 'enhoxhh', () => config(), {
          templateInUse: () => false,
        }),
        it,
      );
      assert.equal(process.env.SAP_URL, 'https://chosen.invalid');
    });
  });

  it('does not fall back to the repository .env for a nonexistent MCP_ENV_PATH', () => {
    isolatedRegistry(() => {
      const {
        gate,
        skipReasonOf: isolatedReasonOf,
      } = require('../../helpers/caseGate');
      assertSkips(
        gate('enhancement', 'enhoxhh', () => config()),
        /no SAP system configured/,
        isolatedReasonOf,
      );
      assert.equal(process.env.SAP_URL, undefined);
    });
  });

  it('preserves an already-set SAP_URL using dotenv precedence', () => {
    writeFileSync(process.env.MCP_ENV_PATH!, 'SAP_URL=https://file.invalid\n');
    process.env.SAP_URL = 'sap.example.com';
    isolatedRegistry(() => {
      const { gate } = require('../../helpers/caseGate');
      assert.equal(
        gate('enhancement', 'enhoxhh', () => config(), {
          templateInUse: () => false,
        }),
        it,
      );
      assert.equal(process.env.SAP_URL, 'sap.example.com');
    });
  });

  it('detects template provenance when the overlay is absent', (t) => {
    writeFileSync(
      process.env.MCP_ENV_PATH!,
      'SAP_URL=https://chosen.invalid\n',
    );
    writeFileSync(
      join(directory, 'test-config.yaml.template'),
      'environment:\n  system: onprem\nenhancement:\n  test_cases:\n    - name: enhoxhh\n      enabled: false\n',
    );
    const warning = implement(t.mock.method(console, 'warn'), () => {});
    isolatedRegistry(() => {
      const helper = require('../../helpers/test-helper');
      const {
        gate,
        configurationDefect: isolatedDefect,
      } = require('../../helpers/caseGate');
      assert.equal(
        gate('enhancement', 'enhoxhh', () => helper.loadTestConfig(directory)),
        isolatedDefect,
      );
      assert.equal(helper.isTestConfigTemplate(), true);
    });
    assertEqual(callsOf(warning), [
      [
        '⚠️ test-config.overlay.yaml not found. Using test-config.yaml.template alone; its values are placeholders (e.g. default_package <DEV_PACKAGE>).',
      ],
      [
        '   Run `npm run test:init -- onprem` (or `cloud`) and fill in your SAP system details.',
      ],
    ]);
  });
});

describe('template provenance follows the overlay', () => {
  it('a defective overlay makes the loader throw, which gate() sends to the failure path', () => {
    const dir = mkdtempSync(join(tmpdir(), 'case-gate-overlay-'));
    try {
      writeFileSync(
        join(dir, 'test-config.yaml.template'),
        'environment:\n  system: onprem\n  default_package: "<DEV_PACKAGE>"\n',
      );
      writeFileSync(join(dir, 'test-config.overlay.yaml'), 'unknown.key: 1\n');
      isolatedRegistry(() => {
        const helper = require('../../helpers/test-helper');
        // A defective overlay throws; gate() sends that to the normal failure path.
        assertThrows(() => helper.loadTestConfig(dir), 'unknown key');
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('enhancement configuration failure messages', () => {
  it('reports template use with the exact setup failure text', () => {
    assert.equal(
      MISSING_TEST_CONFIG,
      'test-config.overlay.yaml missing — run `npm run test:init -- onprem` (or `cloud`) and fill it in',
    );
  });

  it('reports an absent case with the exact failure text', () => {
    assert.equal(
      missingCaseMessage('enhancement', 'enhoxhh'),
      'case enhancement/enhoxhh not in test-config.yaml',
    );
  });
});

describe('standard object registration gate', () => {
  it('registers when the system holds a standard object of the type', () => {
    assert.equal(
      gateStandardObject('class', config(), () => ({ name: 'CL_ABAP_CHAR' })),
      it,
    );
  });

  it('skips when the system holds none of the type', () => {
    assertSkips(
      gateStandardObject('class', config(), () => null),
      /does not apply to the configured system/,
    );
  });

  it('asks about the configured system, cloud included', () => {
    const asked: unknown[][] = [];
    const record = (...args: unknown[]) => {
      asked.push(args);
      return null;
    };
    gateStandardObject('table', config('cloud'), record);
    gateStandardObject('table', config(), record);
    assertEqual(asked, [
      ['table', true],
      ['table', false],
    ]);
  });

  each(it, [undefined, {}, config('invalid')])(
    'registers normally when config or system is missing or invalid: %p',
    (parsed) => {
      assert.equal(
        gateStandardObject('class', parsed, () => null),
        configurationDefect,
      );
    },
  );

  it('skips without SAP before reading even broken configuration', () => {
    assertSkips(
      registrationGateStandardObject(
        'class',
        () => {
          throw new Error('Configuration must not be read without SAP');
        },
        { loadEnv: () => {}, sapConfigured: () => false },
      ),
      /no SAP system configured/,
    );
  });
});

describe('gates combined', () => {
  it('registers only when every gate registers', () => {
    assert.equal(gateAll(IT, IT), it);
    assert.equal(gateAll(IT, SKIP), it.skip);
    assert.equal(gateAll(SKIP, IT), it.skip);
    assert.equal(gateAll(SKIP, SKIP), it.skip);
  });
});

describe('applicability gate', () => {
  const on = (applies: Parameters<typeof gateOn>[0], parsed: unknown) =>
    gateOn(applies, () => parsed, {
      loadEnv: () => {},
      sapConfigured: () => true,
      templateInUse: () => false,
    });

  it('registers where the predicate holds and skips where it does not', () => {
    assert.equal(
      on(() => true, config()),
      it,
    );
    assertSkips(
      on(() => false, config()),
      /does not apply to the configured system/,
    );
  });

  it('hands the predicate the configured system', () => {
    const seen: unknown[] = [];
    on((system) => !!seen.push(system), config('cloud'));
    assertEqual(seen, [{ isCloud: true }]);
  });

  it('registers normally when the predicate cannot decide', () => {
    assert.equal(
      on(() => {
        throw new Error('Unreadable configuration');
      }, config()),
      configurationDefect,
    );
  });

  it('skips without SAP before asking the predicate', () => {
    assertSkips(
      gateOn(
        () => {
          throw new Error('Must not be asked without SAP');
        },
        () => config(),
        { loadEnv: () => {}, sapConfigured: () => false },
      ),
      /no SAP system configured/,
    );
  });
});

describe('a configuration defect wins over every applicability predicate', () => {
  const quiet = {
    loadEnv: () => {},
    sapConfigured: () => true,
    templateInUse: () => false,
  };

  it('keeps a missing case a failing test when another gate says skip', () => {
    const absent = gate('enhancement', 'missing', () => config());
    assert.equal(absent, configurationDefect);
    const falsePredicate = gateOn(
      () => false,
      () => config(),
      quiet,
    );
    assertSkips(falsePredicate);
    assert.equal(gateAll(absent, falsePredicate), configurationDefect);
    assert.equal(gateAll(falsePredicate, absent), configurationDefect);
    assert.equal(gateAll(absent, SKIP), configurationDefect);
  });

  it('keeps a defect from a broken configuration over a skip', () => {
    const broken = gate(
      'enhancement',
      'enhoxhh',
      () => {
        throw new Error('Unreadable config');
      },
      quiet,
    );
    assert.equal(gateAll(broken, SKIP), configurationDefect);
  });

  it('still skips an existing case that the predicate rules out', () => {
    assert.equal(
      gateAll(
        gate('enhancement', 'enhoxhh', () => config(), quiet),
        SKIP,
      ),
      SKIP,
    );
  });

  // Registered while this case runs, the defect is a subtest of it: the
  // runner runs it under its name, before this case ends.
  it('runs the defect as a real test, under the name it was given', async () => {
    const seen: string[] = [];
    await configurationDefect('the case', () => {
      seen.push('the case');
    });
    assertEqual(seen, ['the case']);
  });
});

describe('the overlay a run reads', () => {
  const saved = process.env.MCP_TEST_OVERLAY;
  afterEach(() => {
    if (saved === undefined) delete process.env.MCP_TEST_OVERLAY;
    else process.env.MCP_TEST_OVERLAY = saved;
  });

  it('is not the one MCP_TEST_OVERLAY names when a caller hands in its own directory', (t) => {
    const dir = mkdtempSync(join(tmpdir(), 'case-gate-named-'));
    try {
      writeFileSync(
        join(dir, 'test-config.yaml.template'),
        'environment:\n  system: onprem\n',
      );
      process.env.MCP_TEST_OVERLAY = join(
        dir,
        'test-config.overlay.absent.yaml',
      );
      const warning = implement(t.mock.method(console, 'warn'), () => {});
      isolatedRegistry(() => {
        const helper = require('../../helpers/test-helper');
        assert.doesNotThrow(() => helper.loadTestConfig(dir));
        assert.equal(helper.isTestConfigTemplate(), true);
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
