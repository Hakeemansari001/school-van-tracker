"""Front matter, Chapter 1 (Introduction) and Chapter 2 (Overall Description)."""
from dsl import h1, h2, h3, p, bullets, numbers, table, figure, note, pagebreak


def front_matter():
    h1("Document Control")
    h2("Revision History")
    table("Table 0-1 — Revision history",
          ["Version", "Date", "Author", "Description of Change", "Status"],
          [
              ["0.1", "2026-10-05", "FYP Team", "Initial draft: scope, actors, feature inventory", "Draft"],
              ["0.2", "2026-10-19", "FYP Team", "Functional requirements FR-AUTH … FR-RTE added", "Draft"],
              ["0.3", "2026-11-02", "FYP Team", "Real-time telemetry, SOS and attendance requirements added", "Draft"],
              ["0.4", "2026-11-12", "FYP Team", "Data dictionary and API catalogue aligned with implementation", "Review"],
              ["0.9", "2026-11-20", "FYP Team", "Traceability matrix, test cases and acceptance criteria added", "Review"],
              ["1.0", "2026-11-26", "FYP Team", "Baseline release approved for FYP evaluation", "Approved"],
          ],
          widths=[0.10, 0.14, 0.16, 0.44, 0.16])
    h2("Approval and Sign-off")
    p("This Software Requirements Specification (SRS) becomes the controlled baseline for the School Van "
      "Tracker System once signed by the parties below. Any change to a baselined requirement shall be "
      "processed through the change-control procedure described in Section 1.3.4.")
    table("Table 0-2 — Approval signatures",
          ["Role", "Name", "Signature", "Date"],
          [
              ["Project Supervisor", "________________________", "____________", "__________"],
              ["School Transport Manager (Customer)", "________________________", "____________", "__________"],
              ["Team Lead (Development)", "________________________", "____________", "__________"],
              ["Quality Assurance Lead", "________________________", "____________", "__________"],
          ],
          widths=[0.34, 0.30, 0.20, 0.16])
    h2("Distribution List")
    table("Table 0-3 — Controlled copies",
          ["Copy No.", "Holder", "Purpose"],
          [
              ["01", "Project Supervisor", "Academic evaluation and supervision"],
              ["02", "Jeejal Aman Public Higher Secondary School — Transport Office", "Customer acceptance and operations"],
              ["03", "Development Team Repository (docs/)", "Implementation reference (this document)"],
              ["04", "External Examiner / Viva Panel", "Final-year project assessment"],
          ],
          widths=[0.12, 0.48, 0.40])
    h2("Document Maintenance")
    p("The source of this specification is maintained in the project repository under **docs/** together "
      "with the build scripts that regenerate the PDF and DOCX editions. Requirement identifiers are "
      "permanent: when a requirement is removed it is marked *obsolete* rather than re-numbered, so that "
      "existing test cases and traceability links remain valid.")


