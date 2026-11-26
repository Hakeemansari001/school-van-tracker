"""Chapter 3 — Functional Requirements, sections 3.10 to 3.18."""
from dsl import h1, h2, h3, p, bullets, numbers, table, figure, note, pagebreak

W = [0.125, 0.635, 0.07, 0.17]
HDR = ["ID", "Requirement (the system shall…)", "Pri", "Verification"]


def chapter3b():
    # ----------------------------------------------------------------- 3.10
    h2("3.10 Attendance Management (FR-ATT)")
    p("Attendance records the custody chain of every child during a run: who boarded, when, who was "
      "absent, and who was dropped off. Records are daily per student (upsert semantics) and are the "
      "authoritative source for the parent milestone timeline and the admin attendance sheet.")
    table("Table 3-10 — Attendance requirements",
          HDR,
          [
              ["FR-ATT-01", "allow a driver or admin to record attendance via `POST /api/attendance` with studentId and status ∈ {Picked Up, Dropped Off, Absent, Waiting}; reject missing fields with HTTP 400.", "H", "Test"],
              ["FR-ATT-02", "upsert one attendance record per student per calendar day: an existing same-day record is updated rather than duplicated.", "H", "Test"],
              ["FR-ATT-03", "stamp `pickupTime` on the first transition to Picked Up and `dropoffTime` on transition to Dropped Off, using the server clock (HH:MM).", "H", "Test"],
              ["FR-ATT-04", "synchronise the student's journey `status` field on every attendance write so parent queries reflect the change immediately.", "H", "Test"],
              ["FR-ATT-05", "return attendance records filtered by any combination of date, studentId, vanId and status via `GET /api/attendance`, populated with student identity and van plate, newest first.", "H", "Test"],
              ["FR-ATT-06", "store the recording user's id in `recordedBy` for audit, and the trip/van references when supplied.", "M", "Test"],
              ["FR-ATT-07", "provide the admin an attendance sheet screen with a date picker, status filter and per-student rows showing pickup/dropoff times and status badges.", "M", "Demo"],
              ["FR-ATT-08", "export the currently filtered attendance sheet as a CSV file named `attendance_<date>.csv` with one click.", "M", "Test"],
              ["FR-ATT-09", "provide the driver a roster attendance page where each enrolled student can be marked with one tap per status while the vehicle is stationary.", "H", "Demo"],
              ["FR-ATT-10", "include the header row in attendance CSV exports even when the filtered record set is empty, so archives remain self-describing.", "L", "Test"],
          ],
          widths=W)
    h3("3.10.1 Business Rules")
    bullets([
        "BR-T1: The daily record key is (studentId, calendar date); the trip reference is refreshed when a later trip updates the same day's record (morning pickup, afternoon drop-off).",
        "BR-T2: `pickupTime` is never overwritten once set; `dropoffTime` reflects the latest drop-off marking.",
        "BR-T3: Absent is a valid daily terminal state and is excluded from pickup counts in reports.",
        "BR-T4: Parents receive attendance-derived status through their scoped student queries; they cannot write attendance.",
    ])

    # ----------------------------------------------------------------- 3.11
    h2("3.11 Notifications and Announcements (FR-NTF)")
    p("The notification module carries school announcements and system-generated alerts (trip "
      "commenced, emergency SOS). Notifications are targeted by role, by individual, or broadcast to "
      "all, and carry a severity type that drives colour coding.")
    table("Table 3-11 — Notification requirements",
          HDR,
          [
              ["FR-NTF-01", "allow the admin to compose an announcement with title, message, severity type ∈ {info, success, warning, danger} and audience (role or individual) via `POST /api/notifications`.", "M", "Test"],
              ["FR-NTF-02", "support audiences: `all`, `admin`, `driver`, `parent`, or a single `recipientId`; a null recipient with role `all` is a global broadcast.", "M", "Test"],
              ["FR-NTF-03", "return to each user the latest 50 notifications visible to them — global broadcasts, their role's broadcasts and their personal notifications — newest first.", "H", "Test"],
              ["FR-NTF-04", "allow any authenticated user to mark a notification as read via `PUT /api/notifications/:id/read`, persisting `isRead`.", "M", "Test"],
              ["FR-NTF-05", "generate system notifications automatically for trip commencement (role all, info) and emergency SOS (role admin, danger) with `relatedTripId` set.", "H", "Test"],
              ["FR-NTF-06", "render severity styling consistently: info (blue), success (green), warning (amber), danger (red) across admin and parent notification pages.", "L", "Inspect"],
              ["FR-NTF-07", "provide parents and admins dedicated notification pages with unread indicators and mark-as-read actions.", "M", "Demo"],
              ["FR-NTF-08", "persist system-generated notifications with `relatedTripId` so every trip alert can be traced back to its originating trip record.", "M", "Test"],
          ],
          widths=W)

    # ----------------------------------------------------------------- 3.12
    h2("3.12 Emergency SOS (FR-SOS)")
    p("The SOS feature is the product's safety-critical path. A driver in distress raises an alert "
      "with a reason and live coordinates; the alert is persisted on the trip, written as a danger "
      "notification for admins, and broadcast in real time to the admin fleet room and the trip room.")
    figure("figures/fig_seq_sos.png", "Figure 3-4 — Emergency SOS dispatch sequence", 6.4)
    table("Table 3-12 — Emergency SOS requirements",
          HDR,
          [
              ["FR-SOS-01", "allow the owning driver to trigger SOS via `POST /api/trips/:id/sos` with an optional reason and coordinates; default the reason to 'Emergency Distress Signal' and coordinates to the trip's current location.", "H", "Test"],
              ["FR-SOS-02", "persist `Trip.emergencyAlert` = {isTriggered: true, reason, timestamp, coords} on every trigger.", "H", "Test"],
              ["FR-SOS-03", "create a danger-type notification addressed to role `admin`, titled 'EMERGENCY SOS ALERT', including the reason and coordinates in the message body.", "H", "Test"],
              ["FR-SOS-04", "broadcast `emergency_sos_broadcast` over Socket.IO to `admin_fleet_room` and the trip room, carrying tripId, van plate, driver name, reason, coordinates and time.", "H", "Test"],
              ["FR-SOS-05", "provide the driver a dedicated SOS page with a single large trigger button, a reason selector and a confirmation step to prevent accidental activation.", "H", "Demo"],
              ["FR-SOS-06", "surface incoming SOS alerts on the admin console as a high-priority banner/card with van, driver, reason, time and a map location, persisting until acknowledged.", "H", "Demo"],
          ],
          widths=W)
    h3("3.12.1 Safety Rules")
    bullets([
        "BR-E1: The REST path is authoritative — SOS shall succeed even when the socket connection is down (durability over real-time).",
        "BR-E2: SOS does not alter trip status; the trip remains In Progress/Paused so tracking continues during the emergency.",
        "BR-E3: Repeated triggers update the alert timestamp and coordinates (latest position wins).",
        "BR-E4: The admin response procedure (call driver via the displayed phone number, dispatch assistance) is operational; the system provides the tel: link and coordinates.",
    ])

    # ----------------------------------------------------------------- 3.13
    h2("3.13 Parent Portal Features (FR-PRT)")
    p("The parent portal answers one question — *where is my child's van and has my child boarded?* — "
      "with minimum friction. All data is scoped to the parent's linked children.")
    table("Table 3-13 — Parent portal requirements",
          HDR,
          [
              ["FR-PRT-01", "provide a child switcher on the dashboard and tracking pages listing only the parent's linked children, with photo, class and current status.", "H", "Demo"],
              ["FR-PRT-02", "render a live tracking map for the selected child showing the van's live position, the child's pickup stop highlighted, the route polyline and the school destination.", "H", "Demo"],
              ["FR-PRT-03", "display the six-stage milestone timeline (Waiting for Pickup → Van Approaching → Picked Up → On The Way → Arrived at School → Dropped Off) with completed stages visually checked, plus the Absent state when applicable.", "H", "Demo"],
              ["FR-PRT-04", "display a driver contact card with name, phone and a tap-to-call (`tel:`) action for the van's assigned driver.", "M", "Demo"],
              ["FR-PRT-05", "provide a My Children page with each child's profile, pickup address, expected pickup time, van plate and current status.", "M", "Demo"],
              ["FR-PRT-06", "provide a trip history page for the children's van showing recent trips with date, start/end times and status.", "M", "Demo"],
              ["FR-PRT-07", "update the child's status and van position live via the trip socket room, falling back to scoped REST queries on load and reconnect.", "H", "Test"],
          ],
          widths=W)

    # ----------------------------------------------------------------- 3.14
    h2("3.14 Driver Cockpit Features (FR-CPT)")
    table("Table 3-14 — Driver cockpit requirements",
          HDR,
          [
              ["FR-CPT-01", "provide one-touch trip controls (Start / Pause / Resume / End) on the Active Trip page, reflecting the current trip state.", "H", "Demo"],
              ["FR-CPT-02", "display a live broadcast status panel: tracking source label, pulsing activity indicator, accuracy, speed and last-update time.", "M", "Demo"],
              ["FR-CPT-03", "provide a My Students roster ordered by pickup sequence with each student's stop, expected time and current status.", "H", "Demo"],
              ["FR-CPT-04", "allow one-tap attendance marking per student directly from the roster (Picked Up / Dropped Off / Absent).", "H", "Demo"],
              ["FR-CPT-05", "keep the SOS entry point reachable within one navigation step from every cockpit screen.", "H", "Inspect"],
              ["FR-CPT-06", "display a persistent guidance notice that the browser tab must remain open for GPS broadcasting during the run.", "M", "Inspect"],
              ["FR-CPT-07", "swap cockpit control labels and colours immediately to reflect trip-state changes (Start ↔ Resume ↔ Stop Tracking & End Trip) without a page reload.", "M", "Demo"],
          ],
          widths=W)

    # ----------------------------------------------------------------- 3.15
    h2("3.15 Reports and Exports (FR-RPT)")
    table("Table 3-15 — Reporting requirements",
          HDR,
          [
              ["FR-RPT-01", "show admin report KPIs: weekly attendance rate, on-time route score and total distance logged for the period.", "M", "Demo"],
              ["FR-RPT-02", "render attendance-trend and trip-performance charts (Recharts) from trip and attendance data.", "M", "Demo"],
              ["FR-RPT-03", "list historical trips in a report table with date, trip id, van, driver, picked-up count, total students and status.", "M", "Demo"],
              ["FR-RPT-04", "export a master fleet report as CSV (`school_van_fleet_report.csv`) with one click.", "M", "Test"],
              ["FR-RPT-05", "provide a report-type selector (attendance / trips) that switches the displayed dataset.", "L", "Demo"],
          ],
          widths=W)

    # ----------------------------------------------------------------- 3.16
    h2("3.16 Settings and Profiles (FR-SET)")
    table("Table 3-16 — Settings requirements",
          HDR,
          [
              ["FR-SET-01", "provide an admin settings screen for school identity: institution name, dispatch hotline, transport email and main-gate address.", "M", "Demo"],
              ["FR-SET-02", "expose a GPS transmit-interval preference (seconds) and an automatic geofence-alert toggle in settings; the geofence engine itself is deferred (Release 2).", "L", "Inspect"],
              ["FR-SET-03", "allow the admin to change their password from settings using the verified current-password flow (FR-AUTH-07).", "M", "Demo"],
              ["FR-SET-04", "allow drivers and parents to view and edit their own profile contact fields (phone, address, photo URL) from their profile pages.", "M", "Demo"],
              ["FR-SET-05", "persist settings and profile edits through the corresponding API endpoints and reflect them immediately in the UI.", "M", "Test"],
              ["FR-SET-06", "show explicit save-confirmation feedback (toast) after every settings or profile mutation, success or failure.", "L", "Demo"],
          ],
          widths=W)

    # ----------------------------------------------------------------- 3.17
    h2("3.17 Demo GPS Simulator (FR-SIM)")
    p("The simulator makes the system demonstrable on any desktop without a moving vehicle — a core "
      "FYP evaluation requirement. It feeds exactly the same emission pipeline as real GPS, so all "
      "downstream behaviour (broadcast, persistence, maps) is exercised identically.")
    table("Table 3-17 — Simulator requirements",
          HDR,
          [
              ["FR-SIM-01", "provide a toggle on the Active Trip page to switch between Device GPS and the Ghotki–Adilpur demo simulator at any time.", "M", "Demo"],
              ["FR-SIM-02", "advance a virtual van along the seeded 12-point route polyline every 3.5 seconds, applying ±0.0001° jitter so movement looks natural.", "M", "Demo"],
              ["FR-SIM-03", "generate realistic telemetry while simulating: speed 35–47 km/h, accuracy 4 m, heading rotating by 15° per tick.", "L", "Demo"],
              ["FR-SIM-04", "emit simulated fixes through the identical `driver_location_update` socket path used by real GPS (no separate demo channel).", "H", "Test"],
              ["FR-SIM-05", "offer the simulator automatically inside the GPS-error notice when device geolocation fails or is denied.", "M", "Demo"],
          ],
          widths=W)

    # ----------------------------------------------------------------- 3.18
    h2("3.18 Public Website (FR-PUB)")
    table("Table 3-18 — Public website requirements",
          HDR,
          [
              ["FR-PUB-01", "serve a landing page at `/` presenting the product value proposition, route highlight and login call-to-action.", "L", "Demo"],
              ["FR-PUB-02", "serve an About page describing the school context and project purpose.", "L", "Inspect"],
              ["FR-PUB-03", "serve a Features page enumerating the three portals and safety capabilities.", "L", "Inspect"],
              ["FR-PUB-04", "serve a Contact page with the school's transport contact details.", "L", "Inspect"],
              ["FR-PUB-05", "serve a friendly 404 page for unknown routes with navigation back to the landing page.", "L", "Demo"],
          ],
          widths=W)
    h2("3.19 Requirements Summary Statistics")
    table("Table 3-19 — Functional requirement counts by module",
          ["Module", "Count", "Module", "Count", "Module", "Count"],
          [
              ["FR-AUTH", "13", "FR-RTE", "8", "FR-PRT", "7"],
              ["FR-DASH", "6", "FR-TRP", "11", "FR-CPT", "7"],
              ["FR-STU", "11", "FR-LOC", "11", "FR-RPT", "5"],
              ["FR-DRV", "7", "FR-ATT", "10", "FR-SET", "6"],
              ["FR-PAR", "6", "FR-NTF", "8", "FR-SIM", "5"],
              ["FR-VAN", "8", "FR-SOS", "6", "FR-PUB", "5"],
          ],
          widths=[0.17, 0.16, 0.17, 0.16, 0.17, 0.17])
    p("**Total: 140 functional requirements.** Safety/security-critical modules (AUTH, TRP, LOC, ATT, "
      "SOS) account for 51 requirements, all priority High for their core statements. Every FR is "
      "linked to at least one use case (Chapter 4) and one verification item (Chapter 9); see the "
      "traceability matrix in Section 9.3.")
    note("End of functional requirements. Release 1.0 comprises 140 numbered FR statements across 18 "
         "modules, verified by the programme in Chapter 9.")
