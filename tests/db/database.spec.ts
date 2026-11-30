import { test, expect } from '../fixtures/auth';
import { createUser, createJob, applyToJob } from '../fixtures/test-data';
import { query, queryError, closeDb } from '../fixtures/db';

test.afterAll(async () => {
  await closeDb();
});

test('TC_DB_01 a registered user is saved with the right fields and is active', async ({ newEmployer }) => {
  const rows = await query('SELECT * FROM users WHERE email = $1', [newEmployer.email]);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ id: newEmployer.id, full_name: newEmployer.fullName, role: 'employer', is_active: true });
});

test('TC_DB_02 passwords are stored as bcrypt hashes, not plain text', async ({ newJobseeker }) => {
  const [user] = await query('SELECT password FROM users WHERE email = $1', [newJobseeker.email]);
  expect(user.password).not.toBe(newJobseeker.password);
  expect(user.password).toMatch(/^\$2[aby]\$10\$/);
});

test('TC_DB_03 the database rejects a duplicate email (unique constraint)', async () => {
  const code = await queryError(
    "INSERT INTO users (full_name, email, password, role) VALUES ('dup', 'ram@gmail.com', 'x', 'jobseeker')",
  );
  expect(code).toBe('23505'); // unique_violation
});

test('TC_DB_04 the database rejects an invalid role and job type (check constraints)', async () => {
  const badRole = await queryError(
    "INSERT INTO users (full_name, email, password, role) VALUES ('x', 'test_arpana_check@example.com', 'x', 'superadmin')",
  );
  const badType = await queryError(
    "INSERT INTO jobs (title, company, location, job_type, category, description, requirements, employer_id) VALUES ('x','x','x','gig','x','x','x', 2)",
  );
  expect(badRole).toBe('23514'); // check_violation
  expect(badType).toBe('23514');
});

test('TC_DB_05 an application made via the API is stored as pending', async ({ request, newEmployer, newJobseeker }) => {
  const job = await createJob(request, newEmployer.token);
  const app = await applyToJob(request, newJobseeker.token, job.id);
  const [row] = await query('SELECT * FROM applications WHERE id = $1', [app.id]);
  expect(row).toMatchObject({ job_id: job.id, applicant_id: newJobseeker.id, status: 'pending' });
});

test('TC_DB_06 deleting a job also deletes its applications (cascade)', async ({ request, newEmployer }) => {
  const job = await createJob(request, newEmployer.token);
  for (let i = 0; i < 2; i++) {
    const seeker = await createUser(request, 'jobseeker');
    await applyToJob(request, seeker.token, job.id);
  }
  expect((await query('SELECT id FROM applications WHERE job_id = $1', [job.id])).length).toBe(2);

  const res = await request.delete(`/api/jobs/${job.id}`, { headers: { Authorization: `Bearer ${newEmployer.token}` } });
  expect(res.status()).toBe(200);
  expect(await query('SELECT id FROM jobs WHERE id = $1', [job.id])).toHaveLength(0);
  expect(await query('SELECT id FROM applications WHERE job_id = $1', [job.id])).toHaveLength(0);
});

test('TC_DB_07 an employer sees exactly the applications the database holds for their jobs', async ({ request, newEmployer }) => {
  const job = await createJob(request, newEmployer.token);
  for (let i = 0; i < 2; i++) {
    const seeker = await createUser(request, 'jobseeker');
    await applyToJob(request, seeker.token, job.id);
  }
  const res = await request.get('/api/applications', { headers: { Authorization: `Bearer ${newEmployer.token}` } });
  const apiIds = (await res.json()).applications.map((a: { id: number }) => a.id).sort();
  const dbIds = (await query(
    'SELECT a.id FROM applications a JOIN jobs j ON a.job_id = j.id WHERE j.employer_id = $1',
    [newEmployer.id],
  )).map((r) => r.id).sort();
  expect(apiIds).toEqual(dbIds);
});
test('TC_DB_08 only one account exists per email, ignoring upper/lower case', async ({ request, newJobseeker }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-07: email uniqueness is case-sensitive' });
  await request.post('/api/auth/register', {
    data: { full_name: 'test_arpana copy', email: newJobseeker.email.toUpperCase(), password: 'Test@123', role: 'jobseeker' },
  });
  const rows = await query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [newJobseeker.email]);
  expect(rows).toHaveLength(1);
});

test('TC_DB_09 a user who signs up through the website is saved correctly in the database', async ({ registerPage }) => {
  const email = `test_arpana_uidb_${Date.now()}@example.com`;
  await registerPage.open();
  await registerPage.register({ fullName: 'test_arpana UI to DB', email, password: 'Test@123', role: 'employer', company: 'test_arpana_co' });
  await registerPage.expectToast('Account created!');

  const rows = await query('SELECT full_name, role, company, is_active, password FROM users WHERE email = $1', [email]);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ full_name: 'test_arpana UI to DB', role: 'employer', company: 'test_arpana_co', is_active: true });
  expect(rows[0].password).toMatch(/^\$2[aby]\$10\$/);
});