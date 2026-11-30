import { test, expect } from '../fixtures/auth';
import { createUser, createJob, applyToJob } from '../fixtures/test-data';

test('TC_UI_17 jobseeker applies and sees it in My Applications', async ({ request, newJobseeker, loginAs, homePage, jobModal, dashboardPage }) => {
  const employer = await createUser(request, 'employer');
  const job = await createJob(request, employer.token);

  await loginAs(newJobseeker);
  await homePage.search(job.title);
  await homePage.openJob(job.title);
  await jobModal.apply('I know Playwright and TypeScript.');
  await homePage.expectToast('Application submitted!');

  await dashboardPage.open();
  await expect(dashboardPage.myApplicationStatus(job.title)).toHaveText('pending');
});