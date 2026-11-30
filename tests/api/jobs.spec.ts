import { test, expect } from '../fixtures/auth';
import { createJob, uid } from '../fixtures/test-data';

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

test('TC_API_11 jobs filtered by category are all Quality Assurance', async ({ request }) => {
  const res = await request.get('/api/jobs', { params: { category: 'Quality Assurance' } });
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(body.jobs.length).toBeGreaterThan(0);
  for (const job of body.jobs) expect(job.category).toBe('Quality Assurance');
});

test('TC_API_12 job list returns only open jobs with pagination info', async ({ request }) => {
  const body = await (await request.get('/api/jobs', { params: { limit: 5 } })).json();
  expect(body.page).toBe(1);
  expect(body.limit).toBe(5);
  expect(body.jobs.length).toBeLessThanOrEqual(5);
  for (const job of body.jobs) expect(job.status).toBe('open');
});

test('TC_API_13 get a job by id; unknown id returns 404', async ({ request }) => {
  const res = await request.get('/api/jobs/1');
  expect(res.status()).toBe(200);
  expect(await res.json()).toMatchObject({ id: 1, title: 'QA Automation Engineer', employer_name: 'Sita Poudel' });
  expect((await request.get('/api/jobs/999999')).status()).toBe(404);
});

test('TC_API_14 employer creates a job owned by them', async ({ request, newEmployer }) => {
  const res = await request.post('/api/jobs', {
    headers: auth(newEmployer.token),
    data: {
      title: `test_arpana_job_${uid()}`, company: 'Test Co', location: 'Pokhara', job_type: 'full-time',
      category: 'test_arpana_category', description: 'API test', requirements: 'None',
    },
  });
  expect(res.status()).toBe(201);
  const { job } = await res.json();
  expect(job.employer_id).toBe(newEmployer.id);
  expect(job.status).toBe('open');
});

test('TC_API_15 creating a job without a title returns 400', async ({ request, newEmployer }) => {
  const res = await request.post('/api/jobs', {
    headers: auth(newEmployer.token),
    data: { company: 'X', location: 'Y', job_type: 'full-time', category: 'Z', description: 'D', requirements: 'R' },
  });
  expect(res.status()).toBe(400);
});

test('TC_API_16 owner updates a job', async ({ request, newEmployer }) => {
  const job = await createJob(request, newEmployer.token);
  const res = await request.put(`/api/jobs/${job.id}`, {
    headers: auth(newEmployer.token),
    data: { title: `${job.title}_edited`, salary_max: 75000 },
  });
  expect(res.status()).toBe(200);
  expect((await res.json()).job).toMatchObject({ title: `${job.title}_edited`, salary_max: 75000 });
});

test('TC_API_17 owner deletes a job; it is then 404', async ({ request, newEmployer }) => {
  const job = await createJob(request, newEmployer.token);
  const res = await request.delete(`/api/jobs/${job.id}`, { headers: auth(newEmployer.token) });
  expect(res.status()).toBe(200);
  expect((await request.get(`/api/jobs/${job.id}`)).status()).toBe(404);
});

test('TC_API_18 a non-numeric job id returns 400 or 404, not 500', async ({ request }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-06: invalid input returns 500 Internal server error' });
  const res = await request.get('/api/jobs/abc');
  expect([400, 404]).toContain(res.status());
});

test('TC_API_19 an invalid job_type returns 400, not 500', async ({ request, newEmployer }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-06: invalid input returns 500 Internal server error' });
  const res = await request.post('/api/jobs', {
    headers: auth(newEmployer.token),
    data: {
      title: `test_arpana_job_${uid()}`, company: 'X', location: 'Pokhara', job_type: 'freelance',
      category: 'test_arpana_category', description: 'D', requirements: 'R',
    },
  });
  expect(res.status()).toBe(400);
});