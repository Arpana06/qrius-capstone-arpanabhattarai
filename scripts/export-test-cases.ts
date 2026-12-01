import { readFileSync, writeFileSync } from 'node:fs';

interface Annotation { type: string; description?: string }
interface Result { status: string; error?: { message?: string } }
interface TestRun { projectName: string; annotations: Annotation[]; results: Result[] }
interface Spec { title: string; file: string; tests: TestRun[] }
interface Suite { specs?: Spec[]; suites?: Suite[] }

const DIMENSIONS: Record<string, string> = { UI: 'UI', API: 'API', DB: 'DB', SEC: 'Security', A11Y: 'A11y', PERF: 'Performance' };
const report = JSON.parse(readFileSync('test-results/results.json', 'utf8')) as { suites: Suite[] };
const rows = new Map<string, { id: string; dimension: string; title: string; file: string; status: string; actual: string; bug: string; browsers: string[] }>();

function walk(suite: Suite): void {
  for (const spec of suite.specs ?? []) {
    const id = spec.title.split(' ')[0];
    const row = rows.get(id) ?? {
      id, dimension: DIMENSIONS[id.split('_')[1]] ?? '', title: spec.title.slice(id.length + 1),
      file: `tests/${spec.file.replace(/\\/g, '/')}`, status: 'Pass', actual: 'As expected', bug: '', browsers: [],
    };
    for (const t of spec.tests) {
      const last = t.results[t.results.length - 1];
      row.browsers.push(t.projectName);
      const bug = t.annotations.find((a) => a.type === 'bug')?.description?.split(':')[0];
      if (bug) row.bug = bug;
      if (last && last.status !== 'passed' && last.status !== 'skipped') {
        row.status = 'Fail';
        const msg = (last.error?.message ?? '').replace(/\u001b\[[0-9;]*m/g, '').split('\n').filter(Boolean).slice(0, 3).join(' ');
        row.actual = `[${t.projectName}] ${msg}`.slice(0, 300);
      }
    }
    rows.set(id, row);
  }
  for (const child of suite.suites ?? []) walk(child);
}
report.suites.forEach(walk);

const order = ['UI', 'API', 'DB', 'SEC', 'A11Y', 'PERF'];
const sorted = [...rows.values()].sort((a, b) => {
  const [, da, na] = a.id.split('_');
  const [, db, nb] = b.id.split('_');
  return order.indexOf(da) - order.indexOf(db) || Number(na) - Number(nb);
});
const csv = (v: string) => `"${v.replace(/"/g, '""')}"`;
const header = ['Test Case ID', 'Dimension', 'Title / Description', 'Spec File', 'Preconditions', 'Steps', 'Expected Result', 'Actual Result', 'Status', 'Bug Reference', 'Browsers'];
const lines = [header.join(',')].concat(
  sorted.map((r) => [r.id, r.dimension, r.title, r.file, '', '', '', r.actual, r.status, r.bug, [...new Set(r.browsers)].join(' ')].map(csv).join(',')),
);
writeFileSync('docs/test-cases.csv', '\uFEFF' + lines.join('\r\n'), 'utf8');
console.log(`Wrote docs/test-cases.csv with ${sorted.length} test cases`);