"""Appendices A–F: permission matrix, API catalogue, socket events, seed data, errors, roadmap."""
from dsl import h1, h2, h3, p, bullets, numbers, table, figure, note, pagebreak, code


def appendices():
    # ------------------------------------------------------------------ A
    h1("Appendix A — Role–Permission Matrix (Normative)")
    p("✓ = permitted; ✗ = forbidden (HTTP 403); scope notes qualify the permission. All rows except "
      "the three public endpoints require a valid Bearer JWT. This matrix is enforced server-side by "
      "the `protect` and `authorize` middleware plus controller ownership checks.")
    table("Table A-1 — Endpoint permissions (43 endpoints)",
          ["#", "Endpoint", "Admin", "Driver", "Parent", "Scope / ownership notes"],
          [
              ["1", "GET /api/health", "public", "public", "public", "Liveness probe"],
              ["2", "POST /api/auth/login", "public", "public", "public", "Optional role match enforced"],
              ["3", "POST /api/auth/register", "public", "public", "public", "Defaults to parent role"],
              ["4", "GET /api/auth/me", "✓", "✓", "✓", "Own profile; driver van populated"],
              ["5", "PUT /api/auth/updatepassword", "✓", "✓", "✓", "Current password verified"],
              ["6", "GET /api/students", "✓ all", "✓ own van", "✓ own children", "Server-side query scoping"],
              ["7", "POST /api/students", "✓", "✗", "✗", "Links parent automatically"],
              ["8", "GET /api/students/:id", "✓", "✓*", "✓ own child", "403 for foreign child (parent)"],
              ["9", "PUT /api/students/:id", "✓ all fields", "✓ status only", "✗", "Driver limited to boarding status"],
              ["10", "DELETE /api/students/:id", "✓", "✗", "✗", "Pulls parent link"],
              ["11", "GET /api/drivers", "✓", "✗", "", ""],
              ["12", "POST /api/drivers", "✓", "✗", "✗", ""],
              ["13", "GET /api/drivers/:id", "✓", "✓ self", "✗", "403 for other drivers"],
              ["14", "PUT /api/drivers/:id", "✓", "✓ self", "✗", ""],
              ["15", "DELETE /api/drivers/:id", "✓", "✗", "✗", ""],
              ["16", "GET /api/parents", "✓", "✗", "✗", ""],
              ["17", "POST /api/parents", "✓", "✗", "✗", ""],
              ["18", "GET /api/parents/:id", "✓", "✗", "✓ self", "403 for other parents"],
              ["19", "PUT /api/parents/:id", "✓", "✗", "✓ self", ""],
              ["20", "DELETE /api/parents/:id", "✓", "✗", "", ""],
              ["21", "GET /api/vans", "✓", "✓", "✓", "Read-only fleet info"],
              ["22", "POST /api/vans", "✓", "✗", "✗", ""],
              ["23", "GET /api/vans/:id", "✓", "✓", "✓", ""],
              ["24", "PUT /api/vans/:id", "✓", "✗", "✗", ""],
              ["25", "DELETE /api/vans/:id", "✓", "✗", "✗", ""],
              ["26", "GET /api/routes", "✓", "✓", "✓", ""],
              ["27", "POST /api/routes", "✓", "✗", "", ""],
              ["28", "GET /api/routes/:id", "✓", "✓", "✓", ""],
              ["29", "PUT /api/routes/:id", "✓", "✗", "", ""],
              ["30", "DELETE /api/routes/:id", "✓", "✗", "✗", ""],
              ["31", "GET /api/trips", "✓ all", "✓ own", "✓ read", "Filters: status, vanId"],
              ["32", "GET /api/trips/:id", "✓", "✓", "✓ read", "Populated van/driver/route"],
              ["33", "POST /api/trips/start", "✗", "✓", "✗", "Assignment required; single active"],
              ["34", "PUT /api/trips/:id/status", "✓ override", "✓ own", "✗", "Enum validated; endTime on complete"],
              ["35", "POST /api/trips/:id/sos", "✗", "✓ own", "✗", "Persists + broadcasts"],
              ["36", "GET /api/attendance", "✓", "✓", "✓ read", "Filters: date, studentId, vanId, status"],
              ["37", "POST /api/attendance", "✓", "✓", "✗", "Daily upsert; recordedBy audit"],
              ["38", "POST /api/locations", "✗", "✓ own trip", "✗", "REST telemetry fallback"],
              ["39", "GET /api/locations/latest/:tripId", "✓", "✓", "✓", "Current location + status"],
              ["40", "GET /api/locations/history/:tripId", "✓", "✓", "✓", "≤300 points ascending"],
              ["41", "GET /api/notifications", "✓", "✓", "✓", "Global + role + personal, ≤50"],
              ["42", "POST /api/notifications", "✓", "✗", "✗", "Audience targeting"],
              ["43", "PUT /api/notifications/:id/read", "✓", "✓", "✓", "Persists isRead"],
          ],
          widths=[0.05, 0.33, 0.10, 0.11, 0.11, 0.30], font=7.8)
    p("* Hardening note (Release 2): id-level reads of students by drivers are currently permitted "
      "for any id while lists are van-scoped; tightening the id-level check to the driver's van is "
      "tracked in Appendix F. Parent id-level privacy (the safety-critical case) is fully enforced.")

    # ------------------------------------------------------------------ B
    h1("Appendix B — REST API Catalogue (Normative)")
    p("Base URL: `<API origin>/api`. Request and response bodies are JSON. Success envelope "
      "`{success:true, …}`; error envelope `{success:false, message}`. Auth column: P = public, "
      "A/D/R = admin/driver/parent (R used for parent to avoid clash with P). Field-level schemas "
      "are in Chapter 6.")
    table("Table B-1 — Auth & health",
          ["Method · Path", "Auth", "Request", "Success", "Errors"],
          [
              ["GET /health", "P", "—", "200 {status:'OK', service, timestamp}", "—"],
              ["POST /auth/login", "P", "{email, password, role?}", "200 {token, user{id,name,email,phone,role,profileImage,licenseNumber,assignedVanId}}", "400, 401, 403"],
              ["POST /auth/register", "P", "{name, email, password, phone, role?, licenseNumber?}", "201 {token, user}", "400 duplicate/validation"],
              ["GET /auth/me", "A/D/R", "—", "200 {user} (van populated)", "401"],
              ["PUT /auth/updatepassword", "A/D/R", "{currentPassword, newPassword}", "200 {message, token}", "401 wrong current"],
          ],
          widths=[0.24, 0.08, 0.26, 0.28, 0.14], font=7.8)
    table("Table B-2 — Students",
          ["Method · Path", "Auth", "Request", "Success", "Errors"],
          [
              ["GET /students", "A/D/R", "?vanId, ?search", "200 {count, data[]} scoped by role; sorted pickupOrder", "401"],
              ["POST /students", "A", "Student body (Ch. 6.2.2)", "201 {data}; parent linked", "400 duplicate/validation"],
              ["GET /students/:id", "A/D/R", "—", "200 {data} populated van/route/parent", "404, 403 foreign child"],
              ["PUT /students/:id", "A/D", "Full body (A) or {status} (D)", "200 {data}", "403 driver non-status, 404"],
              ["DELETE /students/:id", "A", "—", "200 {message}; parent link pulled", "404"],
          ],
          widths=[0.24, 0.08, 0.26, 0.28, 0.14], font=7.8)
    table("Table B-3 — Drivers & parents",
          ["Method · Path", "Auth", "Request", "Success", "Errors"],
          [
              ["GET /drivers", "A", "—", "200 {count, data[]}", "403"],
              ["POST /drivers", "A", "{name,email,password,phone,licenseNumber,…}", "201 {data}", "400 duplicate"],
              ["GET /drivers/:id", "A/D self", "—", "200 {data}", "403, 404"],
              ["PUT /drivers/:id", "A/D self", "Profile/assignment fields", "200 {data}", "403, 404"],
              ["DELETE /drivers/:id", "A", "—", "200 {message}", "404"],
              ["GET /parents", "A", "—", "200 {count, data[]}", "403"],
              ["POST /parents", "A", "{name,email,password,phone,address}", "201 {data}", "400 duplicate"],
              ["GET /parents/:id", "A/R self", "—", "200 {data}", "403, 404"],
              ["PUT /parents/:id", "A/R self", "Profile fields", "200 {data}", "403, 404"],
              ["DELETE /parents/:id", "A", "—", "200 {message}", "404"],
          ],
          widths=[0.24, 0.08, 0.26, 0.28, 0.14], font=7.8)
    table("Table B-4 — Vans & routes",
          ["Method · Path", "Auth", "Request", "Success", "Errors"],
          [
              ["GET /vans", "A/D/R", "—", "200 {count, data[]}", "401"],
              ["POST /vans", "A", "{registrationNumber, model, capacity, …}", "201 {data}", "400 capacity/duplicate"],
              ["GET /vans/:id", "A/D/R", "—", "200 {data}", "404"],
              ["PUT /vans/:id", "A", "Van fields", "200 {data}", "400, 404"],
              ["DELETE /vans/:id", "A", "—", "200 {message}", "404"],
              ["GET /routes", "A/D/R", "—", "200 {count, data[]}", "401"],
              ["POST /routes", "A", "{routeName, pickupPoints[], pathCoordinates, …}", "201 {data}", "400 validation"],
              ["GET /routes/:id", "A/D/R", "—", "200 {data}", "404"],
              ["PUT /routes/:id", "A", "Route fields", "200 {data}", "404"],
              ["DELETE /routes/:id", "A", "—", "200 {message}", "404"],
          ],
          widths=[0.24, 0.08, 0.26, 0.28, 0.14], font=7.8)
    table("Table B-5 — Trips",
          ["Method · Path", "Auth", "Request", "Success", "Errors"],
          [
              ["GET /trips", "A/D/R", "?status, ?vanId", "200 {count, data[]} populated; driver scoped", "401"],
              ["GET /trips/:id", "A/D/R", "—", "200 {data} fully populated", "404"],
              ["POST /trips/start", "D", "{initialLocation?}", "201 {data} or 200 resume; notification created", "400 unassigned"],
              ["PUT /trips/:id/status", "A/D own", "{status: In Progress|Paused|Completed}", "200 {data}; endTime on complete", "400 enum, 403 foreign, 404"],
              ["POST /trips/:id/sos", "D own", "{reason?, coords?}", "200 {data}; alert persisted; admin notification", "404"],
          ],
          widths=[0.24, 0.08, 0.26, 0.28, 0.14], font=7.8)
    table("Table B-6 — Attendance, locations, notifications",
          ["Method · Path", "Auth", "Request", "Success", "Errors"],
          [
              ["GET /attendance", "A/D/R", "?date, ?studentId, ?vanId, ?status", "200 {count, data[]} populated, newest first", "401"],
              ["POST /attendance", "A/D", "{studentId, status, tripId?, vanId?}", "200 {data} upserted; Student.status synced", "400 missing fields"],
              ["POST /locations", "D own", "{tripId, latitude, longitude, vanId?, speed?, heading?, accuracy?}", "200 {currentLocation, locationId}", "400, 403, 404"],
              ["GET /locations/latest/:tripId", "A/D/R", "—", "200 {data: currentLocation, status, emergencyAlert}", "404"],
              ["GET /locations/history/:tripId", "A/D/R", "—", "200 {count ≤300, data[] ascending}", "404 empty ok"],
              ["GET /notifications", "A/D/R", "—", "200 {count ≤50, data[]} visible feed", "401"],
              ["POST /notifications", "A", "{title, message, type?, recipientRole?, recipientId?}", "201 {data}", "400 validation"],
              ["PUT /notifications/:id/read", "A/D/R", "—", "200 {data} isRead=true", "404"],
          ],
          widths=[0.24, 0.08, 0.26, 0.28, 0.14], font=7.8)

    # ------------------------------------------------------------------ C
    h1("Appendix C — Socket.IO Event Catalogue (Normative)")
    p("Connection: `io(VITE_SOCKET_URL, {transports:['websocket','polling'], reconnectionAttempts:10, "
      "reconnectionDelay:2000})`. Rooms: `trip_<tripId>` (per-trip stakeholders) and "
      "`admin_fleet_room` (console). Server CORS is permissive in demo; production hardening per "
      "NFR-SEC-08.")
    table("Table C-1 — Events",
          ["Event", "Direction", "Payload", "Server behaviour"],
          [
              ["join_trip_room", "client → server", "tripId (string)", "Socket joins `trip_<tripId>`; ignored if falsy"],
              ["join_admin_radar", "client → server", "—", "Socket joins `admin_fleet_room`"],
              ["driver_location_update", "client → server", "{tripId, vanId, driverId, latitude, longitude, speed?, heading?, accuracy?, timestamp?}", "Validate tripId/lat/lng; defaults speed 0 / heading 0 / accuracy 5 / ts now; broadcast then persist (Trip.currentLocation + Location.create)"],
              ["van_location_broadcast", "server → clients", "{tripId, vanId, driverId, latitude, longitude, speed, heading, accuracy, timestamp}", "Emitted to trip room AND admin fleet room for every accepted fix"],
              ["driver_emergency_sos", "client → server", "{tripId, vanPlate, driverName, reason, coords{lat,lng}}", "Broadcast emergency_sos_broadcast to admin room + trip room"],
              ["emergency_sos_broadcast", "server → clients", "{tripId, vanPlate, driverName, reason, coords, timestamp}", "High-priority alert; REST /trips/:id/sos remains the durable path"],
              ["connect / disconnect", "lifecycle", "socket.id", "Logged server-side for diagnostics"],
          ],
          widths=[0.22, 0.14, 0.34, 0.30], font=8.0)

    # ------------------------------------------------------------------ D
    h1("Appendix D — Seed Dataset Reference (Evaluation Baseline)")
    p("Created by `npm run seed` (destructive). These values are the contract for demonstrations and "
      "for the test catalogue; evaluators may rely on them exactly.")
    table("Table D-1 — Seeded accounts",
          ["Role", "Name", "Email", "Password", "Notes"],
          [
              ["admin", "Sir Ghulam Mustafa Mahar", "admin@schoolvan.edu", "Admin@123", "Transport desk"],
              ["driver", "Ustad Abdul Rasheed Chachar", "driver.robert@schoolvan.edu", "Driver@123", "Licence DL-GHK-88912; +92 301 9876543; van GS-2024-GHOTKI"],
              ["driver", "Muhammad Tariq Kalwar", "tariq.m@schoolvan.edu", "Driver@123", "Licence DL-GHK-77210; van GS-2024-ADILPUR"],
              ["parent", "Sardar Ali Nawaz Mahar", "parent.sarah@gmail.com", "Parent@123", "Children: Ali Raza, Fatima, Zainab (3)"],
              ["parent", "Dr. Shahmeer Ahmed Jamro", "elena.rostova@gmail.com", "Parent@123", "Children: Bilal, Zoya, Hamza (3)"],
              ["parent", "Wadero Bashir Ahmed Soomro", "m.chang@outlook.com", "Parent@123", "Children: Daniyal, Sara, Umair (3)"],
          ],
          widths=[0.09, 0.25, 0.26, 0.13, 0.27], font=8.0)
    table("Table D-2 — Seeded fleet",
          ["Plate", "Model", "Capacity", "Driver", "Status"],
          [
              ["GS-2024-GHOTKI", "Toyota HiAce Commuter (22 Seater)", "22", "Abdul Rasheed Chachar", "active"],
              ["GS-2024-ADILPUR", "Toyota Coaster AC Minibus", "26", "Muhammad Tariq Kalwar", "active"],
          ],
          widths=[0.22, 0.34, 0.10, 0.22, 0.12], font=8.0)
    table("Table D-3 — Flagship route stops (14.2 km, ~35 min, 12 path points)",
          ["#", "Stop", "Coordinates", "Time", "Students"],
          [
              ["1", "Bhittai Abad Chowk (Ghotki)", "27.8485, 69.2735", "07:15 AM", "Ali Raza Mahar, Fatima Mahar"],
              ["2", "Station Road / Main Ghotki Bypass", "27.8590, 69.2820", "07:22 AM", "Bilal Ahmed Jamro, Zoya Chachar"],
              ["3", "Pir Qadir Shah Link Road", "27.8740, 69.2925", "07:30 AM", "Hamza Kalwar"],
              ["4", "Mahar & Jamra Village Stop", "27.8950, 69.3030", "07:38 AM", "Zainab Bibi, Ayan Ali Mahar*"],
              ["5", "Qadirpur Link Chowk", "27.9150, 69.3110", "07:45 AM", "Daniyal Abbasi"],
              ["6", "Adilpur Main Bazaar & Bus Stop", "27.9383133, 69.3190425", "07:55 AM", "Sara Soomro, Umair Soomro"],
          ],
          widths=[0.05, 0.30, 0.21, 0.12, 0.32], font=8.0)
    p("School anchor: Jeejal Aman Public Higher Secondary School (Bhittai Abad Ghotki), 27.84176, "
      "69.268575. *Ayan Ali Mahar appears in the route stop list; the student collection seeds nine "
      "records STU-JAP-001…009 as below.")
    table("Table D-4 — Seeded students",
          ["Code", "Name", "Class/Sec", "Stop", "Parent", "Initial status"],
          [
              ["STU-JAP-001", "Ali Raza Mahar", "Grade 8 / A", "1", "Sardar Ali Nawaz", "Waiting for Pickup"],
              ["STU-JAP-002", "Fatima Mahar", "Grade 5 / B", "1", "Sardar Ali Nawaz", "Waiting for Pickup"],
              ["STU-JAP-003", "Bilal Ahmed Jamro", "Grade 9 / A", "2", "Dr. Shahmeer Jamro", "Picked Up"],
              ["STU-JAP-004", "Zoya Chachar", "Grade 4 / A", "2", "Dr. Shahmeer Jamro", "Picked Up"],
              ["STU-JAP-005", "Hamza Kalwar", "Grade 7 / C", "3", "Dr. Shahmeer Jamro", "Waiting for Pickup"],
              ["STU-JAP-006", "Zainab Bibi", "Grade 6 / B", "4", "Sardar Ali Nawaz", "Waiting for Pickup"],
              ["STU-JAP-007", "Daniyal Abbasi", "Grade 10 / A", "5", "Wadero Bashir Soomro", "Waiting for Pickup"],
              ["STU-JAP-008", "Sara Soomro", "Grade 8 / B", "6", "Wadero Bashir Soomro", "Waiting for Pickup"],
              ["STU-JAP-009", "Umair Soomro", "Grade 3 / A", "6", "Wadero Bashir Soomro", "Waiting for Pickup"],
          ],
          widths=[0.15, 0.22, 0.14, 0.07, 0.24, 0.18], font=8.0)
    p("Seeded active trip: van GS-2024-GHOTKI, driver Abdul Rasheed, status In Progress, started "
      "20 minutes before seeding, current location near Stop 3 (27.8740, 69.2925) at 42 km/h, "
      "heading 40°, accuracy 5 m; sample attendance marks Stop-2 students Picked Up (07:23 AM).")

    # ------------------------------------------------------------------ E
    h1("Appendix E — Error Model and Message Catalogue")
    table("Table E-1 — HTTP error mapping (central error handler)",
          ["HTTP", "Trigger", "Message pattern"],
          [
              ["400", "Missing login fields", "Please provide both email and password."],
              ["400", "Mongoose ValidationError", "Joined field messages (e.g., 'Student name is required')"],
              ["400", "Duplicate key (11000)", "Duplicate value entered for <field>. Please use another value."],
              ["400", "Invalid trip status / capacity range", "Invalid trip status. / schema min-max message"],
              ["401", "No token", "Access denied. No authentication token provided."],
              ["401", "Bad/expired JWT", "Invalid or expired authentication token. / Token has expired. Please log in again."],
              ["401", "Wrong credentials / wrong current password", "Invalid email or password. / Current password is incorrect."],
              ["403", "Role not authorised", "Forbidden: Role [<role>] is not authorized… Required: [<roles>]"],
              ["403", "Ownership violation", "Not authorized to view this student profile. / Not authorized to control this trip."],
              ["403", "Deactivated account", "Your account has been deactivated. Please contact the administrator."],
              ["404", "Unknown route / bad ObjectId (CastError)", "Not Found - <url> / Resource not found. Invalid ID format."],
              ["500", "Unhandled server error", "Server Internal Error (stack only when NODE_ENV≠production)"],
          ],
          widths=[0.08, 0.36, 0.56], font=8.0)
    p("Client behaviour: 401 clears the session and redirects to /login; 403 renders a toast without "
      "navigation; 400/404 render inline or toast errors; 500 shows a generic retry notice. Socket "
      "errors are logged server-side and never crash the gateway.")

    # ------------------------------------------------------------------ F
    h1("Appendix F — Future Enhancements (Release 2+ Roadmap)")
    table("Table F-1 — Candidate enhancements",
          ["Item", "Description", "Dependency / rationale"],
          [
              ["Automatic geofence alerts", "Detect stop/school arrival from telemetry; notify parents automatically (settings toggle already present).", "Server-side distance engine on Location stream"],
              ["Driver id-level student scoping", "Tighten GET /students/:id for drivers to their van (Appendix A note).", "Small controller change + negative test"],
              ["SMS / push gateways", "Deliver SOS and pickup alerts beyond the in-app feed.", "Paid gateway or web-push; budget decision"],
              ["Urdu localisation", "RTL-aware UI copy for parents.", "i18n framework; NFR-LOC-03"],
              ["Telemetry archival", "Prune/tier Location documents older than one academic year.", "Scheduled job; storage budget (6.6)"],
              ["Horizontal socket scaling", "Redis adapter for multi-instance Socket.IO.", "NFR-SCL-04; stateless JWT already ready"],
              ["Native mobile apps", "Background GPS without tab-open constraint.", "React Native wrapper; store distribution"],
              ["Multi-school tenancy", "School-scoped data and branding.", "Schema tenant keys; auth claims"],
              ["Route optimisation", "Suggest stop order/timing from historical telemetry.", "Analytics over Location trail"],
          ],
          widths=[0.24, 0.44, 0.32], font=8.0)
    # ------------------------------------------------------------------ G
    h1("Appendix G — Representative Payload Samples (Informative)")
    p("The samples below illustrate the wire contracts of Appendices B and C using the seeded "
      "dataset. ObjectId values are shown as readable placeholders; actual values are 24-character "
      "hex strings. Samples are informative — the normative contracts are the schemas in Chapter 6 "
      "and the endpoint/event tables in Appendices B–C.")
    code("G.1 — POST /api/auth/login → 200 (driver)",
         '{\n'
         '  "success": true,\n'
         '  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.<payload>.<signature>",\n'
         '  "user": {\n'
         '    "id": "<driverObjectId>",\n'
         '    "name": "Ustad Abdul Rasheed Chachar",\n'
         '    "email": "driver.robert@schoolvan.edu",\n'
         '    "phone": "+92 301 9876543",\n'
         '    "role": "driver",\n'
         '    "profileImage": "https://.../avatar.jpg",\n'
         '    "licenseNumber": "DL-GHK-88912",\n'
         '    "assignedVanId": "<vanObjectId>"\n'
         '  }\n'
         '}')
    code("G.2 — GET /api/trips/:id → 200 (abridged, populated)",
         '{\n'
         '  "success": true,\n'
         '  "data": {\n'
         '    "_id": "<tripObjectId>",\n'
         '    "vanId":   { "_id": "<vanObjectId>", "registrationNumber": "GS-2024-GHOTKI",\n'
         '                 "model": "Toyota HiAce Commuter (22 Seater)", "capacity": 22 },\n'
         '    "driverId":{ "_id": "<driverObjectId>", "name": "Ustad Abdul Rasheed Chachar",\n'
         '                 "phone": "+92 301 9876543" },\n'
         '    "routeId": { "_id": "<routeObjectId>",\n'
         '                 "routeName": "Jeejal Aman School Ghotki to Adilpur Route",\n'
         '                 "pickupPoints": [ { "name": "Stop 1: Bhittai Abad Chowk (Ghotki)",\n'
         '                                     "lat": 27.8485, "lng": 69.2735,\n'
         '                                     "time": "07:15 AM", "completed": false } ] },\n'
         '    "status": "In Progress",\n'
         '    "startTime": "2026-11-26T02:00:00.000Z",\n'
         '    "currentLocation": { "lat": 27.8740, "lng": 69.2925, "speed": 42,\n'
         '                         "heading": 40, "accuracy": 5,\n'
         '                         "timestamp": "2026-11-26T02:20:05.000Z" },\n'
         '    "emergencyAlert": { "isTriggered": false }\n'
         '  }\n'
         '}')
    code("G.3 — Socket: driver_location_update (client → server)",
         '{\n'
         '  "tripId": "<tripObjectId>",\n'
         '  "vanId": "<vanObjectId>",\n'
         '  "driverId": "<driverObjectId>",\n'
         '  "latitude": 27.87412,\n'
         '  "longitude": 69.29261,\n'
         '  "speed": 43,\n'
         '  "heading": 55,\n'
         '  "accuracy": 4,\n'
         '  "timestamp": "2026-11-26T02:20:08.412Z"\n'
         '}')
    p("The server re-emits the same fields as `van_location_broadcast` to `trip_<tripId>` and "
      "`admin_fleet_room`, applying defaults (speed 0, heading 0, accuracy 5, timestamp now) for "
      "absent optional fields, then persists Trip.currentLocation and a Location trail document.")
    code("G.4 — POST /api/attendance (request) → 200 (stored record)",
         '// request\n'
         '{ "studentId": "<stu001ObjectId>", "tripId": "<tripObjectId>",\n'
         '  "vanId": "<vanObjectId>", "status": "Picked Up" }\n\n'
         '// response\n'
         '{\n'
         '  "success": true,\n'
         '  "message": "Student status recorded as \\"Picked Up\\".",\n'
         '  "data": {\n'
         '    "_id": "<attendanceObjectId>",\n'
         '    "studentId": "<stu001ObjectId>",\n'
         '    "tripId": "<tripObjectId>",\n'
         '    "vanId": "<vanObjectId>",\n'
         '    "date": "2026-11-26T02:15:00.000Z",\n'
         '    "status": "Picked Up",\n'
         '    "pickupTime": "07:15 AM",\n'
         '    "dropoffTime": null,\n'
         '    "recordedBy": "<driverObjectId>"\n'
         '  }\n'
         '}')
    code("G.5 — Socket: emergency_sos_broadcast (server → clients)",
         '{\n'
         '  "tripId": "<tripObjectId>",\n'
         '  "vanPlate": "GS-2024-GHOTKI",\n'
         '  "driverName": "Ustad Abdul Rasheed Chachar",\n'
         '  "reason": "Vehicle breakdown near Qadirpur Link",\n'
         '  "coords": { "lat": 27.91502, "lng": 69.31108 },\n'
         '  "timestamp": "7:46:12 AM"\n'
         '}')
    code("G.6 — Error responses (representative)",
         '// 403 — role violation (parent calling admin-only route)\n'
         '{ "success": false,\n'
         '  "message": "Forbidden: Role [parent] is not authorized to access this resource. Required: [admin]" }\n\n'
         '// 400 — duplicate key\n'
         '{ "success": false,\n'
         '  "message": "Duplicate value entered for studentId. Please use another value." }\n\n'
         '// 401 — expired token\n'
         '{ "success": false, "message": "Token has expired. Please log in again." }')
    note("End of document. This SRS is the controlled requirements baseline for School Van Tracker "
         "System v1.0 — 140 functional requirements, 60+ quality requirements, 21 use cases, 35 "
         "system test cases and a complete interface/data contract, all traceable to the "
         "implementation in this repository.")
