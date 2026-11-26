"""Chapter 7 — Non-functional requirements (quality attributes)."""
from dsl import h1, h2, h3, p, bullets, numbers, table, figure, note, pagebreak

W = [0.15, 0.61, 0.24]
HDR = ["ID", "Requirement (the system shall…)", "Metric / verification"]


def chapter7():
    h1("7. Quality Attributes — Non-Functional Requirements")
    p("Non-functional requirements (NFRs) constrain *how well* the system performs its functions. "
      "Each NFR is measurable; the metric column states the acceptance threshold and how it is "
      "verified. Thresholds are sized for the single-school deployment described in Chapter 2 and "
      "are re-baselined if the deployment scale changes (NFR-SCL).")

    h2("7.1 Performance (NFR-PERF)")
    table("Table 7-1 — Performance requirements", HDR,
          [
              ["NFR-PERF-01", "deliver REST responses for standard list/detail queries within 800 ms at the 95th percentile under a load of 50 concurrent users on the reference host.", "p95 ≤ 800 ms; load script"],
              ["NFR-PERF-02", "propagate a GPS fix from driver emission to parent/admin map update within 1 s end-to-end on a healthy connection (broadcast precedes persistence).", "≤ 1 s; timed demo"],
              ["NFR-PERF-03", "sustain telemetry ingestion of at least 10 fixes/second aggregate (≈25 vans at 4 s cadence) without dropped broadcasts.", "socket load test"],
              ["NFR-PERF-04", "render the initial tracking map (tiles, polyline, markers) within 3 s on a mid-range Android phone over 4G.", "≤ 3 s; device demo"],
              ["NFR-PERF-05", "return attendance and trip-history queries within 1 s for a full school day of records by using the declared indexes.", "≤ 1 s; seeded-day test"],
              ["NFR-PERF-06", "cap history responses at 300 trail points and notification feeds at 50 items to bound payload size (< 300 KB per response).", "response-size check"],
              ["NFR-PERF-07", "keep the production frontend bundle lean: initial JS ≤ 1.5 MB gzipped, with map libraries loaded once per session.", "build-size inspection"],
              ["NFR-PERF-08", "start the API server and connect to MongoDB within 10 s on the reference host.", "startup log timing"],
          ], widths=W)

    h2("7.2 Safety (NFR-SAF)")
    table("Table 7-2 — Safety requirements", HDR,
          [
              ["NFR-SAF-01", "make the SOS trigger reachable in ≤ 2 taps from any cockpit screen and complete dispatch in ≤ 2 s on a healthy connection.", "timed demo"],
              ["NFR-SAF-02", "persist SOS through the REST path even when the socket is disconnected (durability over liveness).", "fault-injection test"],
              ["NFR-SAF-03", "require an explicit confirmation step before SOS dispatch to prevent accidental activation, without adding more than one extra tap.", "UI inspection"],
              ["NFR-SAF-04", "avoid driver distraction: no cockpit flow shall require text entry while a trip is active; attendance and trip controls are single-tap.", "UI inspection"],
              ["NFR-SAF-05", "never present stale position as live: maps shall label the last-update time, and stale data (> 60 s) shall be visually distinguishable.", "demo with paused stream"],
              ["NFR-SAF-06", "preserve the custody chain: pickup and dropoff timestamps shall be recorded server-side and be immutable once set (pickup) for the day.", "attendance test"],
          ], widths=W)

    h2("7.3 Security and Privacy (NFR-SEC)")
    table("Table 7-3 — Security requirements", HDR,
          [
              ["NFR-SEC-01", "store passwords only as bcrypt hashes (cost 10) and exclude them from all default query projections.", "code inspection + test"],
              ["NFR-SEC-02", "sign JWTs with a secret supplied via environment variable (HS256) and expire them after at most 7 days; reject tampered/expired tokens with 401.", "token tests"],
              ["NFR-SEC-03", "enforce RBAC server-side on every protected endpoint (Appendix A matrix); client-side guards are convenience only.", "API test suite"],
              ["NFR-SEC-04", "enforce ownership checks: drivers act only on their own trips/telemetry; parents read only their linked children (403 otherwise).", "negative tests"],
              ["NFR-SEC-05", "never expose another family's children, contacts or coordinates to a parent through any endpoint or socket room.", "privacy test TC-07"],
              ["NFR-SEC-06", "serve production traffic over HTTPS/WSS only; Geolocation is requested solely on secure origins (or localhost).", "deployment inspection"],
              ["NFR-SEC-07", "return generic authentication errors and suppress stack traces in production (`NODE_ENV=production`).", "error-model test"],
              ["NFR-SEC-08", "restrict CORS to the configured frontend origin in production (permissive CORS is demo-only) before go-live.", "config inspection"],
              ["NFR-SEC-09", "keep secrets (.env) out of version control; commit only `.env.example` placeholders.", "repo inspection"],
              ["NFR-SEC-10", "validate and sanitise all inputs via Mongoose validators and explicit controller checks; invalid ObjectIds shall not crash the API.", "fuzz/negative tests"],
          ], widths=W)
    p("**Authorisation model.** Three roles with strictly ordered visibility: admin ⊃ driver ⊃ parent. "
      "The complete endpoint-by-role permission matrix is normative in Appendix A; the socket rooms "
      "provide the equivalent isolation for real-time data (trip rooms are joinable only for the "
      "relevant van's stakeholders; the fleet room is admin-only by convention of the console).")

    h2("7.4 Reliability and Availability (NFR-REL)")
    table("Table 7-4 — Reliability requirements", HDR,
          [
              ["NFR-REL-01", "achieve ≥ 99% availability during school transit windows (06:30–09:00, 12:00–15:00 PKT) measured monthly for the hosted deployment.", "uptime monitor"],
              ["NFR-REL-02", "reconnect the socket automatically (10 attempts, 2 s backoff) and restore map state via REST latest/history after reconnection.", "disconnect demo"],
              ["NFR-REL-03", "degrade gracefully on GPS loss: show the last known position with timestamp and an actionable error notice; never crash the cockpit.", "fault-injection demo"],
              ["NFR-REL-04", "keep telemetry broadcast alive even if database persistence fails (log the failure, continue broadcasting).", "fault-injection test"],
              ["NFR-REL-05", "make attendance marking idempotent per day so retries after network loss cannot create duplicates.", "retry test"],
              ["NFR-REL-06", "expose `/api/health` for liveness monitoring and restart the process automatically under a process manager in production.", "ops inspection"],
          ], widths=W)

    h2("7.5 Usability (NFR-USA)")
    table("Table 7-5 — Usability requirements", HDR,
          [
              ["NFR-USA-01", "enable a first-time parent to reach the live map for their child in ≤ 3 taps from login without training.", "task-based UAT"],
              ["NFR-USA-02", "enable a driver to start a trip and begin broadcasting in ≤ 2 taps from the dashboard.", "task-based UAT"],
              ["NFR-USA-03", "keep all primary touch targets ≥ 44×44 px and body text ≥ 12 px on mobile layouts.", "UI inspection"],
              ["NFR-USA-04", "present consistent colour semantics (Table in 5.1.1) and iconography (Lucide) across all portals.", "UI inspection"],
              ["NFR-USA-05", "provide immediate toast feedback for every mutation and confirmation dialogs for every deletion.", "UI inspection"],
              ["NFR-USA-06", "render meaningful empty states and error notices with a next action (retry, simulator, contact admin).", "UI inspection"],
          ], widths=W)

    h2("7.6 Maintainability and Supportability (NFR-MNT)")
    table("Table 7-6 — Maintainability requirements", HDR,
          [
              ["NFR-MNT-01", "keep the backend in MVC layers (routes/controllers/models/middleware) with one controller per resource.", "code inspection"],
              ["NFR-MNT-02", "pass the frontend linter (oxlint) with zero errors in CI/pre-release checks.", "lint run"],
              ["NFR-MNT-03", "provide the deterministic seed and the 10-test integration suite so any evaluator can reproduce a working system in ≤ 10 minutes.", "timed setup demo"],
              ["NFR-MNT-04", "document every environment variable in `.env.example` files and in Chapter 8 of this SRS.", "inspection"],
              ["NFR-MNT-05", "log requests in development (morgan) and socket connect/disconnect events for diagnosability.", "log inspection"],
          ], widths=W)

    h2("7.7 Portability and Compatibility (NFR-POR)")
    table("Table 7-7 — Compatibility matrix", 
          ["Platform", "Minimum", "Required capability"],
          [
              ["Chrome / Edge (desktop & Android)", "last 2 major versions", "Full: maps, sockets, geolocation, simulator"],
              ["Firefox (desktop & Android)", "last 2 major versions", "Full"],
              ["Safari (iOS)", "15+", "Full; geolocation permission prompt honoured"],
              ["Node.js (server)", "18 LTS", "ES modules, WebSocket server"],
              ["MongoDB", "6.x", "Indexes, aggregation-free queries used"],
              ["Static hosting", "Vercel or equivalent", "SPA rewrite support"],
          ],
          widths=[0.34, 0.24, 0.42])
    p("NFR-POR-01: the application shall run unmodified on Windows, macOS and Linux development "
      "machines (npm scripts are platform-neutral; .bat helpers are conveniences for Windows labs). "
      "NFR-POR-02: no browser plugin, app-store install or native wrapper shall be required.")

    h2("7.8 Scalability (NFR-SCL)")
    table("Table 7-8 — Scalability requirements", HDR,
          [
              ["NFR-SCL-01", "support growth to 10 vans, 20 routes and 1,000 students without schema changes (indexes and scoping already in place).", "seeded scale test"],
              ["NFR-SCL-02", "support 200 concurrent socket viewers (parents + admin) on the reference host with ≤ 1 s broadcast latency.", "socket load test"],
              ["NFR-SCL-03", "keep room-based fan-out so telemetry traffic grows with viewers-per-trip, not with total users.", "architecture inspection"],
              ["NFR-SCL-04", "allow horizontal API scaling later by adding a Socket.IO Redis adapter and a shared MongoDB (stateless JWT already permits it).", "design analysis (R2)"],
          ], widths=W)

    h2("7.9 Legal, Privacy and Compliance (NFR-LEG)")
    table("Table 7-9 — Legal & privacy requirements", HDR,
          [
              ["NFR-LEG-01", "collect only data necessary for transport safety (child name/class, stop, guardian contact, journey status); no biometric or academic-record data.", "data-dictionary audit"],
              ["NFR-LEG-02", "obtain guardian consent at enrolment (school process) before creating a parent-linked student record; the admin form represents this consent.", "process inspection"],
              ["NFR-LEG-03", "display OpenStreetMap attribution on every map and respect the public tile usage policy (no bulk downloading).", "UI inspection"],
              ["NFR-LEG-04", "restrict children's location visibility to their linked guardians and the school admin/driver roles at all times.", "privacy tests"],
              ["NFR-LEG-05", " honour account deactivation immediately (isActive) as the operational erasure/access-removal mechanism for departing families.", "deactivation test"],
          ], widths=W)

    h2("7.10 Localisation (NFR-LOC)")
    bullets([
        "**NFR-LOC-01:** all operational times shall be interpreted and displayed in PKT (UTC+05:00); the server stores UTC Dates and the UI renders local clock strings.",
        "**NFR-LOC-02:** phone numbers shall be stored and displayed in Pakistani international format (+92 3XX XXXXXXX) and `tel:` links shall dial them unmodified.",
        "**NFR-LOC-03:** interface copy is English (school medium of instruction); Urdu localisation is a candidate enhancement (Appendix F) and shall not block Release 1.0.",
    ])
