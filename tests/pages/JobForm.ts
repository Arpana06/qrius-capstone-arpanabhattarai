import { Page, Locator } from '@playwright/test';

export interface JobFormData {
  title?: string; company?: string; location?: string; jobType?: string;
  category?: string; salaryMin?: number; salaryMax?: number;
  description?: string; requirements?: string; status?: 'open' | 'closed' | 'draft';
}

export class JobForm {
  readonly heading: Locator;
  readonly title: Locator;
  readonly company: Locator;
  readonly location: Locator;
  readonly jobType: Locator;
  readonly category: Locator;
  readonly salaryMin: Locator;
  readonly salaryMax: Locator;
  readonly description: Locator;
  readonly requirements: Locator;
  readonly status: Locator;
  readonly postButton: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    const c = page.locator('#modalContent');
    this.heading = c.locator('h2');
    this.title = c.getByLabel('Job Title');
    this.company = c.getByLabel('Company');
    this.location = c.getByLabel('Location');
    this.jobType = c.getByLabel('Job Type');
    this.category = c.getByLabel('Category');
    this.salaryMin = c.getByLabel('Salary Min (NPR)');
    this.salaryMax = c.getByLabel('Salary Max (NPR)');
    this.description = c.getByLabel('Description');
    this.requirements = c.getByLabel('Requirements');
    this.status = c.getByLabel('Status');
    this.postButton = c.getByRole('button', { name: 'Post Job' });
    this.saveButton = c.getByRole('button', { name: 'Save Changes' });
  }

  async fill(d: JobFormData) {
    if (d.title !== undefined) await this.title.fill(d.title);
    if (d.company !== undefined) await this.company.fill(d.company);
    if (d.location !== undefined) await this.location.fill(d.location);
    if (d.jobType !== undefined) await this.jobType.selectOption(d.jobType);
    if (d.category !== undefined) await this.category.fill(d.category);
    if (d.salaryMin !== undefined) await this.salaryMin.fill(String(d.salaryMin));
    if (d.salaryMax !== undefined) await this.salaryMax.fill(String(d.salaryMax));
    if (d.description !== undefined) await this.description.fill(d.description);
    if (d.requirements !== undefined) await this.requirements.fill(d.requirements);
    if (d.status !== undefined) await this.status.selectOption(d.status);
  }
}