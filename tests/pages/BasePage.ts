import { Page, Locator, expect } from '@playwright/test';

export class BasePage {
  readonly page: Page;
  readonly navLoginLink: Locator;
  readonly navSignUpLink: Locator;
  readonly navDashboardLink: Locator;
  readonly navLogoutButton: Locator;
  readonly navUserLabel: Locator;
  readonly toast: Locator;

  constructor(page: Page) {
    this.page = page;
    const nav = page.locator('#navLinks');
    this.navLoginLink = nav.locator('#loginBtn');
    this.navSignUpLink = nav.locator('#registerBtn');
    this.navDashboardLink = nav.getByRole('link', { name: 'Dashboard', exact: true });
    this.navLogoutButton = nav.getByRole('button', { name: 'Logout' });
    this.navUserLabel = nav.locator('.nav-user');
    this.toast = page.locator('#toast');
  }

  async openHome() {
    await this.page.goto('/');
  }

  async logout() {
    await this.navLogoutButton.click();
  }

  async expectToast(message: string) {
    await expect(this.toast).toHaveText(message);
  }
  async getStoredSession() {
    const raw = await this.page.evaluate(() => localStorage.getItem('dhm_session'));
    return raw ? JSON.parse(raw) : null;
  }
    get navBar() { return this.page.locator('nav.navbar'); }
  get mainArea() { return this.page.locator('main#app'); }

  async hasHorizontalScroll(): Promise<boolean> {
    return this.page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  }
}