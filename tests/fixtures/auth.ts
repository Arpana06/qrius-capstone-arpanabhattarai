import { test as base, expect, APIRequestContext } from '@playwright/test';
import { createUser, TestUser } from './test-data';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { HomePage } from '../pages/HomePage';
import { DashboardPage } from '../pages/DashboardPage';
import { JobModal } from '../pages/JobModal';

// Your original function: logs in through the API and returns the token
async function getToken(request: APIRequestContext, email: string, password: string): Promise<string> {
  const response = await request.post('/api/auth/login', { data: { email, password } });
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.token).toBeDefined();
  return body.token;
}

type Fixtures = {
  jobseekerToken: string;
  employerToken: string;
  adminToken: string;
  newJobseeker: TestUser;
  newEmployer: TestUser;
  loginAs: (user: { sessionUser: Record<string, unknown>; token: string }) => Promise<void>;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  homePage: HomePage;
  dashboardPage: DashboardPage;
  jobModal: JobModal;
};

export const test = base.extend<Fixtures>({
  jobseekerToken: async ({ request }, use) => use(await getToken(request, 'ram@gmail.com', 'Test@123')),
  employerToken: async ({ request }, use) => use(await getToken(request, 'sita@techcorp.com', 'Test@123')),
  adminToken: async ({ request }, use) => use(await getToken(request, 'admin@daihireme.com', 'Test@123')),

  newJobseeker: async ({ request }, use) => use(await createUser(request, 'jobseeker')),
  newEmployer: async ({ request }, use) => use(await createUser(request, 'employer')),

  // Fast login for tests that are NOT about the login form
  loginAs: async ({ page }, use) => {
    await use(async (user) => {
      await page.addInitScript((session) => {
        localStorage.setItem('dhm_session', session);
      }, JSON.stringify({ user: user.sessionUser, token: user.token }));
      await page.goto('/');
    });
  },

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  homePage: async ({ page }, use) => use(new HomePage(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  jobModal: async ({ page }, use) => use(new JobModal(page)),
});

export { expect };