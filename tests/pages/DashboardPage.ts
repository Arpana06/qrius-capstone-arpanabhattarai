import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { JobForm } from './JobForm';

export class DashboardPage extends BasePage {
  readonly heading: Locator;
  readonly content: Locator;
  readonly loadError: Locator;

  readonly myApplicationsCard: Locator;
  readonly myApplicationRows: Locator;
  readonly noApplicationsMessage: Locator;
  readonly postingsCard: Locator;
  readonly postJobButton: Locator;
  readonly receivedCard: Locator;
  readonly jobForm: JobForm;
  readonly usersCard: Locator;
  readonly userRows: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.locator('h2.page-title');
    this.content = page.locator('#dashContent');
    this.loadError = this.content.getByText(/Could not load/);

    this.myApplicationsCard = this.card('My Applications');
    this.myApplicationRows = this.myApplicationsCard.locator('tbody tr');
    this.noApplicationsMessage = this.myApplicationsCard.getByText('No applications yet');

    this.postingsCard = this.card('My Job Postings');
    this.postJobButton = this.postingsCard.getByRole('button', { name: '+ Post a Job' });
    this.receivedCard = this.card('Received Applications');
    this.jobForm = new JobForm(page);

    this.usersCard = this.card('Users');
    this.userRows = this.usersCard.locator('tbody tr');
  }

  private card(title: string): Locator {
    return this.content.locator('.dash-card', {
      has: this.page.locator('h3', { hasText: title }),
    });
  }

  async open() {
    await this.navDashboardLink.click();
    await this.waitForLoaded();
  }

  async waitForLoaded() {
    await expect(this.heading).toBeVisible();
    await expect(this.content.locator('.loading')).toHaveCount(0);
  }
  myApplicationRow(jobTitle: string) {
    return this.myApplicationRows.filter({ hasText: jobTitle });
  }

  postingRow(jobTitle: string) {
    return this.postingsCard.locator('tbody tr').filter({ hasText: jobTitle });
  }
  async clickEdit(jobTitle: string) {
    await this.postingRow(jobTitle).getByRole('button', { name: 'Edit' }).click();
  }
  async deleteJob(jobTitle: string) {
    this.page.once('dialog', (d) => d.accept());
    await this.postingRow(jobTitle).getByRole('button', { name: 'Delete' }).click();
  }
  receivedRow(applicantName: string) {
    return this.receivedCard.locator('tbody tr').filter({ hasText: applicantName });
  }
  async setApplicationStatus(applicantName: string, status: string) {
    await this.receivedCard.getByLabel(`Update status for ${applicantName}`).selectOption(status);
  }
  userRow(email: string) {
    return this.userRows.filter({ hasText: email });
  }
  async toggleUser(email: string) {
    await this.userRow(email).getByRole('button').click();
  }

  async headingCount(card: Locator): Promise<string> {
    const text = await card.locator('h3').first().innerText();
    return /\(([^)]*)\)/.exec(text)?.[1] ?? '';
  }
  myApplicationStatus(jobTitle: string) {
    return this.myApplicationRow(jobTitle).locator('.status-badge');
  }
  receivedStatus(applicantName: string) {
    return this.receivedRow(applicantName).locator('.status-badge');
  }
  userStatus(email: string) {
    return this.userRow(email).locator('.status-badge');
  }
}