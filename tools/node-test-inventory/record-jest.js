// Records the Jest inventory of every entry point (spec §7.2) into
// `baseline/<package>.<entry>.json`, with no SAP system configured: every
// live suite registers its titles and skips.
//
//   node tools/node-test-inventory/record-jest.js
//
// Each entry point runs Jest exactly as its npm script does today, plus
// `--json --outputFile`. MCP_ENV_PATH points at a file that does not exist,
// so no `.env` is read, and no test configuration overlay may be present.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { fromJestReport } = require('./inventory');

const ROOT = path.resolve(__dirname, '..', '..');
const JEST = path.join(ROOT, 'node_modules', '.bin', 'jest');

const LIVE_ADMIN = [
  '--testPathIgnorePatterns',
  'node_modules',
  '--testPathPatterns',
];

/** [package directory, entry, Jest arguments] — today's npm scripts. */
const ENTRIES = [
  ['adt-clients', 'unit', ['src/__tests__/unit']],
  ['adt-clients', 'test', ['--runInBand']],
  ...['setup', 'teardown', 'check'].map((n) => [
    'adt-clients',
    `shared-${n}`,
    [...LIVE_ADMIN, `admin/shared-deps/${n}`],
  ]),
  ['adt-clients-legacy', 'unit', ['-c', 'jest.unit.config.js']],
  ['adt-clients-legacy', 'live', ['-c', 'jest.live.config.js', '--runInBand']],
  ...['setup', 'status', 'teardown', 'uninstall'].map((n) => [
    'adt-clients-legacy',
    `legacy-${n}`,
    [
      '-c',
      'jest.live.config.js',
      '--runInBand',
      ...LIVE_ADMIN,
      `admin/legacy-env/${n}`,
    ],
  ]),
  ['adt-strategies', 'unit', ['-c', 'jest.config.js']],
];

for (const pkg of ['adt-clients', 'adt-clients-legacy']) {
  const overlay = path.join(
    ROOT,
    'packages',
    pkg,
    'src',
    '__tests__',
    'helpers',
  );
  for (const name of fs.existsSync(overlay) ? fs.readdirSync(overlay) : []) {
    if (name.startsWith('test-config.overlay') || name === 'test-config.yaml') {
      console.error(
        `record-jest: ${pkg} has ${name}; record with no system configured`,
      );
      process.exit(2);
    }
  }
}

const out = path.join(__dirname, 'baseline');
fs.mkdirSync(out, { recursive: true });
let failed = 0;
for (const [pkg, entry, args] of ENTRIES) {
  const cwd = path.join(ROOT, 'packages', pkg);
  const report = path.join(os.tmpdir(), `jest-${pkg}-${entry}.json`);
  const run = spawnSync(JEST, [...args, '--json', '--outputFile', report], {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      MCP_ENV_PATH: path.join(os.tmpdir(), 'no-such-env-file'),
      SKIP_SAP_PREFLIGHT: '1',
    },
  });
  if (!fs.existsSync(report)) {
    console.error(
      `record-jest: ${pkg} ${entry}: no report\n${run.stderr.slice(-2000)}`,
    );
    failed += 1;
    continue;
  }
  const inventory = fromJestReport(
    JSON.parse(fs.readFileSync(report, 'utf8')),
    cwd,
  );
  fs.writeFileSync(
    path.join(out, `${pkg}.${entry}.json`),
    `${JSON.stringify(inventory, null, 2)}\n`,
  );
  const tests = Object.values(inventory).reduce((n, t) => n + t.length, 0);
  console.log(
    `${pkg} ${entry}: ${Object.keys(inventory).length} files, ${tests} tests, exit ${run.status}`,
  );
}
process.exit(failed ? 1 : 0);
