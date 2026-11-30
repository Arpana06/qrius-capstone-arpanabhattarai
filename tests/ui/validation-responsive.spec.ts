import { test, expect } from '../fixtures/auth';
import { createJob, loginUser } from '../fixtures/test-data';
test('TC_UI_18 login form checks empty and badly formatted email before sending', async ({ loginPage }) => {
  await loginPage.open();
  await loginPage.submit();
  expect((await loginPage.emailValidity()).valueMissing).toBe(true);

  await loginPage.enterEmail('not-an-email');
  await loginPage.enterPassword('whatever');
  await loginPage.submit();
  expect((await loginPage.emailValidity()).typeMismatch).toBe(true);
  await expect(loginPage.heading).toBeVisible();
});

test.describe('mobile 375 x 667', () => {
  test.use({ viewport: { width: 375, height: 667 } });

    test('TC_UI_19 on mobile, search bar and job cards stack vertically without sideways scrolling', async ({ homePage }) => {
    await homePage.open();
    await homePage.filterByCategory('Quality Assurance'); // only seed jobs, no long test-job names
    await expect(homePage.searchBar).toHaveCSS('flex-direction', 'column');
    await expect(homePage.jobCards.first()).toHaveCSS('flex-direction', 'column');
    expect(await homePage.hasHorizontalScroll()).toBe(false);
  });

   test('TC_UI_20 on mobile, the logged-in menu fits the screen', async ({ request, loginAs, homePage }) => {
    test.info().annotations.push({ type: 'bug', description: 'BUG-18: navbar overflows sideways on mobile when logged in' });
    const ram = await loginUser(request, 'ram@gmail.com', 'Test@123'); // normal-length name
    await loginAs(ram);
    await homePage.filterByCategory('Quality Assurance');              // only seed jobs
    expect(await homePage.hasHorizontalScroll()).toBe(false);
    await expect(homePage.navLogoutButton).toBeInViewport();
  });
    test('TC_UI_21 on mobile, a job with a very long word in its title does not break the layout', async ({ request, newEmployer, homePage }) => {
    test.info().annotations.push({ type: 'bug', description: 'BUG-19: long unbroken text in job titles overflows the screen on mobile' });
    const longWord = `test_arpana_${'X'.repeat(60)}`;
    await createJob(request, newEmployer.token, { title: longWord });
    await homePage.open();
    await homePage.search(longWord);
    expect(await homePage.hasHorizontalScroll()).toBe(false);
  });
});