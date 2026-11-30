import { test, expect } from '../fixtures/auth';
import { createJob, applyToJob } from '../fixtures/test-data';

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

test('TC_API_20 jobseeker applies to an open job (201, pending)', async ({ request, newEmployer, newJobseeker }) => {
  const job = await createJob(request, newEmployer.token);
  const res = await request.post('/api/applications', {
    headers: auth(newJobseeker.token),
    data: { job_id: job.id, cover_letter: 'Hello' },
  });
  expect(res.status()).toBe(201);
  expect((await res.json()).application).toMatchObject({ job_id: job.id, applicant_id: newJobseeker.id, status: 'pending' });
});

test('TC_API_21 applying twice gives 409; a closed job gives 404', async ({ request, newEmployer, newJobseeker }) => {
  const job = await createJob(request, newEmployer.token);
  await applyToJob(request, newJobseeker.token, job.id);
  const again = await request.post('/api/applications', { headers: auth(newJobseeker.token), data: { job_id: job.id } });
  expect(again.status()).toBe(409);
  const closed = await request.post('/api/applications', { headers: auth(newJobseeker.token), data: { job_id: 9 } });
  expect(closed.status()).toBe(404);
});

test('TC_API_22 job owner changes application status; invalid status is 400', async ({ request, newEmployer, newJobseeker }) => {
  const job = await createJob(request, newEmployer.token);
  const app = await applyToJob(request, newJobseeker.token, job.id);
  const ok = await request.put(`/api/applications/${app.id}`, { headers: auth(newEmployer.token), data: { status: 'shortlisted' } });
  expect(ok.status()).toBe(200);
  expect((await ok.json()).application.status).toBe('shortlisted');
  const bad = await request.put(`/api/applications/${app.id}`, { headers: auth(newEmployer.token), data: { status: 'accepted' } });
  expect(bad.status()).toBe(400);
});

test('TC_API_23 application list returns a numeric total', async ({ request, jobseekerToken }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-04: applications total is null / 500 when empty' });
  const body = await (await request.get('/api/applications', { headers: auth(jobseekerToken) })).json();
  expect(typeof body.total).toBe('number');
  expect(body.total).toBe(body.applications.length);
});

test('TC_API_24 a new jobseeker with no applications gets 200 and an empty list', async ({ request, newJobseeker }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-04: applications total is null / 500 when empty' });
  const res = await request.get('/api/applications', { headers: auth(newJobseeker.token) });
  expect(res.status()).toBe(200);
  expect((await res.json()).applications).toEqual([]);
});