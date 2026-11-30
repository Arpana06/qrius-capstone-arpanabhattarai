import { test, expect } from '../fixtures/auth';
import { APIResponse } from '@playwright/test';
async function measure(n: number, call: () => Promise<APIResponse>) {
  const times: number[] = [];
  for (let i = 0; i < n; i++) {
    const start = Date.now();
    const res = await call();
    times.push(Date.now() - start);
    expect(res.ok()).toBe(true);
  }
  times.sort((a, b) => a - b);
  const at = (p: number) => times[Math.ceil((p / 100) * n) - 1];
  return { p50: at(50), p95: at(95), max: times[n - 1] };
}

function record(name: string, t: { p50: number; p95: number; max: number }) {
  test.info().annotations.push({ type: 'baseline', description: `${name}: p50=${t.p50}ms p95=${t.p95}ms max=${t.max}ms` });
}

test.describe.configure({ mode: 'serial' }); 
test('TC_PERF_01 GET /api/jobs responds in under 500 ms (p95, 30 requests)', async ({ request }) => {
  const t = await measure(30, () => request.get('/api/jobs', { params: { page: 1, limit: 10 } }));
  record('GET /api/jobs', t);
  expect(t.p95).toBeLessThan(500);
});

test('TC_PERF_02 login responds in under 1 second (p95, 10 requests)', async ({ request }) => {
  const t = await measure(10, () => request.post('/api/auth/login', { data: { email: 'ram@gmail.com', password: 'Test@123' } }));
  record('POST /api/auth/login', t);
  expect(t.p95).toBeLessThan(1000);
});

test('TC_PERF_03 GET /api/stats responds in under 300 ms (p95, 30 requests)', async ({ request }) => {
  const t = await measure(30, () => request.get('/api/stats'));
  record('GET /api/stats', t);
  expect(t.p95).toBeLessThan(300);
});

test('TC_PERF_04 10 users searching at the same time all get answers within 1 second', async ({ request }) => {
  const start = Date.now();
  const responses = await Promise.all(
    Array.from({ length: 10 }, () => request.get('/api/jobs', { params: { search: 'QA' } })),
  );
  const total = Date.now() - start;
  test.info().annotations.push({ type: 'baseline', description: `10 parallel searches finished in ${total}ms` });
  for (const res of responses) expect(res.status()).toBe(200);
  expect(total).toBeLessThan(1000);
});