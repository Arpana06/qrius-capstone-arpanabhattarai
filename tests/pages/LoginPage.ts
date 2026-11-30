import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly signUpLink: Locator;

  constructor(page: Page) {
    super(page);                       // gives us nav bar + toast from BasePage
    this.heading = page.getByRole('heading', { name: 'Welcome Back' });
    this.emailInput = page.locator('#loginEmail');
    this.passwordInput = page.locator('#loginPassword');
    this.submitButton = page.locator('form button[type="submit"]');
    this.signUpLink = page.locator('.auth-toggle a');
  }

  async open() {
    await this.page.goto('/');
    await this.navLoginLink.click();
  }

  async enterEmail(email: string) { await this.emailInput.fill(email); }
  async enterPassword(password: string) { await this.passwordInput.fill(password); }
  async submit() { await this.submitButton.click(); }

  async login(email: string, password: string) {
    await this.enterEmail(email);
    await this.enterPassword(password);
    await this.submit();
  }
  static readonly FORM = '.auth-container form';

  async emailValidity() {
    return this.emailInput.evaluate((el) => {
      const v = (el as HTMLInputElement).validity;
      return { valueMissing: v.valueMissing, typeMismatch: v.typeMismatch };
    });
  }
}