# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: accessibility\accessibility.spec.ts >> TC_A11Y_07 headings in the job popup do not skip levels
- Location: tests\accessibility\accessibility.spec.ts:62:1

# Error details

```
Error: headings: 2 > 4 > 4

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 1
Received:    2
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - navigation [ref=e2]:
    - link "Dai Hire Me" [ref=e3] [cursor=pointer]:
      - /url: "#"
      - text: Dai Hire
      - generic [ref=e4]: Me
    - generic [ref=e5]:
      - link "Jobs" [ref=e6] [cursor=pointer]:
        - /url: "#"
      - link "Login" [ref=e7] [cursor=pointer]:
        - /url: "#"
      - link "Sign Up" [ref=e8] [cursor=pointer]:
        - /url: "#"
  - main [ref=e9]:
    - generic [ref=e10]:
      - heading "Find Your Next Kaam" [level=1] [ref=e11]
      - paragraph [ref=e12]: Nepal's freshest job board. Discover opportunities at top companies across the valley and beyond.
      - generic [ref=e13]:
        - textbox "Search jobs, companies, skills..." [ref=e14]: QA Automation Engineer
        - button "Search" [ref=e15] [cursor=pointer]
    - generic [ref=e16]:
      - generic [ref=e17]:
        - generic [ref=e18]: "38"
        - generic [ref=e19]: Open Jobs
      - generic [ref=e20]:
        - generic [ref=e21]: "34"
        - generic [ref=e22]: Companies
      - generic [ref=e23]:
        - generic [ref=e24]: "19"
        - generic [ref=e25]: Applications
      - generic [ref=e26]:
        - generic [ref=e27]: "31"
        - generic [ref=e28]: Job Seekers
    - generic [ref=e29]:
      - search [ref=e30]:
        - generic [ref=e31]:
          - generic [ref=e32]: Filter by Location
          - combobox "Filter by location" [ref=e33]:
            - option "All Locations" [selected]
            - option "Kathmandu"
            - option "Lalitpur"
            - option "Remote"
        - generic [ref=e34]:
          - text: Type
          - combobox "Type" [ref=e35]:
            - option "All Types" [selected]
            - option "Full-time"
            - option "Part-time"
            - option "Contract"
            - option "Internship"
            - option "Remote"
        - generic [ref=e36]:
          - text: Category
          - combobox "Category" [ref=e37]:
            - option "All Categories" [selected]
            - option "Quality Assurance"
            - option "Development"
            - option "DevOps"
            - option "Data"
            - option "Marketing"
            - option "Business"
        - generic [ref=e38]:
          - text: Sort
          - combobox "Sort" [ref=e39]:
            - option "Newest" [selected]
            - option "Oldest"
            - 'option "Salary: High to Low"'
            - 'option "Salary: Low to High"'
      - button "View QA Automation Engineer at F1Soft International" [active] [ref=e41] [cursor=pointer]:
        - generic [ref=e42]:
          - heading "QA Automation Engineer" [level=3] [ref=e43]
          - generic [ref=e44]: F1Soft International
          - generic [ref=e45]:
            - generic [ref=e46]: Kathmandu
            - generic [ref=e47]: full-time
            - generic [ref=e48]: Quality Assurance
            - generic [ref=e49]: "Deadline: 12/31/2026"
        - generic [ref=e50]:
          - text: NPR 60,000 - 90,000
          - generic [ref=e51]: per month
  - dialog [ref=e52]:
    - generic [ref=e53]:
      - button "Close" [ref=e54] [cursor=pointer]: ×
      - generic [ref=e55]:
        - heading "QA Automation Engineer" [level=2] [ref=e57]
        - generic [ref=e58]: F1Soft International | Kathmandu
        - generic [ref=e59]:
          - generic [ref=e60]: full-time
          - generic [ref=e61]: Quality Assurance
          - generic [ref=e62]: open
        - paragraph [ref=e63]: NPR 60,000 - 90,000 / month
        - generic [ref=e64]:
          - heading "Description" [level=4] [ref=e65]
          - paragraph [ref=e66]: We are looking for a QA Automation Engineer to join our fintech team. You will be responsible for writing automated tests for eSewa and other payment products using Playwright and TypeScript.
        - generic [ref=e67]:
          - heading "Requirements" [level=4] [ref=e68]
          - paragraph [ref=e69]: Experience with Playwright or Selenium. Knowledge of JavaScript/TypeScript. Understanding of REST APIs. Familiarity with CI/CD pipelines. Bachelor's degree in IT or related field.
        - paragraph [ref=e70]: "Deadline: 12/31/2026"
        - paragraph [ref=e71]:
          - link "Login as a job seeker" [ref=e72] [cursor=pointer]:
            - /url: "#"
          - text: to apply
  - contentinfo [ref=e74]:
    - paragraph [ref=e75]: Dai Hire Me | Qrius QA Automation Capstone Project | Built with ❤ in Nepal
    - paragraph [ref=e76]: For educational purposes only. All company names are used for context.
```

