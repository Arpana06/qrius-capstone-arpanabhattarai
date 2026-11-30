import { test, expect } from '../fixtures/auth';

test.beforeEach(async ({ homePage }) => {
  await homePage.open();
});

test('TC_UI_09 search with the Search button shows matching jobs', async ({ homePage }) => {
  await homePage.search('Senior SDET');
  expect(await homePage.getTitles()).toEqual(['Senior SDET']);
});

test('TC_UI_10 pressing Enter in the search box runs the search', async ({ homePage }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-xx: Enter key in search box does nothing' });
  await homePage.searchWithEnter('Senior SDET');
  await expect(homePage.jobTitles).toHaveText(['Senior SDET']);
});

test('TC_UI_11 a search with no results shows "No jobs found"', async ({ homePage }) => {
  await homePage.search('zzz-no-such-job');
  await expect(homePage.emptyMessage).toHaveText('No jobs found');
});

test('TC_UI_12 job type filter shows only internships', async ({ homePage }) => {
  await homePage.filterByType('internship');
  const tags = await homePage.getCardTags();
  expect(tags.length).toBeGreaterThan(0);
  for (const cardTags of tags) expect(cardTags).toContain('internship');
});

test('TC_UI_13 sort by salary high to low orders the cards', async ({ homePage }) => {
  await homePage.sortBy('salary_high');
  const salaries = (await homePage.getMaxSalaries()).filter((s) => s !== null) as number[];
  expect(salaries).toEqual([...salaries].sort((a, b) => b - a));
});

test('TC_UI_14 Next shows page 2 with different jobs; Prev disabled on page 1', async ({ homePage }) => {
  await expect(homePage.prevButton).toBeDisabled();
  const page1 = await homePage.getTitles();
  await homePage.goToNextPage();
  await expect(homePage.activePage).toHaveText('2');
  const page2 = await homePage.getTitles();
  expect(page2.some((t) => page1.includes(t))).toBe(false);
});

test('TC_UI_15 changing a filter on page 2 goes back to page 1', async ({ homePage }) => {
  test.info().annotations.push({ type: 'bug', description: 'BUG-xx: filter keeps page number, shows "No jobs found"' });
  await homePage.goToPage(2);
  await homePage.filterByCategory('DevOps');
  expect(await homePage.getTitles()).toContain('DevOps Intern');
});

test('TC_UI_16 job details open in a modal; guest is asked to log in', async ({ homePage, jobModal }) => {
  await homePage.search('QA Automation Engineer');
  await homePage.openJob('QA Automation Engineer');
  await expect(jobModal.title).toHaveText('QA Automation Engineer');
  await expect(jobModal.company).toContainText('F1Soft International');
  await expect(jobModal.loginToApplyLink).toBeVisible();
  await jobModal.close();
  await expect(jobModal.root).toBeHidden();
});