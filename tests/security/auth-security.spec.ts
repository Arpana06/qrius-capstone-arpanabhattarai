import { test, expect } from '../fixtures/auth';
import { uid } from '../fixtures/test-data';
import { makeToken, tamperRole } from '../fixtures/jwt';

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

test('TC_SEC_01 protected endpoints refuse requests without a token (401)', async ({ request }) => {
  expect((await request.get('/api/auth/me')).status()).toBe(401);
  expect((await request.get('/api/applications')).status()).toBe(401);
  expect((await request.get('/api/users')).status()).toBe(401);
  expect((await request.post('/api/jobs', { data: {} })).status()).toBe(401);
});

test('TC_SEC_02 fake and tampered tokens are rejected (403)', async ({ request, jobseekerToken }) => {
  expect((await request.get('/api/users', { headers: auth('not.a.token') })).status()).toBe(403);
  const tampered = tamperRole(jobseekerToken, 'admin');
  expect((await request.get('/api/users', { headers: auth(tampered) })).status()).toBe(403);
});

test('TC_SEC_03 a token forged with the default secret from server.js must not give admin access', async ({ request }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-08: hard-coded JWT secret lets anyone forge admin tokens' });
  const forged = makeToken({ id: 1, email: 'attacker@evil.com', role: 'admin' }, 'dai-hire-me-capstone-secret-2026');
  const res = await request.get('/api/users', { headers: auth(forged) });
  expect(res.status()).not.toBe(200);
});

test('TC_SEC_04 registration rejects weak passwords', async ({ request }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-10: weak passwords like 123456 are accepted' });
  const accepted: string[] = [];
  for (const password of ['123456', 'password', 'aaaaaa']) {
    const res = await request.post('/api/auth/register', {
      data: { full_name: 'Weak', email: `test_arpana_weak_${uid()}@example.com`, password, role: 'jobseeker' },
    });
    if (res.status() === 201) accepted.push(password);
  }
  expect(accepted).toEqual([]);
});

test('TC_SEC_05 a deactivated user\'s old token stops working', async ({ request, adminToken, newJobseeker }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-11: deactivated accounts keep working with their token' });
  const off = await request.put(`/api/users/${newJobseeker.id}/status`, { headers: auth(adminToken), data: { is_active: false } });
  expect(off.status()).toBe(200);
  const me = await request.get('/api/auth/me', { headers: auth(newJobseeker.token) });
  expect(me.status()).toBe(403);
});

test('TC_SEC_06 login does not reveal that an account is deactivated without the right password', async ({ request, adminToken, newJobseeker }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-12: login reveals deactivated accounts before checking password' });
  await request.put(`/api/users/${newJobseeker.id}/status`, { headers: auth(adminToken), data: { is_active: false } });
  const res = await request.post('/api/auth/login', { data: { email: newJobseeker.email, password: 'Wrong-Password-1' } });
  expect(res.status()).toBe(401);
});
test('TC_SEC_13 an expired token is rejected', async ({ request }) => {
  const expired = makeToken({ id: 6, email: 'ram@gmail.com', role: 'jobseeker' }, 'dai-hire-me-capstone-secret-2026', -3600);
  const res = await request.get('/api/auth/me', { headers: auth(expired) });
  expect(res.status()).toBe(403);
  expect((await res.json()).error).toBe('Invalid or expired token');
});