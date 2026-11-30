import { test, expect } from '../fixtures/auth';
import { uid } from '../fixtures/test-data';

const newEmail = () => `test_arpana_api_${uid()}@example.com`;

test('TC_API_01 health check reports server and database healthy', async ({ request }) => {
  const res = await request.get('/api/health');
  expect(res.status()).toBe(200);
  expect(await res.json()).toMatchObject({ status: 'healthy', database: 'connected' });
});

test('TC_API_02 login with valid credentials returns 200 and a token', async ({ request }) => {
  const res = await request.post('/api/auth/login', { data: { email: 'ram@gmail.com', password: 'Test@123' } });
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(body.token).toBeDefined();
  expect(body.user).toMatchObject({ id: 6, role: 'jobseeker', full_name: 'Ram Maharjan' });
});

test('TC_API_03 login with invalid credentials returns 401', async ({ request }) => {
  const res = await request.post('/api/auth/login', { data: { email: 'ram@gmail.com', password: 'WrongPassword' } });
  expect(res.status()).toBe(401);
  const body = await res.json();
  expect(body.token).toBeUndefined();
  expect(body.error).toBe('Invalid email or password');
});

test('TC_API_04 login with missing fields returns 400', async ({ request }) => {
  expect((await request.post('/api/auth/login', { data: { email: 'ram@gmail.com' } })).status()).toBe(400);
  expect((await request.post('/api/auth/login', { data: {} })).status()).toBe(400);
});

test('TC_API_05 register creates a user and never returns the password', async ({ request }) => {
  const email = newEmail();
  const res = await request.post('/api/auth/register', {
    data: { full_name: 'test_arpana API user', email, password: 'Test@123', role: 'jobseeker' },
  });
  expect(res.status()).toBe(201);
  const body = await res.json();
  expect(body.user).toMatchObject({ email, role: 'jobseeker' });
  expect(body.user.password).toBeUndefined();
  expect(body.token).toBeDefined();
});

test('TC_API_06 register with missing fields returns 400', async ({ request }) => {
  const res = await request.post('/api/auth/register', { data: { email: newEmail(), password: 'Test@123' } });
  expect(res.status()).toBe(400);
});

test('TC_API_07 register with an existing email returns 409', async ({ request }) => {
  const res = await request.post('/api/auth/register', {
    data: { full_name: 'Dup', email: 'ram@gmail.com', password: 'Test@123', role: 'jobseeker' },
  });
  expect(res.status()).toBe(409);
  expect((await res.json()).error).toBe('Email already registered');
});

test('TC_API_08 nobody can self-register as admin', async ({ request }) => {
  const res = await request.post('/api/auth/register', {
    data: { full_name: 'Hacker', email: newEmail(), password: 'Test@123', role: 'admin' },
  });
  expect(res.status()).toBe(400);
});

test('TC_API_09 /auth/me returns my profile with a token, 401 without', async ({ request, jobseekerToken }) => {
  const me = await request.get('/api/auth/me', { headers: { Authorization: `Bearer ${jobseekerToken}` } });
  expect(me.status()).toBe(200);
  const body = await me.json();
  expect(body.email).toBe('ram@gmail.com');
  expect(body.password).toBeUndefined();
  expect((await request.get('/api/auth/me')).status()).toBe(401);
});

test('TC_API_10 register rejects an invalid email format', async ({ request }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-05: no server-side email format validation' });
  const res = await request.post('/api/auth/register', {
    data: { full_name: 'Bad email', email: `not-an-email-${uid()}`, password: 'Test@123', role: 'jobseeker' },
  });
  expect(res.status()).toBe(400);
});