# Performance Baseline – Dai Hire Me
**Tool:** k6 (load + spike), Playwright  
**Environment:** Local machine (Windows), app at http://localhost:3000, PostgreSQL with seed data  
**Tested by:** Arpana Bhattarai

## k6 results

| Test | Endpoint | Load profile | Duration | Requests | Target (threshold) | Result | Error rate | Verdict |
|---|---|---|---|---|---|---|---|---|
| Load test | GET /api/jobs?page=1&limit=10 | Ramp to 10 users, hold 20s | 30s | 255  | p95 < 500 ms, errors < 1% | **p95 = 5.76 ms** | **0.00%** | ✓ Pass |
| Spike test | GET /api/jobs | 5 → 50 users suddenly, hold 10s | 25s | 795 | p99 < 2000 ms, errors < 5% | **p99 = 11.41 ms** (p95 = 5.88 ms) | **0.00%** | ✓ Pass |

## Detailed timings

| Test | Avg | Median | p90 | p95 | p99 | Max |
|---|---|---|---|---|---|---|
| Load (10 users) | 4.74 ms | 4.11 ms | 4.79 ms | 5.76 ms | – | 107 ms |
| Spike (50 users) | 4.83 ms | 4.11 ms | 5.45 ms | 5.88 ms | 11.41 ms | 120 ms |

## Playwright response-time checks

| Test ID | Endpoint | Requests | Target | Result | Verdict |
|---|---|---|---|---|---|
| TC_PERF_01 | GET /api/jobs | 30 sequential | p95 < 500 ms | p95 = ___ ms | ✓ / ✗ |
| TC_PERF_02 | POST /api/auth/login | 10 sequential | p95 < 1000 ms | p95 = ___ ms | ✓ / ✗ |
| TC_PERF_03 | GET /api/stats | 30 sequential | p95 < 300 ms | p95 = ___ ms | ✓ / ✗ |
| TC_PERF_04 | GET /api/jobs?search=QA |