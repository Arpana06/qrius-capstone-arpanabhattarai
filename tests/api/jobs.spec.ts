import { test, expect } from '../fixtures/auth';
import { createJob, uid } from '../fixtures/test-data';

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

test('TC_API_09 jobs filtered by category are all Quality Assurance', async ({ request }) => {
  const res = await request.get('/api/jobs', { params: { category: 'Quality Assurance' } });
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(body.jobs.length).toBeGreaterThan(0);
  for (const job of body.jobs) expect(job.category).toBe('Quality Assurance');
});


test('TC_API_11 get a job by id; unknown id returns 404', async ({ request }) => {
  const res = await request.get('/api/jobs/1');
  expect(res.status()).toBe(200);
  expect(await res.json()).toMatchObject({ id: 1, title: 'QA Automation Engineer', employer_name: 'Sita Poudel' });
  expect((await request.get('/api/jobs/999999')).status()).toBe(404);
});

test('TC_API_12 employer creates a job owned by them', async ({ request, newEmployer }) => {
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



test('TC_API_13 owner updates a job', async ({ request, newEmployer }) => {
  const job = await createJob(request, newEmployer.token);
  const res = await request.put(`/api/jobs/${job.id}`, {
    headers: auth(newEmployer.token),
    data: { title: `${job.title}_edited`, salary_max: 75000 },
  });
  expect(res.status()).toBe(200);
  expect((await res.json()).job).toMatchObject({ title: `${job.title}_edited`, salary_max: 75000 });
});

test('TC_API_14 owner deletes a job; it is then 404', async ({ request, newEmployer }) => {
  const job = await createJob(request, newEmployer.token);
  const res = await request.delete(`/api/jobs/${job.id}`, { headers: auth(newEmployer.token) });
  expect(res.status()).toBe(200);
  expect((await request.get(`/api/jobs/${job.id}`)).status()).toBe(404);
});

test('TC_API_15 a non-numeric job id returns 400 or 404, not 500', async ({ request }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-06: invalid input returns 500 Internal server error' });
  const res = await request.get('/api/jobs/abc');
  expect([400, 404]).toContain(res.status());
test('TC_API_10 sorting by salary high and low orders the jobs correctly', async ({ request }) => {
  const high = (await (await request.get('/api/jobs', { params: { sort: 'salary_high', limit: 50 } })).json())
    .jobs.map((j: { salary_max: number | null }) => j.salary_max).filter((s: number | null) => s !== null);
  expect(high).toEqual([...high].sort((a: number, b: number) => b - a));

  const low = (await (await request.get('/api/jobs', { params: { sort: 'salary_low', limit: 50 } })).json())
    .jobs.map((j: { salary_min: number | null }) => j.salary_min).filter((s: number | null) => s !== null);
  expect(low).toEqual([...low].sort((a: number, b: number) => a - b));
});

test('TC_API_21 page 1 and page 2 return different jobs; a page past the end is empty', async ({ request }) => {
  const page1 = (await (await request.get('/api/jobs', { params: { page: 1, limit: 3 } })).json()).jobs;
  const page2 = (await (await request.get('/api/jobs', { params: { page: 2, limit: 3 } })).json()).jobs;
  expect(page1).toHaveLength(3);
  const ids1 = page1.map((j: { id: number }) => j.id);
  for (const job of page2) expect(ids1).not.toContain(job.id);
  const beyond = (await (await request.get('/api/jobs', { params: { page: 999, limit: 3 } })).json()).jobs;
  expect(beyond).toEqual([]);
});
});
test('TC_API_10 sorting by salary high and low orders the jobs correctly', async ({ request }) => {
  const high = (await (await request.get('/api/jobs', { params: { sort: 'salary_high', limit: 50 } })).json())
    .jobs.map((j: { salary_max: number | null }) => j.salary_max).filter((s: number | null) => s !== null);
  expect(high).toEqual([...high].sort((a: number, b: number) => b - a));

  const low = (await (await request.get('/api/jobs', { params: { sort: 'salary_low', limit: 50 } })).json())
    .jobs.map((j: { salary_min: number | null }) => j.salary_min).filter((s: number | null) => s !== null);
  expect(low).toEqual([...low].sort((a: number, b: number) => a - b));
});

test('TC_API_21 page 1 and page 2 return different jobs; a page past the end is empty', async ({ request }) => {
  const page1 = (await (await request.get('/api/jobs', { params: { page: 1, limit: 3 } })).json()).jobs;
  const page2 = (await (await request.get('/api/jobs', { params: { page: 2, limit: 3 } })).json()).jobs;
  expect(page1).toHaveLength(3);
  const ids1 = page1.map((j: { id: number }) => j.id);
  for (const job of page2) expect(ids1).not.toContain(job.id);
  const beyond = (await (await request.get('/api/jobs', { params: { page: 999, limit: 3 } })).json()).jobs;
  expect(beyond).toEqual([]);
});