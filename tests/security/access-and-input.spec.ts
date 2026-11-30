import { test, expect } from '../fixtures/auth';
import { createUser, createJob, uid } from '../fixtures/test-data';

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
const jobData = () => ({
  title: `test_arpana_job_${uid()}`, company: 'X', location: 'Pokhara', job_type: 'full-time',
  category: 'test_arpana_category', description: 'D', requirements: 'R',
});

test('TC_SEC_07 users cannot use endpoints meant for other roles (403)', async ({ request, jobseekerToken, employerToken }) => {
  expect((await request.post('/api/jobs', { headers: auth(jobseekerToken), data: jobData() })).status()).toBe(403);
  expect((await request.get('/api/users', { headers: auth(employerToken) })).status()).toBe(403);
  expect((await request.put('/api/applications/1', { headers: auth(jobseekerToken), data: { status: 'hired' } })).status()).toBe(403);
});

test('TC_SEC_08 an employer cannot edit or delete another employer\'s job', async ({ request, newEmployer }) => {
  const otherEmployer = await createUser(request, 'employer');
  const job = await createJob(request, newEmployer.token);
  expect((await request.put(`/api/jobs/${job.id}`, { headers: auth(otherEmployer.token), data: { title: 'hacked' } })).status()).toBe(403);
  expect((await request.delete(`/api/jobs/${job.id}`, { headers: auth(otherEmployer.token) })).status()).toBe(403);
});

test('TC_SEC_09 an employer cannot create a job in another employer\'s name', async ({ request, newEmployer }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-09: POST /api/jobs trusts employer_id from the request body' });
  const res = await request.post('/api/jobs', { headers: auth(newEmployer.token), data: { ...jobData(), employer_id: 2 } });
  expect(res.status()).toBe(201);
  const { job } = await res.json();
  expect(job.employer_id).toBe(newEmployer.id); // the app stores 2 (Sita) instead
});

test('TC_SEC_10 SQL injection in search is treated as plain text', async ({ request }) => {
  for (const payload of ["' OR '1'='1", "'; DROP TABLE jobs; --"]) {
    const res = await request.get('/api/jobs', { params: { search: payload } });
    expect(res.status()).toBe(200);
    expect((await res.json()).jobs).toEqual([]);
  }
  expect((await request.get('/api/jobs')).status()).toBe(200); // jobs table still exists
});

test('TC_SEC_11 draft jobs are not visible to visitors who are not logged in', async ({ request }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-13: draft jobs are publicly visible via ?status=draft' });
  const res = await request.get('/api/jobs', { params: { status: 'draft' } });
  expect((await res.json()).jobs).toHaveLength(0);
});

test('TC_SEC_12 HTML in a job title does not run as code on the home page (XSS)', async ({ request, newEmployer, homePage, page }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-14: stored XSS - job titles are rendered as HTML' });
  const marker = `test_arpana_xss_${uid()}`;
  await createJob(request, newEmployer.token, { title: `${marker} <img src=x onerror="window.xssFired=true">` });

  await homePage.open();
  await homePage.search(marker);
  await page.waitForTimeout(1000); // give the injected code a chance to run
  const fired = await page.evaluate(() => (window as unknown as { xssFired?: boolean }).xssFired === true);
  expect(fired).toBe(false);
});