import { test, expect } from '../fixtures/auth';

test('TC_UI_01 home page shows hero, 4 stats and job cards', async ({ homePage }) => {
  await homePage.open();
  await expect(homePage.heroHeading).toHaveText('Find Your Next Kaam');
  await expect(homePage.statItems).toHaveCount(4);
  await expect(homePage.jobCards).toHaveCount(5);
});

test('TC_UI_02 new jobseeker can open the dashboard via loginAs', async ({ newJobseeker, loginAs, dashboardPage }) => {
  await loginAs(newJobseeker);
  await dashboardPage.open();
  await expect(dashboardPage.heading).toHaveText(`Dashboard - ${newJobseeker.fullName}`);
});

test('TC_UI_03 company field appears only for employers', async ({ registerPage }) => {
  await registerPage.open();
  await expect(registerPage.companyGroup).toBeHidden();
  await registerPage.roleSelect.selectOption('employer');
  await expect(registerPage.companyGroup).toBeVisible();
});