import { test, expect } from '../fixtures/auth';

test('TC_UI_01 job seeker logs in and sees the dashboard', async ({ loginPage, dashboardPage }) => {
  await loginPage.open();
  await loginPage.login('ram@gmail.com', 'Test@123');
  await loginPage.expectToast('Welcome, Ram Maharjan!');
  await expect(dashboardPage.heading).toHaveText('Dashboard - Ram Maharjan');
  await expect(loginPage.navUserLabel).toHaveText('Ram Maharjan (jobseeker)');
});

test('TC_UI_02 wrong password shows an error and no dashboard', async ({ loginPage, dashboardPage }) => {
  await loginPage.open();
  await loginPage.login('ram@gmail.com', 'Wrong@123');
  await loginPage.expectToast('Invalid email or password');
  await expect(dashboardPage.heading).not.toBeVisible();
  await expect(loginPage.heading).toBeVisible();
});

test('TC_UI_03 logout shows guest menu and clears the session', async ({ newJobseeker, loginAs, homePage }) => {
  await loginAs(newJobseeker);
  await homePage.logout();
  await homePage.expectToast('Logged out');
  await expect(homePage.navLoginLink).toBeVisible();
  expect(await homePage.getStoredSession()).toBeNull();
});