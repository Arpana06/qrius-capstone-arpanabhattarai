# Performance Baseline – Dai Hire Me
**Tools:** k6 (load, spike, multi-scenario), Playwright (response-time checks)  
**Environment:** Local Windows machine, app at http://localhost:3000, PostgreSQL with seed data  
**Tested by:** Arpana Bhattarai

## 1. k6 single-endpoint tests

| Test | Endpoint | Load profile | Duration | Requests | Target | Result | Error rate | Verdict |
|---|---|---|---|---|---|---|---|---|
| Jobs load | GET /api/jobs?page=1&limit=10 | Ramp to 10 users, hold 20s | 30s | 255 | p95 < 500 ms, errors < 1% | **p95 = 5.76 ms** | **0.00%** | ✓ Pass |
| Jobs spike | GET /api/jobs | 5 → 50 users suddenly, hold 10s | 25s | 795 | p99 < 2000 ms, errors < 5% | **p99 = 11.41 ms** | **0.00%** | ✓ Pass |
| Login load | POST /api/auth/login | Ramp to 5 users, hold 15s | 25s | 50 | p95 < 1000 ms, errors < 1% | **p95 = 151.12 ms** | **0.00%** | ✓ Pass |

### Detailed timings

| Test | Avg | Median | p90 | p95 | p99 | Max |
|---|---|---|---|---|---|---|
| Jobs load (10 users) | 4.74 ms | 4.11 ms | 4.79 ms | 5.76 ms | – | 107 ms |
| Jobs spike (50 users) | 4.83 ms | 4.11 ms | 5.45 ms | 5.88 ms | 11.41 ms | 120 ms |
| Login load (5 users) | 134.71 ms | 130.56 ms | 140.87 ms | 151.12 ms | – | 216 ms |

## 2. k6 multi-scenario test (4 user types at the same time, 30s)

| Scenario | Users / rate | Endpoint | Target | p95 result | Verdict |
|---|---|---|---|---|---|
| browse_jobs | 10 users | GET /api/jobs | < 500 ms | **9.15 ms** | ✓ Pass |
| login_users | 2 logins per second | POST /api/auth/login | < 1000 ms | **141.16 ms** | ✓ Pass |
| employer_dashboard | 1 → 5 users | GET /api/applications | < 1000 ms | **9.35 ms** | ✓ Pass |
| homepage_stats | 20 users | GET /api/stats | < 300 ms | **17.17 ms** | ✓ Pass |
| **All requests** | 1,021 requests | | errors < 1% | **0.00%** | ✓ Pass |

## 3. Playwright response-time checks (in the HTML report)

| Test ID | Endpoint | Requests | Target | Result | Verdict |
|---|---|---|---|---|---|
| TC_PERF_01 | GET /api/jobs | 30 sequential | p95 < 500 ms | p95 = ___ ms | ___ |
| TC_PERF_02 | POST /api/auth/login | 10 sequential | p95 < 1000 ms | p95 = ___ ms | ___ |
| TC_PERF_03 | GET /api/stats | 30 sequential | p95 < 300 ms | p95 = ___ ms | ___ |

## 4. Conclusion
- All k6 thresholds passed with **0% errors**, including a sudden spike to 50 users.
- Login is the slowest endpoint (~130–150 ms) because passwords are checked with bcrypt; this is expected and well under the 1 s target.
- The highest single responses (~110–270 ms) are first-request warm-up.

## 5. Limitations
- Tests ran on one local machine with small seed data; production with more data and network latency will be slower.
- The stress-test sample in the Performance Testing Guide has a reversed check (`'failed': r.status !== 200`), so it was not reused.
- In the PowerShell result files, `Γ£ô` means ✓ and `Γûê` means █ (character encoding only).

## 6. Raw output
- `tests/performance/results/jobs-load.txt`
- `tests/performance/results/spike.txt`
- `tests/performance/results/auth-load.txt`
- `tests/performance/results/multi-scenario.txt`