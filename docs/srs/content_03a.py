"""Chapter 3 — Functional Requirements, sections 3.1 to 3.9."""
from dsl import h1, h2, h3, p, bullets, numbers, table, figure, note, pagebreak

W = [0.125, 0.635, 0.07, 0.17]
HDR = ["ID", "Requirement (the system shall…)", "Pri", "Verification"]


def chapter3a():
    h1("3. Specific Requirements — Functional")
    p("This chapter states the complete functional requirements of Release 1.0. Requirements are grouped "
      "by module; every statement is atomic, testable and carries a permanent identifier, a priority "
      "(H/M/L per Table 1-2) and a verification method (Test = automated or scripted test, Demo = "
      "observed demonstration, Inspect = code/interface inspection, Analysis = reasoned evaluation). "
      "Stimulus/response sequences and business rules follow the requirement tables where behaviour "
      "needs further precision. Chapter 9 maps every requirement to test cases.")

    # ------------------------------------------------------------------ 3.1
    h2("3.1 Authentication and Account Management (FR-AUTH)")
    p("Authentication is the gateway to all three portals. The backend issues stateless JWTs; the "
      "frontend stores the session and guards routes by role. Passwords are hashed with bcryptjs "
      "(10 salt rounds) and are never returned by any query (`select: false` on the schema).")
    table("Table 3-1 — Authentication requirements",
          HDR,
          [
              ["FR-AUTH-01", "authenticate a user with email and password via `POST /api/auth/login`, comparing the submitted password against the stored bcrypt hash.", "H", "Test"],
              ["FR-AUTH-02", "issue a signed JWT (HS256) containing the user id, expiring after the configured period (`JWT_EXPIRES_IN`, default 7 days), on every successful login.", "H", "Test"],
              ["FR-AUTH-03", "when a role is supplied at login and differs from the account's registered role, reject the login with HTTP 403 and a message naming both roles.", "H", "Test"],
              ["FR-AUTH-04", "reject login and any authenticated request for a deactivated account (`isActive = false`) with HTTP 403 and a contact-administrator message.", "H", "Test"],
              ["FR-AUTH-05", "reject missing credentials with HTTP 400 and invalid credentials with HTTP 401 without revealing which factor failed beyond the standard messages.", "H", "Test"],
              ["FR-AUTH-06", "return the authenticated profile via `GET /api/auth/me`, including the populated assigned van for drivers.", "H", "Test"],
              ["FR-AUTH-07", "allow a logged-in user to change their password via `PUT /api/auth/updatepassword` only after verifying the current password, then re-hash and return a fresh token.", "H", "Test"],
              ["FR-AUTH-08", "register new accounts via `POST /api/auth/register`, defaulting the role to `parent`, enforcing unique lowercase email and a minimum password length of 6 characters.", "M", "Test"],
              ["FR-AUTH-09", "require the frontend to attach `Authorization: Bearer <token>` to every API call and to redirect to `/login` when the token is missing, invalid or expired (401).", "H", "Test"],
              ["FR-AUTH-10", "enforce client-side route guards so that `/admin`, `/driver` and `/parent` are reachable only by sessions whose role matches; other roles are redirected to their own portal.", "H", "Demo"],
              ["FR-AUTH-11", "provide a logout action that clears the stored token/user state and returns the user to the login screen.", "H", "Demo"],
              ["FR-AUTH-12", "provide one-click role tabs (Admin / Driver / Parent) on the login page that auto-fill the seeded demonstration credentials for evaluation.", "L", "Demo"],
              ["FR-AUTH-13", "persist the session across page reloads (token and user profile in browser local storage) until expiry or explicit logout, rehydrating the auth state on startup.", "M", "Test"],
          ],
          widths=W)
    h3("3.1.1 Stimulus / Response Sequences")
    bullets([
        "**Valid login:** user submits credentials → server verifies hash, role and active flag → 200 with `{success, token, user}` → client persists session → redirect to role dashboard.",
        "**Wrong password:** 401 `{success:false, message:'Invalid email or password.'}` → login form shows error toast; no token issued.",
        "**Role mismatch:** driver credentials submitted on the Parent tab → 403 naming registered vs requested role → form shows the message.",
        "**Expired token:** any API call → 401 'Token has expired' → client clears session → redirect `/login`.",
    ])
    h3("3.1.2 Business Rules")
    bullets([
        "BR-A1: Email addresses are stored lowercase and trimmed; uniqueness is enforced by a database index.",
        "BR-A2: The password hash is excluded from all default queries; only the login and password-change flows explicitly select it.",
        "BR-A3: A deactivated account keeps its data but loses all access immediately (checked on every request by the `protect` middleware).",
        "BR-A4: Token verification failures never expose stack traces in production (`NODE_ENV=production`).",
    ])

    # ------------------------------------------------------------------ 3.2
    h2("3.2 Dashboards and KPIs (FR-DASH)")
    p("Each role lands on a purpose-built dashboard immediately after login. Dashboards summarise live "
      "state and provide navigation to the role's modules; they never expose data outside the role's "
      "visibility scope.")
    table("Table 3-2 — Dashboard requirements",
          HDR,
          [
              ["FR-DASH-01", "show the admin four KPI cards — Total Students, Active Drivers, School Vans and Active Trips — computed from live API data.", "M", "Demo"],
              ["FR-DASH-02", "show the admin a fleet live-map summary and recent activity panels (attendance trend chart and trip performance chart).", "M", "Demo"],
              ["FR-DASH-03", "provide the admin a persistent sidebar with links to all eleven admin screens and a header with user identity and logout.", "M", "Inspect"],
              ["FR-DASH-04", "show the driver the assigned van, assigned route, today's trip state and enrolled-student count, with a prominent link to the Active Trip cockpit.", "H", "Demo"],
              ["FR-DASH-05", "show the parent the selected child's current journey status, the six-stage milestone timeline, next expected pickup time and the driver contact card.", "H", "Demo"],
              ["FR-DASH-06", "refresh dashboard statistics when the underlying data changes (on load and after mutating actions) without requiring a manual browser reload.", "M", "Demo"],
          ],
          widths=W)

    # ------------------------------------------------------------------ 3.3
    h2("3.3 Student Management (FR-STU)")
    p("Students are the central protected entity. Each student record links a parent account, a van, a "
      "route and a pickup point, and carries the journey status that the parent portal displays. "
      "Management is admin-only except for the driver's boarding-status update.")
    table("Table 3-3 — Student management requirements",
          HDR,
          [
              ["FR-STU-01", "list students with live search across name, student ID code and parent name (case-insensitive), and optional filtering by van.", "M", "Test"],
              ["FR-STU-02", "create a student (admin) with required fields name, unique `studentId` code, class, section, parent link and pickup address; reject duplicates with HTTP 400.", "H", "Test"],
              ["FR-STU-03", "automatically add the new student's id to the linked parent's `linkedStudents` array on creation, and remove it on deletion.", "H", "Test"],
              ["FR-STU-04", "allow the admin to update every student field, but restrict a driver's update to the `status` field only (HTTP 403 for any other field).", "H", "Test"],
              ["FR-STU-05", "allow the admin to delete a student after an on-screen confirmation dialog.", "M", "Demo"],
              ["FR-STU-06", "display a student detail view with photo, class/section, parent name and phone, van plate, pickup address, coordinates, expected pickup time and pickup order.", "M", "Demo"],
              ["FR-STU-07", "scope student lists by role: a parent receives only children whose `parentId` equals the session user; a driver receives only students whose `vanId` equals the driver's assigned van; an unassigned driver receives an empty list.", "H", "Test"],
              ["FR-STU-08", "return HTTP 403 when a parent requests, by id, a student that is not their linked child.", "H", "Test"],
              ["FR-STU-09", "sort student lists by `pickupOrder` ascending, then name, so rosters match the physical stop sequence.", "M", "Test"],
              ["FR-STU-10", "maintain the journey status field with exactly the values: Waiting for Pickup, Van Approaching, Picked Up, On The Way, Arrived at School, Dropped Off, Absent.", "H", "Test"],
              ["FR-STU-11", "display student photo avatars in management tables, rosters and the parent child-switcher for instant visual identification.", "L", "Inspect"],
          ],
          widths=W)
    figure("figures/fig_student_status.png", "Figure 3-1 — Student journey milestone pipeline (FR-STU-10)", 6.4)
    h3("3.3.1 Business Rules")
    bullets([
        "BR-S1: `studentId` codes follow the school convention `STU-JAP-NNN` and are unique across the collection.",
        "BR-S2: A student belongs to exactly one parent account, one van and one route at a time; reassignment updates the denormalised `vanPlate` for display.",
        "BR-S3: Attendance marking (3.10) is the authoritative writer of day-to-day status changes; direct status edits by drivers use the same enum.",
        "BR-S4: Deleting a student does not delete historical attendance or the parent account.",
    ])

    # ------------------------------------------------------------------ 3.4
    h2("3.4 Driver Management (FR-DRV)")
    p("Driver accounts are User documents with role `driver`, extended with licence and assignment "
      "fields. The admin manages the full lifecycle; drivers may view and update their own profiles.")
    table("Table 3-4 — Driver management requirements",
          HDR,
          [
              ["FR-DRV-01", "list all driver accounts (admin) showing name, contact, licence number, rating, assigned van and assigned route.", "M", "Demo"],
              ["FR-DRV-02", "create a driver account (admin) with name, unique email, phone, password and licence number; the account is created with role `driver`.", "H", "Test"],
              ["FR-DRV-03", "assign a van and a route to a driver (`assignedVanId`, `assignedRouteId`), keeping the van's `driverId`/`driverName` consistent.", "H", "Test"],
              ["FR-DRV-04", "allow profile updates by the admin or by the driver themselves; forbid a driver from reading or editing another driver's record (HTTP 403).", "H", "Test"],
              ["FR-DRV-05", "allow the admin to delete a driver account after confirmation; the van remains but becomes unassigned.", "M", "Demo"],
              ["FR-DRV-06", "display the driver's service rating (default 4.9) on management cards and the driver profile.", "L", "Inspect"],
              ["FR-DRV-07", "provide the driver a read-oriented My Van / My Route / Profile view of their current assignment, licence and contact details.", "M", "Demo"],
          ],
          widths=W)

    # ------------------------------------------------------------------ 3.5
    h2("3.5 Parent Management (FR-PAR)")
    table("Table 3-5 — Parent management requirements",
          HDR,
          [
              ["FR-PAR-01", "list all parent accounts (admin) with name, email, phone, address and the count/names of linked children.", "M", "Demo"],
              ["FR-PAR-02", "create a parent account (admin) with name, unique email, phone and address; role fixed to `parent`.", "H", "Test"],
              ["FR-PAR-03", "maintain the parent–child linkage bidirectionally: `Student.parentId` and `User.linkedStudents` always reference each other after create/delete operations.", "H", "Test"],
              ["FR-PAR-04", "allow profile updates by the admin or by the parent themselves; forbid access to another parent's record (HTTP 403).", "H", "Test"],
              ["FR-PAR-05", "allow the admin to delete a parent account after confirmation, with a warning when children are still linked.", "M", "Demo"],
              ["FR-PAR-06", "provide the parent a self-service profile page showing contact details, address and linked children, with edit capability for own contact fields.", "M", "Demo"],
          ],
          widths=W)

    # ------------------------------------------------------------------ 3.6
    h2("3.6 Van / Fleet Management (FR-VAN)")
    p("The fleet module tracks vehicles, their capacity and roadworthiness metadata. Registration "
      "plates are unique, uppercase identifiers (for example `GS-2024-GHOTKI`).")
    table("Table 3-6 — Van management requirements",
          HDR,
          [
              ["FR-VAN-01", "list all vans with registration plate, model, capacity, assigned driver, route and a colour-coded status badge (active / maintenance / inactive).", "M", "Demo"],
              ["FR-VAN-02", "create a van (admin) with a unique uppercase registration number, model and capacity constrained to 4–60 seats; reject out-of-range capacity.", "H", "Test"],
              ["FR-VAN-03", "assign a driver and route to a van, storing denormalised `driverName` and `routeName` for display resilience.", "M", "Test"],
              ["FR-VAN-04", "allow the admin to update any van field, including re-assignment of driver or route.", "M", "Test"],
              ["FR-VAN-05", "allow the admin to delete a van after confirmation.", "M", "Demo"],
              ["FR-VAN-06", "store roadworthiness metadata per van: fuel level, last maintenance date and insurance expiry date, and surface them on van cards.", "M", "Inspect"],
              ["FR-VAN-07", "restrict the van status enum to `active`, `maintenance`, `inactive` and default new vans to `active`.", "M", "Test"],
              ["FR-VAN-08", "provide the driver a read-only My Van page with the assigned vehicle's details and maintenance metadata.", "M", "Demo"],
          ],
          widths=W)

    # ------------------------------------------------------------------ 3.7
    h2("3.7 Route and Stop Management (FR-RTE)")
    p("A route is an ordered list of pickup stops plus a path polyline and the school anchor location. "
      "The seeded flagship route is *Jeejal Aman School Ghotki to Adilpur Route* — 6 stops, 12 path "
      "coordinates, 14.2 km, estimated 35 minutes (Appendix D).")
    table("Table 3-7 — Route management requirements",
          HDR,
          [
              ["FR-RTE-01", "list all routes with name, stop count, distance, estimated duration and active flag.", "M", "Demo"],
              ["FR-RTE-02", "create a route (admin) with a required name and an ordered array of pickup points, each having name, latitude, longitude, scheduled time and enrolled student names.", "H", "Test"],
              ["FR-RTE-03", "store the route's drivable path as an array of [lat, lng] pairs and render it as a polyline on all maps that display the route.", "H", "Demo"],
              ["FR-RTE-04", "store the school anchor location (name, lat, lng) per route, defaulting to the Jeejal Aman campus coordinates (27.84176, 69.268575).", "M", "Test"],
              ["FR-RTE-05", "allow the admin to edit route fields including adding, removing and reordering stops.", "M", "Demo"],
              ["FR-RTE-06", "allow the admin to delete a route after confirmation.", "M", "Demo"],
              ["FR-RTE-07", "link a route to its assigned van and assigned driver, keeping the assignment consistent with the van and driver records.", "H", "Test"],
              ["FR-RTE-08", "provide the driver a My Route page listing the ordered stops with scheduled times, enrolled students and the route map.", "M", "Demo"],
          ],
          widths=W)
    h3("3.7.1 Business Rules")
    bullets([
        "BR-R1: Stop order in the array is the pickup order; scheduled times shall be non-decreasing along the route.",
        "BR-R2: Each stop carries a `completed` flag reserved for future automatic stop detection; Release 1.0 defaults it to false.",
        "BR-R3: A route may exist without an assigned van (planning state), but a trip cannot start on it until assignment (FR-TRP-01).",
    ])

    # ------------------------------------------------------------------ 3.8
    h2("3.8 Trip Lifecycle Management (FR-TRP)")
    p("A trip binds one van, one driver and one route for one run. The state machine is "
      "**Not Started → In Progress ⇄ Paused → Completed**; SOS is an orthogonal event that does not "
      "change the trip state.")
    figure("figures/fig_trip_states.png", "Figure 3-2 — Trip status state machine (FR-TRP)", 6.4)
    table("Table 3-8 — Trip lifecycle requirements",
          HDR,
          [
              ["FR-TRP-01", "allow a driver to start a trip via `POST /api/trips/start` only when both `assignedVanId` and `assignedRouteId` are set; otherwise return HTTP 400 with a contact-admin message.", "H", "Test"],
              ["FR-TRP-02", "enforce at most one active trip per driver: if a trip with status In Progress or Paused already exists, return that trip (resume) instead of creating a duplicate.", "H", "Test"],
              ["FR-TRP-03", "create a system notification (role `all`, type `info`, title 'School Van Trip Commenced') whenever a new trip starts.", "M", "Test"],
              ["FR-TRP-04", "allow the owning driver (or admin) to transition a trip between In Progress and Paused via `PUT /api/trips/:id/status`.", "H", "Test"],
              ["FR-TRP-05", "record `endTime` and set status Completed when a trip is ended; reject any status value outside the enum with HTTP 400.", "H", "Test"],
              ["FR-TRP-06", "return HTTP 403 when a driver attempts to control a trip owned by another driver.", "H", "Test"],
              ["FR-TRP-07", "allow the admin to override any trip's status (operational recovery, e.g., closing an abandoned trip).", "M", "Test"],
              ["FR-TRP-08", "list trips with optional `status` and `vanId` filters, sorted by start time descending; scope a driver's list to their own trips automatically.", "M", "Test"],
              ["FR-TRP-09", "return a single trip populated with van (plate, model, capacity), driver (name, phone) and route (name, stops, school location) via `GET /api/trips/:id`.", "M", "Test"],
              ["FR-TRP-10", "provide the parent a trip-history page listing past trips relevant to their children's van with date, status and duration.", "M", "Demo"],
              ["FR-TRP-11", "accept an optional `initialLocation` in the start-trip request and otherwise default the trip's current location to a corridor position until the first GPS fix arrives.", "L", "Test"],
          ],
          widths=W)
    h3("3.8.1 Stimulus / Response Sequences")
    bullets([
        "**Start (assigned driver):** POST /trips/start → 201 with trip document (status In Progress, startTime now, initial location) → notification broadcast → cockpit begins telemetry.",
        "**Start (unassigned driver):** POST /trips/start → 400 'Driver is not currently assigned to a van or route.'",
        "**Duplicate start:** POST /trips/start while active → 200 'Active trip resumed.' with the existing trip.",
        "**End:** PUT /trips/:id/status {status:'Completed'} → 200; endTime stamped; telemetry stops; trip moves to history.",
    ])

    # ------------------------------------------------------------------ 3.9
    h2("3.9 Live Location and Telemetry (FR-LOC)")
    p("This module is the heart of the product: the driver's browser acquires GPS fixes and streams "
      "them over Socket.IO; the server fans them out to the trip room and the admin fleet room and "
      "persists them; parent and admin maps animate the van marker. A REST channel provides the same "
      "persistence for non-socket clients and recovery.")
    figure("figures/fig_seq_tracking.png", "Figure 3-3 — Live tracking sequence: capture → broadcast → persist", 6.4)
    table("Table 3-9 — Live location requirements",
          HDR,
          [
              ["FR-LOC-01", "acquire the driver's position with `navigator.geolocation.watchPosition` using `enableHighAccuracy: true`, `maximumAge: 5000`, `timeout: 10000` while a trip is active and the simulator is off.", "H", "Test"],
              ["FR-LOC-02", "emit a `driver_location_update` socket event for each fix, carrying tripId, vanId, driverId, latitude, longitude, speed (km/h), heading (degrees), accuracy (metres) and ISO timestamp, at a nominal cadence of 3–5 seconds.", "H", "Test"],
              ["FR-LOC-03", "broadcast every accepted fix as `van_location_broadcast` to both the `trip_<tripId>` room and the `admin_fleet_room`, without leaking it to unrelated trips.", "H", "Test"],
              ["FR-LOC-04", "persist every accepted fix by updating `Trip.currentLocation` and appending a `Location` trail document, asynchronously and without blocking the broadcast.", "H", "Test"],
              ["FR-LOC-05", "accept telemetry over REST via `POST /api/locations` (driver only), verifying trip ownership (403 otherwise) and performing the same dual persistence.", "H", "Test"],
              ["FR-LOC-06", "return the latest known position, trip status and emergency flag via `GET /api/locations/latest/:tripId` for clients that (re)join mid-trip.", "H", "Test"],
              ["FR-LOC-07", "return the chronological telemetry trail via `GET /api/locations/history/:tripId`, ascending by timestamp, capped at 300 points per response.", "M", "Test"],
              ["FR-LOC-08", "render on every tracking map: the OSM tile base layer, the route polyline, numbered stop markers, the school marker, and the van marker rotated to the reported heading, with a popup showing plate, driver, speed and last update.", "H", "Demo"],
              ["FR-LOC-09", "handle geolocation failures with distinct user messages for permission denied (code 1), position unavailable (code 2) and timeout (code 3), and offer a one-tap switch to the demo simulator.", "H", "Demo"],
              ["FR-LOC-10", "display live telemetry metadata beside the map: source label (Device GPS / Simulator), accuracy ±m, speed km/h and last-update clock time.", "M", "Demo"],
              ["FR-LOC-11", "maintain a single shared Socket.IO client per browser session (singleton) with transport order websocket → polling, reused by all screens.", "M", "Inspect"],
          ],
          widths=W)
    h3("3.9.1 Business Rules and Degradation")
    bullets([
        "BR-L1: Fixes missing `tripId`, `latitude` or `longitude` are silently discarded by the socket gateway (no broadcast, no persistence).",
        "BR-L2: Absent optional fields default to speed 0, heading 0, accuracy 5 m, timestamp = server now.",
        "BR-L3: Speed reported by the browser in m/s is converted to km/h (×3.6) before display and emission.",
        "BR-L4: If the socket disconnects, the client retries (10 attempts, 2 s delay) and the map shows the last known position with its timestamp; REST latest/history endpoints restore state after reconnect.",
        "BR-L5: Persistence failures are logged server-side but never interrupt the live broadcast path.",
        "BR-L6: Parents may only join rooms for trips of the van assigned to their children; the admin radar receives all active trips.",
    ])
