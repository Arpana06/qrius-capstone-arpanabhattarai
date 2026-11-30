import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export interface RegisterData {
  fullName: string;
  email: string;
  password: string;
  role: 'jobseeker' | 'employer';
  phone?: string;
  company?: string;
}

export class RegisterPage extends BasePage {
  readonly heading: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly roleSelect: Locator;
  readonly phoneInput: Locator;
  readonly companyGroup: Locator;
  readonly companyInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    const form = page.locator('.auth-container');
    this.heading = form.getByRole('heading', { name: 'Create Account' });
    this.nameInput = form.getByLabel('Full Name');
    this.emailInput = form.getByLabel('Email');
    this.passwordInput = form.getByLabel('Password');
    this.roleSelect = form.getByLabel('I am a');
    this.phoneInput = form.getByLabel('Phone');
    this.companyGroup = form.locator('#companyGroup');
    this.companyInput = form.getByLabel('Company');
    this.submitButton = form.getByRole('button', { name: 'Sign Up' });
  }

  async open() {
    await this.page.goto('/');
    await this.navSignUpLink.click();
  }

  async register(data: RegisterData) {
    await this.nameInput.fill(data.fullName);
    await this.emailInput.fill(data.email);
    await this.passwordInput.fill(data.password);
    await this.roleSelect.selectOption(data.role);
    if (data.phone) await this.phoneInput.fill(data.phone);
    if (data.company) await this.companyInput.fill(data.company);
    await this.submitButton.click();
  }
}