# Test source

```ts
  1  | import AxeBuilder from '@axe-core/playwright';
  2  | import { test, expect } from '../fixtures/auth';
  3  | import { LoginPage } from '../pages/LoginPage';
  4  | 
  5  | const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
  6  | function summary(violations: { id: string; nodes: unknown[] }[]) {
  7  |   return violations.map((v) => `${v.id} (${v.nodes.length})`).join(', ');
  8  | }
  9  | 
  10 | test('TC_A11Y_01 home page has no WCAG 2.1 AA violations', async ({ homePage, page }, testInfo) => {
  11 |   test.info().annotations.push({ type: 'bug', description: 'BUG-15: WCAG 2.1 AA violations (contrast, labels, alt text)' });
  12 |   await homePage.open();
  13 |   const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  14 |   await testInfo.attach('axe-home.json', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' });
  15 |   expect(results.violations, summary(results.violations)).toEqual([]);
  16 | });
  17 | 
  18 | test('TC_A11Y_02 login form fields and button are properly labelled', async ({ loginPage, page }, testInfo) => {
  19 |   await loginPage.open();
  20 |   const results = await new AxeBuilder({ page })
  21 | .include(LoginPage.FORM)
  22 |     .withRules(['label', 'button-name'])
  23 |     .analyze();
  24 |   await testInfo.attach('axe-login-form.json', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' });
  25 |   expect(results.violations, summary(results.violations)).toEqual([]);
  26 | });
  27 | 
  28 | 
  29 | 
  30 | test('TC_A11Y_03 search box has a proper label (not only a placeholder)', async ({ homePage }) => {
  31 |   test.info().annotations.push({ type: 'bug', description: 'BUG-15: WCAG 2.1 AA violations (contrast, labels, alt text)' });
  32 |   await homePage.open();
  33 |   await expect(homePage.searchInput).toHaveAttribute('aria-label', /.+/);
  34 | });
  35 | 
  36 | test('TC_A11Y_04 a job card opens with the Enter key (keyboard users)', async ({ homePage, jobModal, page }) => {
  37 |   test.info().annotations.push({ type: 'bug', description: 'BUG-16: job cards cannot be opened with the keyboard' });
  38 |   await homePage.open();
  39 |   await homePage.jobCards.first().focus();
  40 |   await page.keyboard.press('Enter');
  41 |   await expect(jobModal.root).toBeVisible();
  42 | });
  43 | test('TC_A11Y_05 text and buttons meet the WCAG AA colour-contrast ratio', async ({ homePage, page }, testInfo) => {
  44 |   test.info().annotations.push({ type: 'bug', description: 'BUG-15: WCAG 2.1 AA violations (contrast, labels, alt text)' });
  45 |   await homePage.open();
  46 |   const results = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
  47 |   await testInfo.attach('axe-contrast.json', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' });
  48 |   expect(results.violations, summary(results.violations)).toEqual([]);
  49 | });
  50 | 
  51 | test('TC_A11Y_06 ARIA roles: navigation, main area and job popup dialog', async ({ homePage, jobModal }) => {
  52 |   await homePage.open();
  53 |   await expect(homePage.navBar).toHaveAttribute('role', 'navigation');
  54 |   await expect(homePage.mainArea).toHaveAttribute('role', 'main');
  55 |   await homePage.search('QA Automation Engineer');
  56 |   await homePage.openJob('QA Automation Engineer');
  57 |   await expect(jobModal.root).toHaveAttribute('role', 'dialog');
  58 |   await expect(jobModal.root).toHaveAttribute('aria-modal', 'true');
  59 |   await expect(jobModal.closeButton).toHaveAttribute('aria-label', 'Close');
  60 | });
  61 | 
  62 | test('TC_A11Y_07 headings in the job popup do not skip levels', async ({ homePage, jobModal }) => {
  63 |   test.info().annotations.push({ type: 'bug', description: 'BUG-17: heading order skips from h2 to h4 in job popup' });
  64 |   await homePage.open();
  65 |   await homePage.search('QA Automation Engineer');
  66 |   await homePage.openJob('QA Automation Engineer');
  67 |   const levels = await jobModal.headingLevels();
  68 |   for (let i = 1; i < levels.length; i++) {
> 69 |     expect(levels[i] - levels[i - 1], `headings: ${levels.join(' > ')}`).toBeLessThanOrEqual(1);
     |                                                                          ^ Error: headings: 2 > 4 > 4
  70 |   }
  71 | });
```