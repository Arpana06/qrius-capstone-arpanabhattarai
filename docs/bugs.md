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