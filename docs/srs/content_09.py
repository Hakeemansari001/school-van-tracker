"""Chapter 9 — Verification, validation and acceptance."""
from dsl import h1, h2, h3, p, bullets, numbers, table, figure, note, pagebreak


def chapter9():
    h1("9. Verification, Validation and Acceptance")
    h2("9.1 Verification Strategy")
    p("Verification combines four levels: (1) **schema/validation inspection** of Mongoose models and "
      "middleware; (2) **automated API integration tests** (the repository's `backend/utils/testApi.js` "
      "suite, executed with `node utils/testApi.js` against a seeded database); (3) **scripted system "
      "tests** (the TC catalogue in 9.4, executed manually or scripted across three browser sessions); "
      "and (4) **user acceptance testing** with the transport office using the morning-run narrative "
      "(9.6). A requirement is *verified* when all linked TCs pass on the release candidate.")
    table("Table 9-1 — Verification levels",
          ["Level", "Scope", "Tooling", "Exit criterion"],
          [
              ["L1 Inspection", "Schemas, enums, indexes, middleware, env contract", "Code review vs Chapter 6 / Appendix A", "Zero deviations"],
              ["L2 Integration", "Auth, RBAC, privacy, CRUD, telemetry REST, attendance", "testApi.js (10 automated checks)", "10/10 pass"],
              ["L3 System", "End-to-end flows incl. sockets, maps, SOS, simulator", "TC-01…TC-35, three browser sessions", "All High-priority TCs pass; ≤2 minor defects open"],
              ["L4 UAT", "Operational narrative with real users", "Morning-run checklist (9.6)", "Customer sign-off (Table 0-2)"],
          ],
          widths=[0.14, 0.34, 0.30, 0.22])

    h2("9.2 Automated Integration Suite (Existing)")
    p("The repository already ships a ten-check integration suite covering the security-critical "
      "backend paths. It shall pass on every release candidate.")
    table("Table 9-2 — testApi.js checks",
          ["#", "Check", "Verifies"],
          [
              ["1", "GET /health returns OK", "CI-5, NFR-REL-06"],
              ["2", "Admin login issues JWT", "FR-AUTH-01/02"],
              ["3", "Driver login issues JWT", "FR-AUTH-01/02"],
              ["4", "Parent login issues JWT", "FR-AUTH-01/02"],
              ["5", "Parent blocked from admin-only route (403)", "NFR-SEC-03, FR-PAR-01"],
              ["6", "Admin retrieves all students", "FR-STU-01/07"],
              ["7", "Parent retrieves only linked children", "FR-STU-07, NFR-SEC-05"],
              ["8", "Admin queries vans and routes", "FR-VAN-01, FR-RTE-01"],
              ["9", "Driver streams location via REST", "FR-LOC-05"],
              ["10", "Driver marks boarding attendance", "FR-ATT-01…04"],
          ],
          widths=[0.06, 0.52, 0.42])

    h2("9.3 Requirements Traceability Matrix")
    p("Module-level traceability from requirements to use cases and test cases. Every FR maps to at "
      "least one UC and one TC; every NFR maps to a metric or TC.")
    table("Table 9-3 — FR → UC → TC traceability",
          ["Requirement block", "Use cases", "Test cases", "NFR links"],
          [
              ["FR-AUTH-01…13", "UC-01, UC-02", "TC-02…TC-11, TC-34, TC-35", "NFR-SEC-01/02/07"],
              ["FR-DASH-01…06", "UC-13, UC-18 (context)", "TC-33 + dashboard demo", "NFR-USA-01/02"],
              ["FR-STU-01…11", "UC-03, UC-12", "TC-07, TC-12…TC-15", "NFR-SEC-04/05"],
              ["FR-DRV-01…07", "UC-04", "TC-16, TC-08", "NFR-SEC-03/04"],
              ["FR-PAR-01…06", "UC-05", "TC-07, TC-08, TC-12", "NFR-SEC-05"],
              ["FR-VAN-01…08", "UC-06", "TC-17", "NFR-PERF-05"],
              ["FR-RTE-01…08", "UC-07", "TC-18", "NFR-PERF-04"],
              ["FR-TRP-01…11", "UC-08, UC-09", "TC-19…TC-21", "NFR-REL-05"],
              ["FR-LOC-01…11", "UC-10, UC-12", "TC-22…TC-24, TC-31, TC-32", "NFR-PERF-02/03, NFR-REL-02/03/04"],
              ["FR-ATT-01…10", "UC-11, UC-17", "TC-25, TC-26", "NFR-SAF-06, NFR-REL-05"],
              ["FR-NTF-01…08", "UC-14, UC-19", "TC-27, TC-19, TC-28", "NFR-PERF-06"],
              ["FR-SOS-01…06", "UC-15, UC-16", "TC-28, TC-29", "NFR-SAF-01/02/03"],
              ["FR-PRT-01…07", "UC-12, UC-13", "TC-07, TC-22, TC-32", "NFR-USA-01, NFR-LEG-04"],
              ["FR-CPT-01…07", "UC-08…UC-11", "TC-19…TC-21, TC-25", "NFR-SAF-04, NFR-USA-02/03"],
              ["FR-RPT-01…05", "UC-18", "TC-33", "NFR-PERF-05"],
              ["FR-SET-01…06", "UC-21, UC-02", "TC-11, TC-35", "NFR-MNT-04"],
              ["FR-SIM-01…05", "UC-20", "TC-30, TC-31", "NFR-MNT-03"],
              ["FR-PUB-01…05", "Public browsing", "TC-34 (404 path)", "NFR-USA-06"],
          ],
          widths=[0.24, 0.22, 0.30, 0.24], font=8.2)

    h2("9.4 System Test Case Catalogue")
    p("Preconditions for all TCs unless stated: seeded database, API running, frontend reachable. "
      "'Three sessions' means simultaneous admin, driver and parent browser sessions.")
    table("Table 9-4 — Authentication & security test cases",
          ["ID", "Title / steps", "Expected result", "Links"],
          [
              ["TC-01", "GET /api/health", "200 {status:'OK'} with timestamp", "CI-5"],
              ["TC-02", "Login admin@schoolvan.edu / Admin@123 (role admin)", "200; JWT; redirect /admin", "FR-AUTH-01/02/10"],
              ["TC-03", "Login driver.robert@schoolvan.edu / Driver@123", "200; JWT; redirect /driver; assigned van populated", "FR-AUTH-02/06"],
              ["TC-04", "Login parent.sarah@gmail.com / Parent@123", "200; JWT; redirect /parent; 3 children visible", "FR-AUTH-02, FR-PRT-01"],
              ["TC-05", "Login with wrong password", "401 'Invalid email or password.'; no token", "FR-AUTH-05"],
              ["TC-06", "Driver credentials submitted with role=parent", "403 naming registered vs requested role", "FR-AUTH-03"],
              ["TC-07", "Parent lists students; then GET another family's student id", "List = own 3 children only; foreign id → 403", "FR-STU-07/08, NFR-SEC-05"],
              ["TC-08", "Parent token calls GET /api/drivers (admin-only)", "403 role-forbidden message", "NFR-SEC-03"],
              ["TC-09", "Deactivate a user (isActive=false); login and API call", "403 deactivated message on both", "FR-AUTH-04"],
              ["TC-10", "Call any protected API with tampered/expired token", "401; client redirects to /login", "FR-AUTH-09, NFR-SEC-02"],
              ["TC-11", "Change password (wrong current; then correct)", "401 no change; then 200 new token; old password fails login", "FR-AUTH-07"],
          ],
          widths=[0.08, 0.36, 0.36, 0.20], font=8.2)
    table("Table 9-5 — Master-data test cases",
          ["ID", "Title / steps", "Expected result", "Links"],
          [
              ["TC-12", "Admin creates student with parentId; inspect parent record", "201; parent.linkedStudents contains new id; parent portal shows child", "FR-STU-02/03"],
              ["TC-13", "Create student with duplicate studentId", "400 duplicate-value message", "FR-STU-02, DR-3"],
              ["TC-14", "Driver PUTs student {status:'Picked Up'}; then {name:'X'}", "First 200; second 403 'boarding status' only", "FR-STU-04"],
              ["TC-15", "Admin deletes student; inspect parent record", "200; id pulled from linkedStudents", "FR-STU-05/03"],
              ["TC-16", "Create driver, assign van+route; unassigned driver starts trip", "Assignment saved; unassigned start → 400; assigned start → 201", "FR-DRV-03, FR-TRP-01"],
              ["TC-17", "Create van capacity 3 and 61; then 22", "400 both invalid; 201 for 22; plate uppercased & unique", "FR-VAN-02"],
              ["TC-18", "Create route with 6 ordered stops + path; open driver My Route", "Stops render in order with times; polyline on map", "FR-RTE-02/03/08"],
          ],
          widths=[0.08, 0.36, 0.36, 0.20], font=8.2)
    table("Table 9-6 — Operations & real-time test cases",
          ["ID", "Title / steps", "Expected result", "Links"],
          [
              ["TC-19", "Driver starts trip; check notifications feed", "201 trip In Progress; 'Trip Commenced' info notification for all roles", "FR-TRP-01/03"],
              ["TC-20", "Start trip again while active", "200 'Active trip resumed.' — same trip id, no duplicate", "FR-TRP-02"],
              ["TC-21", "Pause→Resume→Complete; foreign driver tries status change", "Transitions 200; endTime set on Completed; foreign driver 403; invalid status 400", "FR-TRP-04/05/06"],
              ["TC-22", "Three sessions: driver emits fix (GPS or sim); watch parent & admin maps", "van_location_broadcast in both rooms <1 s; Trip.currentLocation updated; Location doc appended", "FR-LOC-02/03/04, NFR-PERF-02"],
              ["TC-23", "Driver POST /api/locations for own and foreign trip", "Own 200 with dual persistence; foreign 403", "FR-LOC-05"],
              ["TC-24", "GET latest/:tripId and history/:tripId after 350+ fixes", "Latest = newest fix; history ascending, exactly ≤300 points", "FR-LOC-06/07"],
              ["TC-25", "Mark Picked Up then Dropped Off then re-mark same day", "One daily record; pickupTime kept; dropoffTime set; Student.status synced; recordedBy stored", "FR-ATT-02/03/04/06"],
              ["TC-26", "Filter attendance by date+status; export CSV", "Correct rows; attendance_<date>.csv downloads with matching content", "FR-ATT-05/08"],
              ["TC-27", "Admin sends warning to role parent; parent & driver feeds; mark read", "Parent sees it, driver does not; feed ≤50 newest-first; isRead persists", "FR-NTF-01…04"],
              ["TC-28", "Driver POST /trips/:id/sos with reason+coords", "Trip.emergencyAlert persisted; admin danger notification; socket broadcast to admin+trip rooms; admin banner shows data", "FR-SOS-01…04/06"],
              ["TC-29", "Kill socket; trigger SOS via REST; restore socket", "Alert durable (notification+trip); broadcast resumes for later events", "NFR-SAF-02, BR-E1"],
              ["TC-30", "Toggle simulator; observe pipeline", "3.5 s ticks along 12-point path; identical broadcast/persistence as real GPS; source label changes", "FR-SIM-01…04"],
              ["TC-31", "Deny geolocation permission; observe cockpit", "Code-1 message + one-tap simulator offer; app does not crash", "FR-LOC-09, NFR-REL-03"],
              ["TC-32", "Disconnect parent network 30 s; reconnect", "Auto-reconnect ≤10×2 s; latest REST refresh; marker jumps to current fix; stale label meanwhile", "NFR-REL-02, BR-L4"],
              ["TC-33", "Open Reports; export master CSV", "KPIs+charts render; school_van_fleet_report.csv downloads", "FR-RPT-01…04"],
              ["TC-34", "Parent navigates to /admin; unknown URL", "Redirected to own portal; unknown → 404 page", "FR-AUTH-10, FR-PUB-05"],
              ["TC-35", "Logout; edit own profile phone", "Session cleared → /login; profile edit persists and displays", "FR-AUTH-11, FR-SET-04/05"],
          ],
          widths=[0.08, 0.36, 0.36, 0.20], font=8.2)

    h2("9.5 Acceptance Criteria")
    numbers([
        "All 140 FR statements implemented; every High-priority FR passes its linked TCs (zero failures).",
        "The 10-check automated integration suite passes 10/10 on the release candidate.",
        "All NFR thresholds in Chapter 7 met or formally waived in writing by the customer (Medium/Low only).",
        "Privacy negatives proven: TC-07, TC-08, TC-23 (foreign trip) and TC-14 pass without exception.",
        "SOS end-to-end (TC-28/29) demonstrated within 2 seconds on a healthy connection, and durably under socket failure.",
        "Morning-run narrative (9.6) executed live with the transport office; sign-off recorded in Table 0-2.",
        "Go-live checklist (Table 8-4) fully checked for production deployments.",
    ])

    h2("9.6 UAT / Viva Demonstration Narrative")
    p("The acceptance demonstration follows the seeded morning run (Table 2-6) with three browser "
      "sessions side by side — admin fleet radar, driver cockpit, parent portal:")
    numbers([
        "Login as each role using the one-click tabs (proves FR-AUTH and role guards).",
        "Driver starts the trip; admin and parent see the 'Trip Commenced' notification (FR-TRP-03).",
        "Enable the demo simulator; all three maps animate along the Ghotki→Adilpur corridor (FR-SIM, FR-LOC).",
        "Driver marks Stop-1 students Picked Up; parent timeline advances with pickup time (FR-ATT, FR-PRT-03).",
        "Mark one student Absent; parent sees the Absent state (FR-STU-10).",
        "Attempt a privacy violation live: parent queries a foreign child id → 403 (NFR-SEC-05).",
        "Driver triggers SOS with reason 'Vehicle breakdown'; admin banner appears with coordinates (FR-SOS).",
        "Admin exports the attendance CSV and the master fleet report (FR-ATT-08, FR-RPT-04).",
        "Driver ends the trip; history pages update with endTime (FR-TRP-05/10).",
        "Run `node utils/testApi.js` and show 10/10 passing (L2 exit criterion).",
    ])
    note("Evaluation highlight: the entire demonstration runs with zero paid APIs — OpenStreetMap "
         "tiles, browser geolocation and the built-in simulator — satisfying the project's "
         "zero-recurring-cost objective (Section 1.2.1).")
