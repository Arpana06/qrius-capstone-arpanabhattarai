import { APIRequestContext, expect } from '@playwright/test';

const PREFIX = process.env.TEST_DATA_PREFIX || 'test_arpana_';
export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
export interface TestUser {
  id: number;
  fullName: string;
  email: string;
  password: string;
  role: string;
  company?: string;
  token: string;
  /** what the app stores in localStorage */
  sessionUser: Record<string, unknown>;
}

export async function createUser(request: APIRequestContext, role: 'jobseeker' | 'employer'): Promise<TestUser> {
  const id = uid();
  const data = {
    full_name: `${PREFIX}${role}_${id}`,
    email: `${PREFIX}${role}_${id}@example.com`,
    password: 'Test@123',
    role,
    ...(role === 'employer' ? { company: `${PREFIX}company_${id}` } : {}),
  };
  const reg = await request.post('/api/auth/register', { data });
  expect(reg.status(), await reg.text()).toBe(201);

  const login = await request.post('/api/auth/login', { data: { email: data.email, password: data.password } });
  const body = await login.json();
  return {
    id: body.user.id, fullName: data.full_name, email: data.email, password: data.password,
    role, company: data.company, token: body.token, sessionUser: body.user,
  };
}

export async function createJob(request: APIRequestContext, token: string, overrides: Record<string, unknown> = {}) {
  const id = uid();
  const res = await request.post('/api/jobs', {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      title: `${PREFIX}job_${id}`,
      company: `${PREFIX}company_${id}`,
      location: 'Pokhara',
      job_type: 'full-time',
      category: `${PREFIX}category`,
      salary_min: 40000,
      salary_max: 60000,
      description: 'Automated test job',
      requirements: 'Playwright',
      status: 'open',
      ...overrides,
    },
  });
  expect(res.status(), await res.text()).toBe(201);
  return (await res.json()).job;
}

export async function applyToJob(request: APIRequestContext, token: string, jobId: number) {
  const res = await request.post('/api/applications', {
    headers: { Authorization: `Bearer ${token}` },
    data: { job_id: jobId, cover_letter: 'Automated application' },
  });
  expect(res.status(), await res.text()).toBe(201);
  return (await res.json()).application;
}
export async function loginUser(request: APIRequestContext, email: string, password: string) {
  const res = await request.post('/api/auth/login', { data: { email, password } });
  expect(res.status()).toBe(200);
  const body = await res.json();
  return { sessionUser: body.user, token: body.token };
}