def chapter1():
    h1("1. Introduction")
    h2("1.1 Purpose")
    p("The purpose of this document is to specify, completely and unambiguously, the software requirements "
      "for the **School Van Tracker System (SVTS)** — a full-stack MERN (MongoDB, Express.js, React.js, "
      "Node.js) web application that digitalises the school transport operation of **Jeejal Aman Public "
      "Higher Secondary School, Bhittai Abad, Ghotki, Sindh, Pakistan**, with its flagship route running "
      "between the school campus in Ghotki and the town of **Adilpur**.")
    p("The system allows the school administration to manage vans, drivers, routes and enrolled students; "
      "allows van drivers to run trips, broadcast their live GPS position, mark student boarding "
      "attendance and raise emergency SOS alerts; and allows parents to watch their child's van move on a "
      "live OpenStreetMap map, follow a milestone timeline of the child's journey, and receive "
      "announcements from the school. This SRS defines the functional behaviour, external interfaces, "
      "data requirements, quality attributes and constraints that the delivered system shall satisfy, "
      "and it provides the verification basis (test cases and traceability) for the final-year project "
      "(FYP) evaluation.")
    p("This document is the single contractual reference between the customer (the school transport "
      "office) and the development team. Design decisions, database schemas and API contracts recorded "
      "here are traceable to the implemented codebase in the same repository, which makes the document "
      "suitable both as an academic SRS deliverable and as a living operations reference.")

    h2("1.2 Product Scope")
    p("The product is identified as **School Van Tracker System, version 1.0**. It is a browser-based, "
      "responsive, three-portal application (Admin Control Desk, Driver Mobile Cockpit, Parent Family "
      "Portal) supported by a REST API and a Socket.IO real-time gateway over a shared MongoDB database.")
    h3("1.2.1 Business Objectives")
    numbers([
        "**Child safety:** give parents and the school continuous visibility of every van during pickup and drop-off runs, and provide a one-touch emergency channel for drivers.",
        "**Operational control:** replace paper registers and phone-call chains with digital fleet, route, driver, student and attendance records.",
        "**Trust and transparency:** show parents an evidence-based journey timeline (waiting → picked up → arrived → dropped off) instead of verbal assurances.",
        "**Zero recurring cost:** operate entirely on free technology — OpenStreetMap tiles, browser geolocation, open-source libraries — so the school pays no per-vehicle tracking fee.",
        "**Accountability:** keep auditable attendance, trip and telemetry history that the administration can export as CSV reports.",
    ])
    h3("1.2.2 In Scope (Release 1.0)")
    bullets([
        "Role-based authentication (admin, driver, parent) with JWT sessions and bcrypt password hashing.",
        "Administrative CRUD management of students, drivers, parents, vans and routes with pickup stops.",
        "Trip lifecycle control by drivers: start, pause, resume and end, with one active trip per driver.",
        "Real-time GPS telemetry from the driver's browser to parents and the admin fleet radar over Socket.IO, with MongoDB persistence and a REST fallback channel.",
        "Student boarding attendance (Picked Up / Dropped Off / Absent / Waiting) with daily records and CSV export.",
        "Emergency SOS dispatch from the driver cockpit to the admin console with live coordinates.",
        "Announcement notifications targeted by role or individual, with read tracking.",
        "Parent live tracking with multi-child switching, milestone timeline and direct driver-call card.",
        "Reports dashboard with attendance and trip-performance charts and master CSV export.",
        "A built-in demo GPS simulator that drives the real Ghotki → Adilpur corridor for laboratory demonstration without a moving vehicle.",
        "Public information pages (landing, features, about, contact) and a role-aware login screen.",
    ])
    h3("1.2.3 Out of Scope (Release 1.0)")
    bullets([
        "Native Android/iOS applications — the product is a responsive web app only.",
        "Dedicated hardware GPS trackers installed in vehicles; position comes from the driver's smartphone browser.",
        "SMS / email / push-notification gateways; in-app notifications only.",
        "Fee billing, payroll, fuel accounting or route optimisation engines.",
        "Automated geofence entry/exit alerts (a settings toggle exists, but the alert engine is deferred to Release 2).",
        "Multi-school tenancy; the deployment serves one school with multiple vans and routes.",
        "Offline-first operation or background tracking when the driver's browser tab is closed.",
    ])
    note("Scope boundary rule: any capability not listed in Section 1.2.2 is excluded from the Release 1.0 "
         "acceptance baseline. Section 8.6 and Appendix F record candidate enhancements for later releases.")

    h2("1.3 Document Conventions")
    h3("1.3.1 Requirement Identification")
    p("Every requirement carries a permanent identifier of the form **PREFIX-NN**, where the prefix "
      "denotes the module and NN is a two-digit sequence. Identifiers are used consistently in the "
      "traceability matrix (Section 9.3) and test catalogue (Section 9.5).")
    table("Table 1-1 — Requirement identifier prefixes",
          ["Prefix", "Domain", "Prefix", "Domain"],
          [
              ["FR-AUTH", "Authentication & accounts", "FR-ATT", "Attendance"],
              ["FR-DASH", "Dashboards & KPIs", "FR-NTF", "Notifications"],
              ["FR-STU", "Student management", "FR-SOS", "Emergency SOS"],
              ["FR-DRV", "Driver management", "FR-PRT", "Parent portal"],
              ["FR-PAR", "Parent management", "FR-CPT", "Driver cockpit"],
              ["FR-VAN", "Van / fleet management", "FR-RPT", "Reports & exports"],
              ["FR-RTE", "Routes & stops", "FR-SET", "Settings & profiles"],
              ["FR-TRP", "Trip lifecycle", "FR-SIM", "Demo GPS simulator"],
              ["FR-LOC", "Live location & telemetry", "FR-PUB", "Public website"],
              ["NFR-*", "Quality attributes (PERF, SEC, REL, USA, MNT, POR, SCL, LEG, LOC)", "UC-NN / TC-NN", "Use cases / test cases"],
          ],
          widths=[0.14, 0.36, 0.14, 0.36])
    h3("1.3.2 Keyword Semantics")
    p("The key words **shall**, **should** and **may** are interpreted as follows: *shall* introduces a "
      "mandatory requirement that is verified before acceptance; *should* introduces a strongly "
      "recommended behaviour whose omission must be justified; *may* introduces an optional convenience. "
      "All numbered FR and NFR statements are *shall* statements unless explicitly marked otherwise.")
    h3("1.3.3 Priority Scheme")
    table("Table 1-2 — Requirement priorities",
          ["Priority", "Meaning", "Acceptance rule"],
          [
              ["High (H)", "Core to safety, security or the primary tracking workflow", "Must pass 100% of linked test cases"],
              ["Medium (M)", "Important operational convenience", "Must be implemented; minor defects may be waived by the customer"],
              ["Low (L)", "Cosmetic or demonstrational aid", "Best effort within the release schedule"],
          ],
          widths=[0.14, 0.46, 0.40])
    h3("1.3.4 Change Control")
    p("Changes to this baseline are requested in writing to the team lead, impact-analysed against the "
      "traceability matrix, approved by the supervisor and the customer, and recorded in the revision "
      "history (Table 0-1). Requirement text is never edited silently after baseline approval.")
    h3("1.3.5 Typographic Conventions")
    p("API paths appear in monospace (for example `POST /api/trips/start`); database fields appear in "
      "monospace (for example `pickupOrder`); user-interface labels appear in bold (for example "
      "**Start Trip**). Times are Pakistan Standard Time (PKT, UTC+05:00) unless stated otherwise.")

    h2("1.4 Intended Audience and Reading Suggestions")
    table("Table 1-3 — Audience map",
          ["Reader", "Interest", "Recommended sections"],
          [
              ["Project supervisor / examiner", "Completeness, correctness, academic rigour", "1, 2, 3, 4, 9 and appendices"],
              ["School transport manager", "Operational behaviour and safety", "1.2, 2.3, 3.8–3.13, 7.2, 9.6"],
              ["Developers", "Exact behaviour, APIs, data contracts", "3, 5, 6, Appendices A–C"],
              ["Testers / QA", "Verifiable statements and coverage", "3, 7, 9, Appendix E"],
              ["Parents / drivers (user representatives)", "Portal behaviour and privacy", "2.3, 3.13–3.14, 7.3, 7.9"],
          ],
          widths=[0.26, 0.34, 0.40])
    p("The document follows a hybrid of **IEEE Std 830-1998** and **ISO/IEC/IEEE 29148:2018** structure: "
      "Chapter 2 gives the overall description, Chapter 3 the specific functional requirements, Chapter 4 "
      "the use-case model, Chapters 5–7 the interface, data and quality requirements, Chapter 8 the "
      "operational requirements, and Chapter 9 the verification provisions.")

    h2("1.5 Definitions, Acronyms and Abbreviations")
    table("Table 1-4 — Glossary (part 1 of 2)",
          ["Term", "Definition"],
          [
              ["SVTS", "School Van Tracker System — the product specified by this document."],
              ["MERN", "MongoDB, Express.js, React.js, Node.js — the four-tier JavaScript technology stack."],
              ["SRS", "Software Requirements Specification (this document)."],
              ["FYP", "Final Year Project — the academic capstone under which the system is developed."],
              ["SPA", "Single-Page Application; the React frontend loads once and routes client-side."],
              ["REST", "Representational State Transfer; the JSON-over-HTTP API style used by the backend."],
              ["JWT", "JSON Web Token; signed token carrying the user id, sent as an HTTP Bearer header."],
              ["RBAC", "Role-Based Access Control; permissions granted by role (admin / driver / parent)."],
              ["ODM", "Object Document Mapper; Mongoose maps MongoDB documents to JavaScript models."],
              ["Socket.IO", "WebSocket library with polling fallback used for real-time telemetry."],
              ["WSS / WS", "WebSocket Secure / WebSocket protocol channels."],
              ["GPS", "Global Positioning System; here obtained through the browser Geolocation API."],
              ["Telemetry", "A timestamped position report: latitude, longitude, speed, heading, accuracy."],
              ["OSM", "OpenStreetMap — the free, community-built map whose tiles the system displays."],
              ["Leaflet", "Open-source JavaScript map library (React-Leaflet bindings in the frontend)."],
              ["Trip", "One execution of a route by a van and driver, from start to completion."],
              ["Waypoint / Stop", "A named pickup point on a route with coordinates and a scheduled time."],
              ["Milestone", "A stage of a student's journey shown in the parent timeline (six stages)."],
              ["SOS", "Emergency distress signal raised by a driver, broadcast to the admin console."],
              ["Fleet radar", "The admin live map showing every active van simultaneously."],
              ["Cockpit", "The driver portal, optimised for one-handed smartphone use."],
          ],
          widths=[0.20, 0.80])
    table("Table 1-5 — Glossary (part 2 of 2)",
          ["Term", "Definition"],
          [
              ["Geofencing", "Detecting entry/exit of a virtual geographic boundary (deferred feature)."],
              ["watchPosition", "HTML5 Geolocation method that continuously reports device position."],
              ["Simulator (Demo Mode)", "Built-in generator that moves a virtual van along the seeded route."],
              ["Seed data", "Deterministic demonstration dataset created by `npm run seed`."],
              ["Atlas", "MongoDB Atlas — the managed cloud database service (deployment option)."],
              ["Vercel", "Cloud platform hosting the built React frontend as a static SPA."],
              ["Vite", "Frontend build tool and development server used by the React application."],
              ["Tailwind CSS", "Utility-first CSS framework used for all interface styling."],
              ["PKT", "Pakistan Standard Time, UTC+05:00 — the operational timezone."],
              ["CSV", "Comma-Separated Values export format for attendance and fleet reports."],
              ["KPI", "Key Performance Indicator card on a dashboard (e.g., Active Trips)."],
              ["CRUD", "Create, Read, Update, Delete — the four basic record operations."],
              ["UAT", "User Acceptance Testing performed by the customer before sign-off."],
              ["p95 latency", "The latency below which 95% of requests complete."],
              ["Bearer token", "HTTP `Authorization: Bearer <jwt>` authentication scheme."],
              ["Room (Socket.IO)", "Named broadcast group: `trip_<tripId>` or `admin_fleet_room`."],
              ["Upsert", "Update-if-exists, insert-if-not — used for daily attendance records."],
              ["HiAce / Coaster", "Toyota van models used by the school fleet in the seed dataset."],
          ],
          widths=[0.20, 0.80])

    h2("1.6 References")
    numbers([
        "IEEE Std 830-1998 — Recommended Practice for Software Requirements Specifications.",
        "ISO/IEC/IEEE 29148:2018 — Systems and software engineering — Life cycle processes — Requirements engineering.",
        "School Van Tracker System repository: `Hakeemansari001/school-van-tracker` (source of truth for behaviour).",
        "Project README.md — route definition, demo credentials, run instructions and evaluation highlights.",
        "W3C Geolocation API Specification — `navigator.geolocation.watchPosition` semantics and error codes.",
        "Socket.IO v4 protocol documentation — rooms, acknowledgements and transport fallback.",
        "OpenStreetMap tile usage policy — attribution and acceptable-use requirements.",
        "MongoDB 8.x and Mongoose 8.x documentation — schema types, indexes and population.",
        "RFC 7519 — JSON Web Token (JWT); RFC 6750 — Bearer Token Usage.",
        "RFC 9110 — HTTP Semantics (status codes used by the API error model).",
        "Express.js 4.x, React 19, React Router 7, Leaflet 1.9 official documentation.",
        "Live deployment: `https://frontend-ten-henna-83.vercel.app` (Vercel production build).",
    ])

    h2("1.7 Document Overview")
    table("Table 1-6 — Chapter map",
          ["Chapter", "Content", "Primary question answered"],
          [
              ["1", "Introduction", "Why does this document exist and how do I read it?"],
              ["2", "Overall description", "What is the product, who uses it, under which constraints?"],
              ["3", "Functional requirements", "Exactly what shall the system do (140 numbered FRs)?"],
              ["4", "Use-case model", "How do actors interact with the system end-to-end?"],
              ["5", "External interface requirements", "What do screens, APIs, hardware and protocols look like?"],
              ["6", "Data requirements", "What data is stored, with which types, rules and indexes?"],
              ["7", "Quality attributes (NFRs)", "How fast, safe, secure, usable and maintainable must it be?"],
              ["8", "Deployment & operations", "How is the system installed, configured, seeded and run?"],
              ["9", "Verification & acceptance", "How do we prove each requirement is met?"],
              ["A–G", "Appendices", "Permission matrix, API catalogue, socket events, seed data, errors, roadmap, payload samples."],
          ],
          widths=[0.10, 0.30, 0.60])


