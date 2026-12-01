import http from 'k6/http';
import { check, sleep } from 'k6';

const API = 'http://localhost:3000/api';
const JSON_HEADERS = { headers: { 'Content-Type': 'application/json' } };

export const options = {
  scenarios: {
    browse_jobs: { executor: 'constant-vus', vus: 10, duration: '30s', exec: 'browseJobs' },
    login_users: {
      executor: 'constant-arrival-rate', rate: 2, timeUnit: '1s', duration: '30s',
      preAllocatedVUs: 5, exec: 'loginUser',
    },
    employer_dashboard: {
      executor: 'ramping-vus', startVUs: 1, exec: 'dashboard',
      stages: [{ duration: '15s', target: 5 }, { duration: '15s', target: 5 }],
    },
    homepage_stats: { executor: 'constant-vus', vus: 20, duration: '30s', exec: 'homeStats' },
  },
  thresholds: {
    'http_req_duration{scenario:browse_jobs}': ['p(95)<500'],
    'http_req_duration{scenario:login_users}': ['p(95)<1000'],
    'http_req_duration{scenario:employer_dashboard}': ['p(95)<1000'],
    'http_req_duration{scenario:homepage_stats}': ['p(95)<300'],
    http_req_failed: ['rate<0.01'],
  },
};

export function setup() {
  const res = http.post(`${API}/auth/login`, JSON.stringify({ email: 'sita@techcorp.com', password: 'Test@123' }), JSON_HEADERS);
  return { token: res.json('token') as string };
}

export function browseJobs() {
  const res = http.get(`${API}/jobs?page=1&limit=10`);
  check(res, { 'jobs 200': (r) => r.status === 200 });
  sleep(1);
}

export function loginUser() {
  const res = http.post(`${API}/auth/login`, JSON.stringify({ email: 'ram@gmail.com', password: 'Test@123' }), JSON_HEADERS);
  check(res, { 'login 200': (r) => r.status === 200 });
}

export function dashboard(data: { token: string }) {
  const res = http.get(`${API}/applications`, { headers: { Authorization: `Bearer ${data.token}` } });
  check(res, { 'applications 200': (r) => r.status === 200 });
  sleep(2);
}

export function homeStats() {
  const res = http.get(`${API}/stats`);
  check(res, { 'stats 200': (r) => r.status === 200 });
  sleep(1);
}