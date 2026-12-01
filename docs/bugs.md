# Bug Log – Dai Hire Me

| Bug ID | Severity | Area | Title | Steps to reproduce | Expected | Actual | Found by |
|---|---|---|---|---|---|---|---|
| BUG-01 | Low | UI | Enter key in search box does nothing | Home → type "Senior SDET" → press Enter | List filters to Senior SDET | Nothing happens; only the Search button works | TC_UI_05 |
| BUG-02 | Medium | UI | Changing a filter keeps the page number | Home → page 2 → Category = DevOps | Page 1 with "DevOps Intern" | "No jobs found" | TC_UI_09 |
| BUG-03 | Medium | UI | Employer dashboard hides closed/draft jobs | Employer creates a closed job → Dashboard | Job listed with Edit/Delete | Only open jobs shown; can't reopen | TC_UI_14 |
| BUG-04 | High | API/UI | Applications list broken for users with 0 applications | New user → GET /api/applications / open Dashboard | 200, empty list, total 0 | 500 error; "Could not load applications"; total is null for others | TC_UI_15, TC_API_19 |
| BUG-05 | Low | API | Invalid email format accepted at registration | POST /api/auth/register with email "not-an-email" | 400 | 201, account created | TC_API_08 |
| BUG-06 | Medium | API | Invalid input returns 500 instead of 400/404 | GET /api/jobs/abc | 400 or 404 | 500 Internal server error | TC_API_15 |
| BUG-07 | Medium | DB | Email uniqueness is case-sensitive | Register test@x.com, then TEST@X.COM | 409 duplicate | Two separate accounts in users table | TC_DB_08 |
| BUG-08 | Critical | Security | Hard-coded JWT secret – admin tokens can be forged | Sign {role:"admin"} with the secret in server.js → GET /api/users | 401/403 | 200 – full user list | TC_SEC_03 |
| BUG-09 | High | Security | Employer can post jobs as another employer | POST /api/jobs with employer_id: 2 | Job owned by caller | Job saved under employer 2 | TC_SEC_09 |
| BUG-10 | Medium | Security | Weak passwords accepted | Register with 123456 / password / aaaaaa | 400 – too weak | 201 – accepted | TC_SEC_04 |
| BUG-11 | High | Security | Deactivated user's token still works | Admin deactivates user → user calls /api/auth/me | 403 | 200 – still has access | TC_SEC_05 |
| BUG-12 | Medium | Security | Login reveals that an account is deactivated | Deactivate user → login with WRONG password | 401 generic error | 403 "Account is deactivated" | TC_SEC_06 |
| BUG-13 | Medium | Security | Draft jobs visible to anyone | GET /api/jobs?status=draft (no login) | No drafts | Draft jobs listed | TC_SEC_11 |
| BUG-14 | High | Security | Stored XSS in job title | Create job titled <img src=x onerror=...> → open home page | Shown as text | Code runs in visitor's browser | TC_SEC_12 |
| BUG-15 | Medium | A11y | WCAG 2.1 AA violations | axe scan of home page | 0 violations | Contrast, missing labels | TC_A11Y_01, TC_A11Y_03, TC_A11Y_05 |
| BUG-16 | Medium | A11y | Job cards can't be opened with the keyboard | Tab to a job card → press Enter | Details open | Nothing happens | TC_A11Y_04 |
| BUG-17 | Low | A11y | Headings skip from h2 to h4 in job popup | Open any job → inspect headings | h2 → h3 | h2 → h4 | TC_A11Y_07 |
| BUG-18 | Low | UI | Logged-in navbar wider than mobile screen | 375px width → log in as Ram | Menu fits | Page scrolls sideways | TC_UI_20 |
| BUG-19 | Low | UI | Long unbroken job title breaks mobile layout | Job with a 60-character word → 375px home | Title wraps | Page scrolls sideways | TC_UI_21 |
| BUG-20 | Medium | API/UI | Pagination shows duplicate jobs and skips others | Sort "oldest" → page 1 and page 2 (seed data + 15 jobs) | Every job appears exactly once | Job 4 on both pages; job 6 never shown (seed jobs share one created_at; ORDER BY has no tiebreaker) | TC_API_22 |

**Totals:** Critical 1 · High 4 · Medium 10 · Low 5 = **20 bugs**