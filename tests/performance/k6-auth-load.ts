import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '5s', target: 5 },   // ramp up to 5 users
    { duration: '15s', target: 5 },  // stay at 5 users
    { duration: '5s', target: 0 },   // ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const res = http.post(
    'http://localhost:3000/api/auth/login',
    JSON.stringify({ email: 'ram@gmail.com', password: 'Test@123' }),
    { headers: { 'Content-Type': 'application/json' } },
  );
  check(res, {
    'status is 200': (r) => r.status === 200,
    'has token': (r) => String(r.body).includes('token'),
  });
  sleep(2);
}