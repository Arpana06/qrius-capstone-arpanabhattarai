import { test, expect } from '../fixtures/auth';

test.beforeEach(async ({ homePage }) => {
  await homePage.open();
});

test('TC_UI_04 search with the Search button shows matching jobs', async ({ homePage }) => {
  await homePage.search('Senior SDET');
  expect(await homePage.getTitles()).toEqual(['Senior SDET']);
});

test('TC_UI_05 pressing Enter in the search box runs the search', async ({ homePage }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-01: Enter key in search box does nothing' });
  await homePage.searchWithEnter('Senior SDET');
  await expect(homePage.jobTitles).toHaveText(['Senior SDET']);
});

test('TC_UI_06 job type filter shows only internships', async ({ homePage }) => {
  await homePage.filterByType('internship');
  const tags = await homePage.getCardTags();
  expect(tags.length).toBeGreaterThan(0);
  for (const cardTags of tags) expect(cardTags).toContain('internship');
});

test('TC_UI_07 sort by salary high to low orders the cards', async ({ homePage }) => {
  await homePage.sortBy('salary_high');
  const salaries = (await homePage.getMaxSalaries()).filter((s) => s !== null) as number[];
  expect(salaries).toEqual([...salaries].sort((a, b) => b - a));
});

test('TC_UI_08 pagination: Prev disabled on page 1, Next goes to page 2', async ({ homePage }) => {
  await expect(homePage.activePage).toHaveText('1');
  await expect(homePage.prevButton).toBeDisabled();
  await homePage.goToNextPage();
  await expect(homePage.activePage).toHaveText('2');
  await expect(homePage.prevButton).toBeEnabled();
  await expect(homePage.jobCards.first()).toBeVisible();
});

test('TC_UI_09 changing a filter on page 2 goes back to page 1', async ({ homePage }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-02: filter keeps page number, shows "No jobs found"' });
  await homePage.goToPage(2);
  await homePage.filterByCategory('DevOps');
  expect(await homePage.getTitles()).toContain('DevOps Intern');
});

test('TC_UI_10 job details open in a modal; guest is asked to log in', async ({ homePage, jobModal }) => {
  await homePage.search('QA Automation Engineer');
  await homePage.openJob('QA Automation Engineer');
  await expect(jobModal.title).toHaveText('QA Automation Engineer');
  await expect(jobModal.company).toContainText('F1Soft International');
  await expect(jobModal.loginToApplyLink).toBeVisible();
  await jobModal.close();
  await expect(jobModal.root).toBeHidden();
});