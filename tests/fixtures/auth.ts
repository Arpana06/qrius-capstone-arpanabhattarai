import { test as base, expect, APIRequestContext } from '@playwright/test';
const JOBSEEKER_EMAIL = 'ram@gmail.com';
const JOBSEEKER_PASSWORD = 'Test@123';
async function getToken(
  request: APIRequestContext,
  email: string,
  password: string
): Promise<string> {
const response = await request.post('/api/auth/login', {
    data: {
      email,
      password,
    }
  });

expect(response.status()).toBe(200);
const body = await response.json();
expect(body.token).toBeDefined();
return body.token;
}

export const test = base.extend<{
  jobseekerToken: string;
}>({

  jobseekerToken: async ({ request }, use) => {
    const token = await getToken(
      request,
      JOBSEEKER_EMAIL,
      JOBSEEKER_PASSWORD
    );
await use(token);
  },
});
export { expect };