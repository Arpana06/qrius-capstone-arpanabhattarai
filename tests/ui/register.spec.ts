import { test, expect } from '../fixtures/auth';
import { uid } from '../fixtures/test-data';

test('TC_UI_07 new jobseeker can sign up and is logged in', async ({ registerPage, dashboardPage }) => {
  const name = `test_arpana_ui_${uid()}`;
  await registerPage.open();
  await registerPage.register({ fullName: name, email: `${name}@example.com`, password: 'Test@123', role: 'jobseeker' });
  await registerPage.expectToast('Account created!');
  await expect(dashboardPage.heading).toHaveText(`Dashboard - ${name}`);
});

test('TC_UI_08 signing up with an existing email shows an error', async ({ registerPage }) => {
  await registerPage.open();
  await registerPage.register({ fullName: 'Duplicate', email: 'ram@gmail.com', password: 'Test@123', role: 'jobseeker' });
  await registerPage.expectToast('Email already registered');
  await expect(registerPage.heading).toBeVisible();
});