import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../fixtures/auth';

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
    .include('.auth-container form')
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