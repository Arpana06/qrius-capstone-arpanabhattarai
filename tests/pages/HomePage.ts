import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly heroHeading: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly statItems: Locator;
  readonly locationFilter: Locator;
  readonly typeFilter: Locator;
  readonly categoryFilter: Locator;
  readonly sortSelect: Locator;
  readonly jobList: Locator;
  readonly jobCards: Locator;
  readonly jobTitles: Locator;
  readonly emptyMessage: Locator;
  readonly pagination: Locator;
  readonly prevButton: Locator;
  readonly nextButton: Locator;
  readonly activePage: Locator;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.locator('section.hero h1');
    this.searchInput = page.locator('#searchInput');
    this.searchButton = page.locator('.search-bar').getByRole('button', { name: 'Search' });
    this.statItems = page.locator('#statsBar .stat-item');
    this.locationFilter = page.locator('#filterLocation');
    this.typeFilter = page.locator('#filterType');
    this.categoryFilter = page.locator('#filterCategory');
    this.sortSelect = page.locator('#filterSort');
    this.jobList = page.locator('#jobList');
    this.jobCards = this.jobList.locator('.job-card');
    this.jobTitles = this.jobCards.locator('h3');
    this.emptyMessage = this.jobList.locator('.empty h3');
    this.pagination = page.locator('#pagination');
    this.prevButton = this.pagination.getByRole('button', { name: 'Prev' });
    this.nextButton = this.pagination.getByRole('button', { name: 'Next' });
    this.activePage = this.pagination.locator('button.active');
  }
  async waitForJobs(action: () => Promise<unknown>) {
    const response = this.page.waitForResponse(
      (r) => r.url().includes('/api/jobs?') && r.request().method() === 'GET',
    );
    await action();
    await response;
    await expect(this.jobList.locator('.loading')).toHaveCount(0);
  }

  async open() {
    await this.waitForJobs(() => this.page.goto('/'));
  }

  async search(term: string) {
    await this.searchInput.fill(term);
    await this.waitForJobs(() => this.searchButton.click());
  }

  async filterByType(value: string) {
    await this.waitForJobs(() => this.typeFilter.selectOption(value));
  }

  async filterByCategory(value: string) {
    await this.waitForJobs(() => this.categoryFilter.selectOption(value));
  }

  async filterByLocation(value: string) {
    await this.waitForJobs(() => this.locationFilter.selectOption(value));
  }

  async sortBy(value: 'newest' | 'oldest' | 'salary_high' | 'salary_low') {
    await this.waitForJobs(() => this.sortSelect.selectOption(value));
  }

  async goToNextPage() {
    await this.waitForJobs(() => this.nextButton.click());
  }

  async goToPage(n: number) {
    await this.waitForJobs(() =>
      this.pagination.getByRole('button', { name: String(n), exact: true }).click());
  }

  async getTitles(): Promise<string[]> {
    return this.jobTitles.allInnerTexts();
  }

  async getCardTags(): Promise<string[][]> {
    const cards = await this.jobCards.all();
    return Promise.all(cards.map((c) => c.locator('.job-meta span').allInnerTexts()));
  }

  async getMaxSalaries(): Promise<(number | null)[]> {
    const texts = await this.jobCards.locator('.job-salary').allInnerTexts();
    return texts.map((t) => {
      const m = /-\s*([\d,]+)/.exec(t);
      return m ? Number(m[1].replace(/,/g, '')) : null;
    });
  }

  async openJob(title: string) {
    await this.jobCards.filter({ hasText: title }).first().click();
    await expect(this.page.locator('#jobModal')).toBeVisible();
 
}
  async searchWithEnter(term: string) {
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
  }
  get searchBar() { return this.page.locator('.search-bar'); }
}