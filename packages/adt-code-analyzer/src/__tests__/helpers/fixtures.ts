/** The package's fixtures and adt-clients' recorded answers, read as files. */
import * as fs from 'node:fs';
import * as path from 'node:path';

const FIXTURES = path.resolve(
  __dirname,
  '..',
  '..',
  '..',
  'src',
  '__tests__',
  'fixtures',
);
const CORPUS = path.resolve(
  __dirname,
  '..',
  '..',
  '..',
  '..',
  'adt-clients',
  'corpus',
  'adt',
  'answers',
);

/** A fixture of this package. */
export function fixture(name: string): string {
  return fs.readFileSync(path.join(FIXTURES, name), 'utf8');
}

/** The body of a recorded answer of adt-clients' corpus. */
export function recorded(caseName: string, step = '01'): string {
  const prefix = `${caseName}--${step}-`;
  const file = fs
    .readdirSync(CORPUS)
    .find((name) => name.startsWith(prefix) && name.includes('.body.'));
  if (file === undefined) throw new Error(`no recorded answer ${caseName}`);
  return fs.readFileSync(path.join(CORPUS, file), 'utf8');
}
