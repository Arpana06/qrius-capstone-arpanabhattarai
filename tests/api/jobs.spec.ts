
import { test, expect } from '../fixtures/auth';

test('should return jobs belonging to the Quality Assurance category', async ({ request, jobseekerToken }) => {

  const response = await request.get('/api/jobs', {
    params: {
      category: 'Quality Assurance'
    },
    headers: {
      Authorization: `Bearer ${jobseekerToken}`,
    },
  });

  expect(response.status()).toBe(200);

  const body = await response.json();

  expect(body.jobs.length).toBeGreaterThan(0);

  for (const item of body.jobs) {
    expect(item.category).toBe('Quality Assurance');
  }

});
