"""Chapter 5 — External Interface Requirements."""
from dsl import h1, h2, h3, p, bullets, numbers, table, figure, note, pagebreak


def chapter5():
    h1("5. External Interface Requirements")
    h2("5.1 User Interfaces")
    h3("5.1.1 Global UI Requirements")
    bullets([
        "**UI-1 Responsive layout:** every screen shall adapt from 360 px smartphones to ≥1280 px desktops using Tailwind breakpoints; no horizontal scrolling at 360 px.",
        "**UI-2 Role shells:** admin and driver portals use a sidebar + header layout; the parent portal uses a compact top navigation suited to phones; all shells show the signed-in identity and logout.",
        "**UI-3 Feedback:** every mutating action shall produce a toast (Sonner) on success or failure; destructive actions shall require a confirmation dialog.",
        "**UI-4 Colour semantics:** emerald = active/success, amber = paused/warning/simulator, rose/red = danger/SOS/errors, blue = informational/primary actions, slate = neutral/inactive.",
        "**UI-5 Maps:** all maps use Leaflet with OSM tiles, numbered stop pins, a school pin and a heading-rotated van marker; popups show plate, driver, speed and last update; attribution to OpenStreetMap contributors is always visible.",
        "**UI-6 Empty & error states:** lists with no data show a friendly EmptyState component; GPS and network failures show actionable notices (retry / simulator / relogin).",
        "**UI-7 Touch ergonomics (driver):** primary cockpit controls shall be ≥44 px tall targets reachable one-handed; no typing required while a trip is active.",
        "**UI-8 Language:** all interface copy is English; times display in 12-hour format with AM/PM (PKT).",
    ])
    h3("5.1.2 Screen Inventory")
    table("Table 5-1 — Complete screen inventory (32 routes)",
          ["Route", "Screen", "Role", "Key elements"],
          [
              ["/", "Landing", "Public", "Hero, value proposition, route highlight, login CTA"],
              ["/about", "About", "Public", "School context, project purpose"],
              ["/features", "Features", "Public", "Portal and safety feature cards"],
              ["/contact", "Contact", "Public", "Transport office contact details"],
              ["/login", "Login", "Public", "Role tabs, credential form, demo auto-fill"],
              ["/admin", "Admin Dashboard", "Admin", "4 KPI cards, fleet map summary, charts"],
              ["/admin/students", "Student Management", "Admin", "Search, table, add/edit modal, delete confirm"],
              ["/admin/drivers", "Driver Management", "Admin", "Driver cards, licence, assignment forms"],
              ["/admin/parents", "Parent Management", "Admin", "Parent table, linked children, forms"],
              ["/admin/vans", "Van Management", "Admin", "Fleet cards, status badges, maintenance data"],
              ["/admin/routes", "Route Management", "Admin", "Route list, stop editor, path data"],
              ["/admin/live-tracking", "Fleet Live Tracking", "Admin", "Fleet radar map, active trip list, SOS alerts"],
              ["/admin/attendance", "Attendance Sheet", "Admin", "Date picker, filters, CSV export"],
              ["/admin/reports", "Reports", "Admin", "KPIs, charts, historical log, master CSV"],
              ["/admin/notifications", "Announcements", "Admin", "Composer, audience selector, feed"],
              ["/admin/settings", "Settings", "Admin", "School identity, telemetry prefs, password"],
              ["/driver", "Driver Dashboard", "Driver", "Assignment summary, trip state, shortcuts"],
              ["/driver/trip", "Active Trip cockpit", "Driver", "Trip controls, GPS panel, live map, simulator"],
              ["/driver/students", "My Students", "Driver", "Ordered roster with statuses"],
              ["/driver/attendance", "Roster Attendance", "Driver", "One-tap status buttons per student"],
              ["/driver/route", "My Route", "Driver", "Ordered stops, times, route map"],
              ["/driver/van", "My Van", "Driver", "Vehicle details, maintenance metadata"],
              ["/driver/sos", "Emergency SOS", "Driver", "Large trigger, reason selector, confirm"],
              ["/driver/profile", "Driver Profile", "Driver", "Licence, contacts, password change"],
              ["/parent", "Parent Dashboard", "Parent", "Child switcher, milestone timeline, driver card"],
              ["/parent/tracking", "Child Live Tracking", "Parent", "Live map, stop highlight, telemetry labels"],
              ["/parent/children", "My Children", "Parent", "Child profiles, stops, expected times"],
              ["/parent/history", "Trip History", "Parent", "Past trips with times and status"],
              ["/parent/notifications", "Notifications", "Parent", "Feed, unread badges, mark read"],
              ["/parent/profile", "Parent Profile", "Parent", "Contacts, address, password change"],
              ["*", "Not Found (404)", "Public", "Friendly message, link home"],
          ],
          widths=[0.24, 0.22, 0.10, 0.44], font=8.2)
    h3("5.1.3 Key Screen Specifications")
    p("**Login (`/login`).** Three role tabs (Admin / Driver / Parent). Selecting a tab auto-fills the "
      "seeded credentials and shows a 'FYP Demo Mode' hint. The form validates non-empty email/password "
      "client-side, displays server errors as toasts, and on success redirects to the role dashboard. "
      "The screen is usable at 360 px width with the form above the fold.")
    p("**Admin Fleet Live Tracking (`/admin/live-tracking`).** Full-width Leaflet map joining "
      "`admin_fleet_room`; one marker per active van with plate popup; side list of active trips "
      "(van, driver, speed, last update); incoming SOS alerts appear as red banner cards with reason, "
      "time, coordinates and a call-driver action. The map recentres on the newest active van when the "
      "screen opens and preserves user pan/zoom afterwards.")
    p("**Driver Active Trip (`/driver/trip`).** Header with route name; source toggle button (Device "
      "GPS ↔ Demo); blue guidance notice (keep tab open); GPS-error notice with simulator shortcut when "
      "needed; status strip (pulsing dot, source, accuracy ±m, speed km/h, last update); 450 px map; "
      "bottom control bar with Stop Tracking & End Trip / Resume Live Tracking. Pause/Resume and End "
      "map to the trip-status API; ending stops the GPS watch.")
    p("**Parent Dashboard (`/parent`).** Child switcher chips (photo, name, class); current status "
      "badge; six-step milestone timeline with checked stages; next pickup time and stop name; driver "
      "card with tel: call button; mini live map linking to the full tracking screen.")
    p("**Attendance Sheet (`/admin/attendance`).** Date input (defaults to today), status filter, "
      "table of student photo/name/class, van plate, pickup time, dropoff time, status badge; Export "
      "Attendance CSV button producing `attendance_<date>.csv` with headers Student, Class, Van, "
      "Pickup, Dropoff, Status.")

    h2("5.2 Hardware Interfaces")
    table("Table 5-2 — Hardware interface requirements",
          ["ID", "Interface", "Specification"],
          [
              ["HI-1", "Smartphone GPS (driver)", "Position obtained via the W3C Geolocation API from the device's GNSS/Wi-Fi/cell positioning; no direct hardware driver access. Accuracy typically 4–20 m outdoors; the UI displays the reported accuracy."],
              ["HI-2", "Driver mounting", "The device is assumed dashboard-mounted with screen on; the app requests high-accuracy fixes and tolerates 5 s staleness (maximumAge 5000)."],
              ["HI-3", "Desktop evaluation machines", "No GPS required: the demo simulator substitutes fixes; maps and sockets behave identically."],
              ["HI-4", "Server hardware", "Commodity x86 host or container with ≥1 vCPU / 1 GB RAM for the Node process; MongoDB sized per Section 6.6; no GPU or specialised hardware."],
              ["HI-5", "Telephony", "Driver contact uses the device's native dialler through `tel:` links; the system itself places no calls."],
          ],
          widths=[0.08, 0.24, 0.68])

    h2("5.3 Software Interfaces")
    table("Table 5-3 — Software interfaces (SI-1 … SI-10)",
          ["ID", "Component", "Version", "Interface contract"],
          [
              ["SI-1", "MongoDB + Mongoose", "DB 6–8 / ODM ^8.9", "TCP 27017 (TLS for Atlas); connection string via MONGO_URI; schemas, validation and indexes per Chapter 6; auto-reconnect handled by the driver."],
              ["SI-2", "Express.js", "^4.21", "JSON body parsing; route modules under /api/*; central error handler mapping CastError/duplicate/validation/JWT errors to 404/400/401."],
              ["SI-3", "Socket.IO server/client", "^4.8", "Same HTTP port as REST; CORS permissive in demo; events and payloads per Appendix C; transports websocket→polling; client reconnection 10 attempts / 2 s."],
              ["SI-4", "jsonwebtoken / bcryptjs", "^9.0 / ^2.4", "HS256 signing with JWT_SECRET; expiry JWT_EXPIRES_IN (7d default); bcrypt 10-round hashing; password select:false."],
              ["SI-5", "OpenStreetMap tiles", "Public raster", "HTTPS GET of 256 px tiles via Leaflet TileLayer `https://tile.openstreetmap.org/{z}/{x}/{y}.png`; attribution string mandatory; no API key."],
              ["SI-6", "React + React Router", "19 / 7", "SPA with nested role layouts; ProtectedRoute role guard; Outlet-based shells."],
              ["SI-7", "React-Leaflet / Leaflet", "5 / 1.9", "MapContainer, TileLayer, Marker (DivIcon van), Polyline, Popup; map height configurable per screen."],
              ["SI-8", "Axios", "^1.21", "Single API client with baseURL VITE_API_URL and Authorization interceptor attaching the stored JWT."],
              ["SI-9", "Recharts / Sonner / Lucide", "3 / 2 / 1", "Charts (attendance, trip performance), toast notifications, icon set."],
              ["SI-10", "Vite / Tailwind / Vercel", "8 / 3.4 / —", "Build to frontend/dist; env vars VITE_API_URL, VITE_SOCKET_URL baked at build; Vercel SPA rewrite to index.html."],
          ],
          widths=[0.07, 0.21, 0.12, 0.60], font=8.2)

    h2("5.4 Communications Interfaces")
    h3("5.4.1 Protocols and Ports")
    bullets([
        "**CI-1 HTTP/HTTPS:** all REST traffic is JSON over HTTP(S); production shall use TLS. Default API origin `http://localhost:5000` in development; `VITE_API_URL` points to the deployed API in production.",
        "**CI-2 WebSocket:** Socket.IO upgrades from HTTP polling to WebSocket on the same origin/port (`VITE_SOCKET_URL`); WSS in production.",
        "**CI-3 CORS:** the API enables permissive CORS for the demo/evaluation phase; production shall restrict `CLIENT_URL` to the deployed frontend origin (hardening item NFR-SEC-08).",
        "**CI-4 Ports:** API + sockets 5000 (configurable via PORT); Vite dev server 5173; MongoDB 27017.",
        "**CI-5 Health:** `GET /api/health` returns `{status:'OK', service, timestamp}` for liveness probing.",
    ])
    h3("5.4.2 REST Conventions")
    bullets([
        "Base path `/api`; resource nouns plural (`/students`, `/vans`, `/trips`…).",
        "Auth via `Authorization: Bearer <JWT>`; role enforcement server-side on every protected route.",
        "Success envelope `{success:true, data…}` (lists add `count`); error envelope `{success:false, message}` (+ `stack` only in development).",
        "Status codes: 200 OK, 201 Created, 400 validation/duplicate, 401 unauthenticated/expired, 403 forbidden role/ownership, 404 missing resource, 500 internal.",
        "Identifiers are MongoDB ObjectIds in paths; invalid ids map to 404 via CastError handling.",
        "The complete endpoint catalogue (43 endpoints) is normative in **Appendix B**; the role-permission matrix is **Appendix A**.",
    ])
    h3("5.4.3 Real-Time Event Conventions")
    p("Clients join `trip_<tripId>` (parents, drivers) or `admin_fleet_room` (admin console) after "
      "connecting. The server never broadcasts telemetry outside these rooms. Event names, directions "
      "and payload schemas are specified in **Appendix C**. Ordering is per-connection; clients use the "
      "payload timestamp to discard stale fixes after reconnects.")
    note("Interface change rule: any change to an endpoint path, payload field or socket event name is "
         "a breaking change and requires an SRS revision plus coordinated frontend/backend release.")
