import { test, expect } from '@playwright/test';
test('login with valid credentials returns 200 and a token', async ({ request }) => {
  const response = await request.post('/api/auth/login', {
    data: {
      email: 'ram@gmail.com',
      password: 'Test@123',
    },
  });

  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(body.token).toBeDefined();
});

test('login with invalid credentials returns 401', async ({ request }) => {
  const response = await request.post('/api/auth/login', {
    data: {
      email: 'ram@gmail.com',
      password: 'WrongPassword',
    },
  });

  expect(response.status()).toBe(401);

  const body = await response.json();
  expect(body.token).toBeUndefined();
});