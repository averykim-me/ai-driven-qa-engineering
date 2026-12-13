import fs from 'fs';
import path from 'path';

/** One row of a TC CSV in output/testcases (the existing web TC template). */
export type TestCaseRow = {
  no: number;
  depth1: string;
  depth2: string;
  depth3: string;
  precondition: string;
  steps: string;
  expected: string;
  comment: string;
};

const TC_DIR = path.resolve(__dirname, '..', '..', '..', '..', 'output', 'testcases');

/** Minimal RFC 4180 parser: quoted fields, escaped quotes, line breaks inside quotes. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/** Reads the TC rows below the `TC-No` header row. */
export function loadTestCases(file: string): TestCaseRow[] {
  const rows = parseCsv(fs.readFileSync(path.join(TC_DIR, file), 'utf-8').replace(/^﻿/, ''));
  const header = rows.findIndex(r => r[0] === 'TC-No');
  if (header < 0) throw new Error(`No "TC-No" header row in ${file}`);
  return rows
    .slice(header + 1)
    .filter(r => /^\d+$/.test(r[0] ?? ''))
    .map(r => ({ no: Number(r[0]), depth1: r[1], depth2: r[2], depth3: r[3], precondition: r[4], steps: r[5], expected: r[6], comment: r[9] ?? '' }));
}