def chapter2():
    h1("2. Overall Description")
    h2("2.1 Product Perspective")
    p("The School Van Tracker System is a **new, self-contained product** that replaces the school's "
      "manual transport coordination process (paper attendance registers, phone calls between parents "
      "and drivers, and verbal trip confirmations). It does not integrate with any legacy school ERP; "
      "all master data is entered through the Admin Portal or created by the seed script. The system "
      "depends on two external services: the public OpenStreetMap raster tile server for map imagery, "
      "and a MongoDB deployment (local `mongod` for lab use, or MongoDB Atlas for production).")
    figure("figures/fig_context.png", "Figure 2-1 — System context diagram: actors and external systems", 6.4)
    p("The product is delivered as two deployable units that communicate over HTTP and WebSocket: a "
      "static React single-page application (built with Vite, hosted on Vercel or any static host) and a "
      "Node.js server process that exposes both the REST API and the Socket.IO gateway on a single port "
      "(default **5000**). The following architecture figure shows the internal tiering; it is reproduced "
      "here to orient the reader, and its elements are normatively specified in Chapters 5 and 6.")
    figure("figures/fig_architecture.png", "Figure 2-2 — Three-tier MERN architecture with real-time gateway", 6.4)

    h2("2.2 Product Functions Summary")
    p("The table below summarises the eighteen functional modules. Each module is specified in detail "
      "in the corresponding section of Chapter 3.")
    table("Table 2-1 — Functional module inventory",
          ["Module", "SRS §", "Summary", "Primary actor"],
          [
              ["Authentication & accounts", "3.1", "Login, registration, JWT sessions, password change, role guards", "All"],
              ["Dashboards & KPIs", "3.2", "Role-specific landing dashboards with live statistics", "All"],
              ["Student management", "3.3", "CRUD, search, parent linking, pickup ordering, status", "Admin"],
              ["Driver management", "3.4", "CRUD, licensing, van & route assignment, ratings", "Admin"],
              ["Parent management", "3.5", "CRUD, child linking, contact details", "Admin"],
              ["Van management", "3.6", "CRUD, capacity, maintenance metadata, status", "Admin"],
              ["Route management", "3.7", "CRUD, ordered stops, path polyline, school anchor", "Admin"],
              ["Trip lifecycle", "3.8", "Start / pause / resume / end, ownership, history", "Driver"],
              ["Live location & telemetry", "3.9", "GPS capture, socket broadcast, persistence, maps", "Driver → all"],
              ["Attendance", "3.10", "Daily boarding records, timestamps, filters, CSV", "Driver / Admin"],
              ["Notifications", "3.11", "Role-targeted announcements, read state, system alerts", "Admin → all"],
              ["Emergency SOS", "3.12", "One-touch distress alert with coordinates", "Driver → Admin"],
              ["Parent portal", "3.13", "Child switcher, live map, milestones, driver call", "Parent"],
              ["Driver cockpit", "3.14", "Trip controls, roster, quick attendance, SOS page", "Driver"],
              ["Reports & exports", "3.15", "KPIs, charts, historical logs, master CSV", "Admin"],
              ["Settings & profiles", "3.16", "School identity, telemetry interval, self-service profiles", "Admin / all"],
              ["Demo GPS simulator", "3.17", "Deterministic corridor simulation for lab evaluation", "Driver"],
              ["Public website", "3.18", "Landing, features, about, contact, 404", "Visitor"],
          ],
          widths=[0.26, 0.07, 0.50, 0.17])

    h2("2.3 User Classes and Characteristics")
    h3("2.3.1 School Administrator (Transport Desk)")
    p("The administrator is the school's transport manager or principal, operating from a desktop or "
      "laptop in the school office during morning (06:45–08:30) and afternoon (12:30–14:30) transit "
      "windows. This user is computer-literate but not technical; the interface must therefore favour "
      "clear tables, obvious buttons and confirmation dialogs over terse command-style controls. The "
      "administrator is the **privileged class**: full CRUD over all master data, fleet-wide visibility, "
      "announcement broadcasting and SOS response. Expected population: 1–3 accounts. Frequency of use: "
      "daily, session length 15–90 minutes. Favourable disposition: high — the admin owns the data.")
    h3("2.3.2 Van Driver")
    p("The driver uses a **smartphone browser inside a moving vehicle**, typically mounted on the "
      "dashboard. Attention is a scarce resource: every driving-time interaction must be achievable "
      "with one tap on a large target, and the interface must never require typing while the vehicle "
      "moves. The driver's technical literacy is basic; the cockpit therefore uses icons, colour coding "
      "and pre-filled demo credentials. The driver starts one trip per run, keeps the tab open so GPS "
      "streaming continues, marks attendance at stops (vehicle stationary), and uses the SOS page only "
      "in emergencies. Expected population: one account per van (2 seeded). Frequency: 2–4 runs per day. "
      "Critical constraint: intermittent mobile data on the Ghotki–Adilpur road; the system must degrade "
      "gracefully (see NFR-REL-03/04).")
    h3("2.3.3 Parent / Guardian")
    p("Parents use personal smartphones (predominantly Android, mid-range) or home desktops. They are "
      "occasional but emotionally invested users: they open the portal shortly before the scheduled "
      "pickup time, watch the van approach, confirm the **Picked Up** milestone, and close the app. "
      "Technical literacy varies widely, so the parent portal must be self-explanatory with a single "
      "dominant action (live tracking) and a child switcher for families with several enrolled children "
      "(the seed parent has three). Privacy is paramount: a parent shall never see another family's "
      "children (FR-STU-08, NFR-SEC-05). Expected population: hundreds of accounts as enrolment grows; "
      "concurrent morning usage bursts around 07:00–08:00 PKT.")
    h3("2.3.4 Visitor (Unauthenticated)")
    p("Any unauthenticated visitor may browse the public pages (landing, features, about, contact) and "
      "the login screen. Visitors have no access to operational data. The login screen provides "
      "one-click role selection that auto-fills demonstration credentials for evaluation.")
    table("Table 2-2 — User class comparison",
          ["Attribute", "Admin", "Driver", "Parent"],
          [
              ["Primary device", "Desktop / laptop", "Smartphone (mounted)", "Smartphone"],
              ["Technical literacy", "Medium", "Basic", "Basic–medium"],
              ["Session pattern", "Long office sessions", "One session per run", "Short bursts at pickup/drop"],
              ["Data visibility", "All records", "Own van, route, students, trips", "Own children only"],
              ["Write privileges", "Full CRUD + broadcasts", "Trip, telemetry, attendance, SOS, own profile", "Own profile only"],
              ["Connectivity assumption", "Stable office broadband", "Intermittent 3G/4G", "Home Wi-Fi / mobile data"],
              ["Safety criticality", "SOS responder", "SOS originator, child custody", "SOS informed party"],
          ],
          widths=[0.24, 0.25, 0.26, 0.25])

    h2("2.4 Operating Environment")
    table("Table 2-3 — Operating environment (OE-1 … OE-7)",
          ["ID", "Element", "Requirement"],
          [
              ["OE-1", "Client browsers", "Evergreen Chrome, Edge, Firefox (desktop & Android) and Safari 15+ (iOS). JavaScript enabled; Geolocation API and WebSocket support required for the driver cockpit."],
              ["OE-2", "Client devices", "Any device with a modern browser: desktop ≥ 1280×720, tablet, smartphone ≥ 360 px wide. Driver device must expose GPS to the browser."],
              ["OE-3", "Server runtime", "Node.js 18 LTS or newer (ES modules), single process serving Express REST and Socket.IO on one TCP port (default 5000)."],
              ["OE-4", "Database", "MongoDB 6.x/7.x/8.x — local `mongod` at `mongodb://127.0.0.1:27017/school_van_tracker` or a MongoDB Atlas cluster via `MONGO_URI`."],
              ["OE-5", "Frontend hosting", "Vercel static hosting of `frontend/dist` with SPA rewrite to `index.html`; any equivalent static host is acceptable."],
              ["OE-6", "Network", "HTTPS between browser and hosts in production (mandatory for Geolocation on non-localhost origins); WSS for Socket.IO; outbound HTTPS to OSM tile servers."],
              ["OE-7", "Timezone / locale", "Operational timezone PKT (UTC+05:00); UI copy in English; phone numbers in Pakistani format (+92 3XX XXXXXXX)."],
          ],
          widths=[0.08, 0.20, 0.72])

    h2("2.5 Design and Implementation Constraints")
    table("Table 2-4 — Constraints (CON-1 … CON-10)",
          ["ID", "Constraint", "Rationale / consequence"],
          [
              ["CON-1", "The stack shall be MERN with JavaScript ES modules end-to-end.", "FYP curriculum requirement; single-language maintainability."],
              ["CON-2", "No paid mapping or geolocation API may be used.", "Zero-budget operation: OpenStreetMap tiles + Leaflet + HTML5 Geolocation only."],
              ["CON-3", "Position data originates from the driver's browser, not vehicle hardware.", "No installation cost; implies tab-open constraint and browser permission prompt."],
              ["CON-4", "Authentication shall use stateless JWT (HS256) with bcryptjs hashing.", "No session store; horizontal scaling remains possible."],
              ["CON-5", "REST and Socket.IO shall share one HTTP server and port.", "Simplifies deployment and CORS configuration on shared hosts."],
              ["CON-6", "The frontend shall be a Vite-built React SPA styled with Tailwind CSS.", "Fast builds, deterministic styling, SPA rewrite on Vercel."],
              ["CON-7", "MongoDB access shall go through Mongoose models with the schemas of Chapter 6.", "Schema discipline in a schemaless store; validation and indexes."],
              ["CON-8", "The backend shall follow the MVC layout: routes → controllers → models, with middleware for auth, roles and errors.", "Separation of concerns; testability."],
              ["CON-9", "All demonstration data shall be reproducible via `npm run seed` (destructive reseed).", "Deterministic viva/evaluation environment."],
              ["CON-10", "Production secrets (JWT_SECRET, MONGO_URI) shall come from environment variables, never from source control.", "Security baseline; `.env.example` documents the contract."],
          ],
          widths=[0.09, 0.47, 0.44])

    h2("2.6 Assumptions and Dependencies")
    table("Table 2-5 — Assumptions & dependencies (ASM-1 … ASM-10)",
          ["ID", "Assumption / dependency", "Impact if invalid"],
          [
              ["ASM-1", "Each driver carries a GPS-capable smartphone with the browser tab kept open during a run.", "No live tracking; REST/simulator fallbacks only."],
              ["ASM-2", "The school office enters and maintains accurate master data (students, stops, assignments).", "Wrong pickup points or parent links; tracking misleads."],
              ["ASM-3", "Mobile data coverage exists along most of the Ghotki–Adilpur corridor.", "Telemetry gaps; last-known position shown with timestamp."],
              ["ASM-4", "OpenStreetMap public tile servers remain available under their usage policy.", "Map background fails; markers and polylines still render."],
              ["ASM-5", "Parents keep their contact phone numbers current in their profiles.", "Driver call card and emergency contact reach the wrong person."],
              ["ASM-6", "The MongoDB deployment is reachable from the API server with low latency.", "API errors; health check fails; no persistence."],
              ["ASM-7", "The production frontend is served over HTTPS.", "Browsers block Geolocation on insecure origins; cockpit unusable."],
              ["ASM-8", "One driver is assigned to at most one van and one route at a time.", "Trip start validation (FR-TRP-01) rejects unassigned drivers."],
              ["ASM-9", "Evaluation machines can run Node.js and MongoDB locally.", "Lab demo requires the documented setup steps (Chapter 8)."],
              ["ASM-10", "System clocks on server and devices are approximately synchronised (NTP).", "Telemetry timestamps and attendance times drift."],
          ],
          widths=[0.09, 0.51, 0.40])

    h2("2.7 User Documentation")
    bullets([
        "**README.md** (repository root): step-by-step VS Code run guide, demo credentials table, route/stop table, API test instructions and viva highlights — serves as the quick-start manual.",
        "**In-app guidance:** the driver cockpit shows a persistent notice to keep the browser tab open while driving; the login page shows demo-credential hints; GPS failure states suggest the simulator.",
        "**This SRS:** Chapters 3–5 double as the functional user reference for the transport office.",
        "**Run scripts:** `run_project.bat` and `seed_database.bat` provide one-click Windows setup for lab machines.",
        "A printable one-page parent quick guide (open portal → select child → watch map) is recommended for school distribution (documentation deliverable, not software).",
    ])

    h2("2.8 Typical Operating Scenario — Morning Run")
    p("The following timeline illustrates the intended end-to-end operation on the seeded Ghotki → "
      "Adilpur route and is used as the acceptance narrative in Section 9.6.")
    table("Table 2-6 — Morning run narrative (PKT)",
          ["Time", "Actor", "Action", "System behaviour"],
          [
              ["06:50", "Driver", "Logs in on smartphone, opens Active Trip page", "JWT issued; cockpit loads assigned van/route"],
              ["07:00", "Driver", "Taps Start Trip", "Trip created (In Progress); 'Trip Commenced' notification to all roles"],
              ["07:00+", "Driver app", "GPS watch starts (or simulator in lab)", "Telemetry emitted every ~3–5 s; parents/admin maps move"],
              ["07:15", "Driver", "At Stop 1, marks Ali Raza & Fatima 'Picked Up'", "Attendance upserted with pickup time; parent timeline advances"],
              ["07:22", "Parent", "Watches van at Stop 2 on live map", "Van marker, stop pin and school pin visible; milestone 'Picked Up' shown"],
              ["07:30", "Driver", "Marks Hamza 'Absent'", "Attendance record Absent; parent sees Absent state"],
              ["07:38–07:55", "Driver", "Continues stops 4–6, marking attendance", "Trail persisted in Location collection; fleet radar tracks van"],
              ["08:05", "Driver", "Arrives at school, marks 'Dropped Off', ends trip", "Trip Completed with endTime; dropoff times recorded"],
              ["08:10", "Admin", "Reviews attendance sheet, exports CSV", "Filtered daily records; `attendance_<date>.csv` downloaded"],
              ["Any time", "Driver", "(Emergency) taps SOS with reason", "Admin console receives danger alert with live coordinates"],
          ],
          widths=[0.11, 0.12, 0.37, 0.40])
