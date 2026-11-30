import { Page, Locator } from '@playwright/test';

export class JobModal {
  readonly page: Page;
  readonly root: Locator;
  readonly title: Locator;
  readonly company: Locator;
  readonly image: Locator;
  readonly coverLetter: Locator;
  readonly applyButton: Locator;
  readonly loginToApplyLink: Locator;
  readonly closeButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.root = page.locator('#jobModal');
    const content = page.locator('#modalContent');
    this.title = content.locator('h2');
    this.company = content.locator('.company');
    this.image = content.locator('img');
    this.coverLetter = content.getByLabel('Cover Letter (optional)');
    this.applyButton = content.getByRole('button', { name: 'Apply Now' });
    this.loginToApplyLink = content.getByRole('link', { name: 'Login as a job seeker' });
    this.closeButton = page.locator('#jobModal .modal-close');
  }

  async apply(coverLetter?: string) {
    if (coverLetter) await this.coverLetter.fill(coverLetter);
    await this.applyButton.click();
  }

  async close() {
    await this.closeButton.click();
  }
  static readonly SELECTOR = '#jobModal';

  async headingLevels(): Promise<number[]> {
    return this.page.locator('#modalContent').locator('h1, h2, h3, h4, h5, h6')
      .evaluateAll((els) => els.map((e) => Number(e.tagName.substring(1))));
  }
}