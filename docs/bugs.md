Test	   :    TC_UI_10	  
Bug ID     :   BUG-01
Description: Enter key in search box does nothing


Test	   :    TC_UI_15  
Bug ID     :   BUG-02
Description: Changing a filter keeps the page number – "No jobs found"


Test	   :    TC_UI_23	  
Bug ID     :   BUG-03
Description: Employer dashboard hides closed/draft jobs


Test       :   TC_UI_24, TC_UI_25, TC_API_23, TC_API_24
Bug ID     :   BUG-04
Description: Dashboard fails for users with 0 applications
             (GET /api/applications returns total: null, and 500 when the user has no applications)


Test       :   TC_API_10
Bug ID     :   BUG-05
Description: Register accepts an invalid email format (e.g. "not-an-email" returns 201)


Test       :   TC_API_18, TC_API_19
Bug ID     :   BUG-06
Description: Invalid input returns 500 Internal server error instead of 400/404
             (GET /api/jobs/abc, POST /api/jobs with job_type "freelance")



Bug	Severity	Why
BUG-01	Low	there's a workaround (click Search)
BUG-02	Medium	users wrongly think no jobs exist
BUG-03	Medium	employers can't reopen or edit closed jobs
BUG-04	High	every new user's dashboard is broken, and new employers can't post a job
BUG-05	Low	data quality
BUG-06	Medium	server errors instead of proper validation


Test       :   TC_UI_20
Bug ID     :   BUG-18
Severity   :   Low
Description:   Logged-in navigation bar is wider than a mobile screen
Steps      :   1. Set screen to 375 x 667  2. Log in as ram@gmail.com  3. Open the home page
Expected   :   Menu wraps or collapses; no sideways scrolling; Logout visible
Actual     :   Page scrolls sideways; menu items run off the right edge
Note       :   Checked with a normal user name and seed jobs only, so the cause is the navbar itself


<!-- // http_req_failed................: 0.00%  0 out of 795
 HTTP
    http_req_duration..............: avg=4.83ms min=1.75ms med=4.11ms max=120.17ms p(90)=5.45ms p(95)=5.88ms
      { expected_response:true }...: avg=4.83ms min=1.75ms med=4.11ms max=120.17ms p(90)=5.45ms p(95)=5.88ms
    http_req_failed................: 0.00%  0 out of 795
    http_reqs......................: 795    31.033516/s




HTTP(jobs load )
    http_req_duration..............: avg=4.74ms min=2.63ms med=4.11ms max=107.1ms p(90)=4.79ms p(95)=5.06ms
      { expected_response:true }...: avg=4.74ms min=2.63ms med=4.11ms max=107.1ms p(90)=4.79ms p(95)=5.06ms
    http_req_failed................: 0.00%  0 out of 189
    http_reqs......................: 189    8.965676/s
  http_req_duration
    ✓ 'p(95)<500' p(95)=5.06ms -->
