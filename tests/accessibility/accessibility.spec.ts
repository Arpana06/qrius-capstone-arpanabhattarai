import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../fixtures/auth';
import { LoginPage } from '../pages/LoginPage';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
function summary(violations: { id: string; nodes: unknown[] }[]) {
  return violations.map((v) => `${v.id} (${v.nodes.length})`).join(', ');
}

test('TC_A11Y_01 home page has no WCAG 2.1 AA violations', async ({ homePage, page }, testInfo) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-15: WCAG 2.1 AA violations (contrast, labels, alt text)' });
  await homePage.open();
  const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  await testInfo.attach('axe-home.json', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' });
  expect(results.violations, summary(results.violations)).toEqual([]);
});

test('TC_A11Y_02 login form fields and button are properly labelled', async ({ loginPage, page }, testInfo) => {
  await loginPage.open();
  const results = await new AxeBuilder({ page })
.include(LoginPage.FORM)
    .withRules(['label', 'button-name'])
    .analyze();
  await testInfo.attach('axe-login-form.json', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' });
  expect(results.violations, summary(results.violations)).toEqual([]);
});



test('TC_A11Y_03 search box has a proper label (not only a placeholder)', async ({ homePage }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-15: WCAG 2.1 AA violations (contrast, labels, alt text)' });
  await homePage.open();
  await expect(homePage.searchInput).toHaveAttribute('aria-label', /.+/);
});

test('TC_A11Y_04 a job card opens with the Enter key (keyboard users)', async ({ homePage, jobModal, page }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-16: job cards cannot be opened with the keyboard' });
  await homePage.open();
  await homePage.jobCards.first().focus();
  await page.keyboard.press('Enter');
  await expect(jobModal.root).toBeVisible();
});
test('TC_A11Y_05 text and buttons meet the WCAG AA colour-contrast ratio', async ({ homePage, page }, testInfo) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-15: WCAG 2.1 AA violations (contrast, labels, alt text)' });
  await homePage.open();
  const results = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
  await testInfo.attach('axe-contrast.json', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' });
  expect(results.violations, summary(results.violations)).toEqual([]);
});

test('TC_A11Y_06 ARIA roles: navigation, main area and job popup dialog', async ({ homePage, jobModal }) => {
  await homePage.open();
  await expect(homePage.navBar).toHaveAttribute('role', 'navigation');
  await expect(homePage.mainArea).toHaveAttribute('role', 'main');
  await homePage.search('QA Automation Engineer');
  await homePage.openJob('QA Automation Engineer');
  await expect(jobModal.root).toHaveAttribute('role', 'dialog');
  await expect(jobModal.root).toHaveAttribute('aria-modal', 'true');
  await expect(jobModal.closeButton).toHaveAttribute('aria-label', 'Close');
});

test('TC_A11Y_07 headings in the job popup do not skip levels', async ({ homePage, jobModal }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-17: heading order skips from h2 to h4 in job popup' });
  await homePage.open();
  await homePage.search('QA Automation Engineer');
  await homePage.openJob('QA Automation Engineer');
  const levels = await jobModal.headingLevels();
  for (let i = 1; i < levels.length; i++) {
    expect(levels[i] - levels[i - 1], `headings: ${levels.join(' > ')}`).toBeLessThanOrEqual(1);
  }
});