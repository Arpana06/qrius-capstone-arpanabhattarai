import { test, expect } from '../fixtures/auth';
import { createUser, createJob, applyToJob, loginUser, uid } from '../fixtures/test-data';
import { APIRequestContext } from '@playwright/test';

async function employerWithApplicant(request: APIRequestContext) {
  const employer = await createUser(request, 'employer');
  const seeker = await createUser(request, 'jobseeker');
  const job = await createJob(request, employer.token);
  await applyToJob(request, seeker.token, job.id);
  return { employer, seeker, job };
}

test('TC_UI_13 employer posts a new job', async ({ request, loginAs, dashboardPage }) => {
  const { employer } = await employerWithApplicant(request);
  const title = `test_arpana_job_${uid()}`;
  await loginAs(employer);
  await dashboardPage.open();
  await dashboardPage.postJobButton.click();
  await dashboardPage.jobForm.fill({
    title, location: 'Pokhara', jobType: 'contract', category: 'test_arpana_category',
    salaryMin: 50000, salaryMax: 80000, description: 'UI test job', requirements: 'Playwright', status: 'open',
  });
  await dashboardPage.jobForm.postButton.click();
  await dashboardPage.expectToast('Job posted');
  await expect(dashboardPage.postingRow(title)).toBeVisible();
});

test('TC_UI_14 employer still sees a closed job in My Job Postings', async ({ request, loginAs, dashboardPage }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-03: closed/draft jobs hidden from employer dashboard' });
  const { employer } = await employerWithApplicant(request);
  const closedJob = await createJob(request, employer.token, { status: 'closed' });
  await loginAs(employer);
  await dashboardPage.open();
  await expect(dashboardPage.postingRow(closedJob.title)).toBeVisible();
});

test('TC_UI_15 new jobseeker sees "No applications yet"', async ({ newJobseeker, loginAs, dashboardPage }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-04: dashboard fails for users with 0 applications' });
  await loginAs(newJobseeker);
  await dashboardPage.open();
  await expect(dashboardPage.noApplicationsMessage).toBeVisible();
});

test('TC_UI_16 admin deactivates a user', async ({ request, newJobseeker, loginAs, dashboardPage }) => {
  const admin = await loginUser(request, 'admin@daihireme.com', 'Test@123');
  await loginAs(admin);
  await dashboardPage.open();
  await expect(dashboardPage.userStatus(newJobseeker.email)).toHaveText('Active');
  await dashboardPage.toggleUser(newJobseeker.email);
  await dashboardPage.expectToast('User deactivated');
  await expect(dashboardPage.userStatus(newJobseeker.email)).toHaveText('Inactive');
});