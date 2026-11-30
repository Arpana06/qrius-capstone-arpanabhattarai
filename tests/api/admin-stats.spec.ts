import { test, expect } from '../fixtures/auth';

test('TC_API_25 admin lists users by role; a jobseeker gets 403', async ({ request, adminToken, jobseekerToken }) => {
  const res = await request.get('/api/users', {
    headers: { Authorization: `Bearer ${adminToken}` },
    params: { role: 'employer' },
  });
  expect(res.status()).toBe(200);
  const body = await res.json();
  for (const u of body.users) {
    expect(u.role).toBe('employer');
    expect(u.password).toBeUndefined();
  }
  const denied = await request.get('/api/users', { headers: { Authorization: `Bearer ${jobseekerToken}` } });
  expect(denied.status()).toBe(403);
});

test('TC_API_26 stats returns four whole-number counters', async ({ request }) => {
  const res = await request.get('/api/stats');
  expect(res.status()).toBe(200);
  const stats = await res.json();
  for (const key of ['open_jobs', 'companies', 'total_applications', 'registered_jobseekers']) {
    expect(Number.isInteger(stats[key])).toBe(true);
  }
});