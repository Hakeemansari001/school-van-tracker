"""Chapter 8 — Deployment and operational requirements."""
from dsl import h1, h2, h3, p, bullets, numbers, table, figure, note, pagebreak


def chapter8():
    h1("8. Deployment and Operational Requirements")
    h2("8.1 Environments")
    table("Table 8-1 — Environment definitions",
          ["Environment", "Frontend", "Backend", "Database", "Purpose"],
          [
              ["Development (lab)", "Vite dev server :5173", "node --watch server.js :5000", "Local mongod :27017", "Coding, viva demo, integration tests"],
              ["Production", "Vercel static build (HTTPS)", "Node host :5000 behind TLS (HTTPS/WSS)", "MongoDB Atlas (TLS)", "Live school operation"],
          ],
          widths=[0.16, 0.22, 0.24, 0.20, 0.18])
    figure("figures/fig_deployment.png", "Figure 8-1 — Deployment diagram (production topology)", 6.4)

    h2("8.2 Configuration Contract")
    p("All configuration is supplied through environment variables; no secret is committed. The "
      "`.env.example` files document the contract and shall be kept in sync with code.")
    table("Table 8-2 — Backend environment variables",
          ["Variable", "Example / default", "Meaning"],
          [
              ["PORT", "5000", "HTTP + Socket.IO listen port"],
              ["NODE_ENV", "development | production", "Enables morgan logging & stack traces in dev only"],
              ["MONGO_URI", "mongodb://127.0.0.1:27017/school_van_tracker", "Database connection string (Atlas URI in prod)"],
              ["JWT_SECRET", "(secret, required in prod)", "HS256 signing key; rotate on compromise"],
              ["JWT_EXPIRES_IN", "7d", "Token lifetime"],
              ["CLIENT_URL", "http://localhost:5173", "Frontend origin for production CORS restriction"],
          ],
          widths=[0.20, 0.42, 0.38])
    table("Table 8-3 — Frontend environment variables (build-time)",
          ["Variable", "Example", "Meaning"],
          [
              ["VITE_API_URL", "http://localhost:5000/api", "REST base URL baked into the bundle"],
              ["VITE_SOCKET_URL", "http://localhost:5000", "Socket.IO origin baked into the bundle"],
          ],
          widths=[0.20, 0.42, 0.38])
    note("Because Vite variables are baked at build time, a production build must be rebuilt whenever "
         "the API origin changes. Browser-facing code shall never hard-code localhost in production "
         "bundles (NFR-SEC-06, deployment checklist 8.5).")

    h2("8.3 Installation and Run Procedures")
    h3("8.3.1 Laboratory / Development Setup")
    numbers([
        "Install Node.js ≥ 18 and MongoDB ≥ 6 (or obtain an Atlas URI).",
        "Clone the repository and open it in VS Code.",
        "Backend: `cd backend && npm install`.",
        "Create `backend/.env` from `.env.example` (set MONGO_URI, JWT_SECRET).",
        "Seed: `npm run seed` — creates the deterministic Ghotki→Adilpur dataset (destructive).",
        "Run: `npm run dev` — API on :5000, sockets ready.",
        "Frontend: `cd frontend && npm install`, create `.env` from `.env.example`, then `npm run dev` — SPA on :5173.",
        "Verify: open :5173, log in with each demo role (Table D-1), run the demo simulator, observe parent/admin maps.",
        "Optional: `node utils/testApi.js` — executes the 10-test integration suite against the running API.",
    ])
    p("Windows convenience scripts `run_project.bat` (starts both servers) and `seed_database.bat` "
      "(reseeds) wrap the same steps for lab machines. Root npm scripts (`npm run backend`, "
      "`npm run frontend`, `npm run seed`, `npm run test:api`, `npm run build:frontend`) provide "
      "platform-neutral equivalents.")
    h3("8.3.2 Production Deployment")
    numbers([
        "Provision MongoDB Atlas; load master data via admin UI (never the destructive seed).",
        "Deploy the backend to a Node host with TLS termination; set NODE_ENV=production, strong JWT_SECRET, Atlas MONGO_URI and CLIENT_URL.",
        "Restrict CORS to the frontend origin (NFR-SEC-08) and run under a process manager with auto-restart (NFR-REL-06).",
        "Build the frontend with production VITE_API_URL / VITE_SOCKET_URL; deploy `frontend/dist` to Vercel (SPA rewrite configured in vercel.json).",
        "Verify HTTPS/WSS end-to-end, geolocation permission on the driver device, and `/api/health` through the public origin.",
        "Create real admin/driver/parent accounts; change all demo passwords; deactivate demo accounts.",
    ])

    h2("8.4 Seeding and Demonstration Data Policy")
    bullets([
        "The seed script **drops the database** before recreating it; it shall only be used on lab/eval databases, never production (warning printed in script output).",
        "Seed content is normative for evaluation: accounts, vans, route, students and the active trip are listed in Appendix D.",
        "Demo credentials (Admin@123 / Driver@123 / Parent@123) are public in the README and shall be disabled or rotated before go-live.",
        "The simulator (3.17) provides movement without a vehicle; examiners can evaluate the entire real-time pipeline from one desktop with three browser sessions (admin, driver, parent).",
    ])

    h2("8.5 Operational Constraints and Checklist")
    table("Table 8-4 — Go-live checklist",
          ["#", "Check", "Requirement link"],
          [
              ["1", "HTTPS on frontend and API; WSS upgrades working", "NFR-SEC-06, CI-2"],
              ["2", "CORS restricted to frontend origin", "NFR-SEC-08"],
              ["3", "Strong JWT_SECRET; demo accounts deactivated", "NFR-SEC-02, 8.4"],
              ["4", "Driver device: geolocation permission granted, tab kept open during runs", "ASM-1, FR-CPT-06"],
              ["5", "Assignments complete: every operating driver has van + route", "FR-TRP-01, ASM-8"],
              ["6", "Guardian consent recorded; contacts verified", "NFR-LEG-02, ASM-5"],
              ["7", "Health endpoint monitored; process auto-restart configured", "NFR-REL-06"],
              ["8", "Backup routine scheduled (Atlas snapshots / mongodump)", "8.6"],
              ["9", "OSM attribution visible on all maps", "NFR-LEG-03"],
              ["10", "Morning-run acceptance narrative rehearsed end-to-end", "9.6"],
          ],
          widths=[0.06, 0.62, 0.32])

    h2("8.6 Backup, Recovery and Monitoring")
    bullets([
        "**Backup:** daily Atlas automated snapshots (production) or `mongodump` before any lab reseed; retention ≥ 30 days.",
        "**Recovery:** restore latest snapshot; trips/attendance/notifications are durable, so an API restart loses no committed data; in-flight telemetry resumes from the next fix.",
        "**Monitoring:** `/api/health` polled by the host/uptime service; server logs capture socket connections, telemetry DB errors and SOS events; morgan request logs in development.",
        "**Clock discipline:** hosts run NTP (ASM-10); attendance and telemetry timestamps derive from the server clock.",
        "**Capacity review:** revisit Location growth (Table 6-11) each term; enable archival when the trail exceeds storage budget (Appendix F).",
    ])

    h2("8.7 Future Release Apportioning")
    p("The following capabilities are intentionally deferred and shall not be tested for Release 1.0 "
      "acceptance: automatic geofence alerts (settings toggle already present), native mobile apps, "
      "SMS/push gateways, Urdu localisation, telemetry archival jobs, Redis-backed horizontal socket "
      "scaling, and multi-school tenancy. They are catalogued with rationale in Appendix F.")
