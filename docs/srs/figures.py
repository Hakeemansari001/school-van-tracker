"""Generate professional diagrams for the SRS using matplotlib."""
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Ellipse, Circle, Rectangle

OUT = os.path.join(os.path.dirname(__file__), "figures")
os.makedirs(OUT, exist_ok=True)

NAVY = "#1e3a5f"
BLUE = "#026ac8"
LBLUE = "#e8f1fb"
SLATE = "#64748b"
GREEN = "#059669"
LGREEN = "#e7f6f0"
AMBER = "#d97706"
LAMBER = "#fdf3e3"
RED = "#dc2626"
LRED = "#fdeaea"
GREY = "#f1f5f9"

plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 9})


def new_ax(w, h, xlim, ylim):
    fig, ax = plt.subplots(figsize=(w, h))
    ax.set_xlim(*xlim)
    ax.set_ylim(*ylim)
    ax.axis("off")
    fig.patch.set_facecolor("white")
    return fig, ax


def box(ax, x, y, w, h, text, fc=LBLUE, ec=BLUE, fs=9, tc="#0f172a", bold=True, r=0.06):
    p = FancyBboxPatch((x, y), w, h, boxstyle=f"round,pad=0.02,rounding_size={r}",
                       fc=fc, ec=ec, lw=1.4)
    ax.add_patch(p)
    ax.text(x + w / 2, y + h / 2, text, ha="center", va="center", fontsize=fs,
            color=tc, fontweight="bold" if bold else "normal", linespacing=1.45)


def arrow(ax, p1, p2, label="", color=SLATE, fs=7.6, style="-|>", rad=0.0, ls="-", lw=1.4,
          lx=0.0, ly=0.12):
    a = FancyArrowPatch(p1, p2, arrowstyle=style, mutation_scale=13, color=color,
                        lw=lw, linestyle=ls, connectionstyle=f"arc3,rad={rad}")
    ax.add_patch(a)
    if label:
        mx, my = (p1[0] + p2[0]) / 2 + lx, (p1[1] + p2[1]) / 2 + ly
        ax.text(mx, my, label, ha="center", va="center", fontsize=fs, color=color,
                bbox=dict(fc="white", ec="none", pad=1.2))


def actor(ax, x, y, label, scale=1.0, color=NAVY):
    s = scale
    ax.add_patch(Circle((x, y + 0.62 * s), 0.14 * s, fc="white", ec=color, lw=1.6))
    ax.plot([x, x], [y + 0.48 * s, y + 0.12 * s], color=color, lw=1.6)
    ax.plot([x - 0.22 * s, x + 0.22 * s], [y + 0.38 * s, y + 0.38 * s], color=color, lw=1.6)
    ax.plot([x, x - 0.18 * s], [y + 0.12 * s, y - 0.14 * s], color=color, lw=1.6)
    ax.plot([x, x + 0.18 * s], [y + 0.12 * s, y - 0.14 * s], color=color, lw=1.6)
    ax.text(x, y - 0.34 * s, label, ha="center", va="top", fontsize=8.6, fontweight="bold", color=color)


def save(fig, name):
    fig.savefig(os.path.join(OUT, name), dpi=200, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    print("figure:", name)


# ---------------------------------------------------------------- 1. context
def fig_context():
    fig, ax = new_ax(9.2, 5.6, (0, 12), (0, 7.4))
    box(ax, 4.1, 2.5, 3.8, 2.4, "School Van Tracker\nSystem\n\nReact SPA + Express API\nSocket.IO + MongoDB",
        fc=LBLUE, ec=BLUE, fs=10)
    actor(ax, 1.2, 5.6, "School Admin\n(transport desk)", 1.0)
    actor(ax, 1.2, 2.4, "Van Driver\n(smartphone)", 1.0)
    actor(ax, 1.2, 0.4, "Parent\n(phone / desktop)", 1.0)
    box(ax, 9.6, 5.3, 2.1, 1.15, "OpenStreetMap\nTile Server", fc=GREY, ec=SLATE, fs=8.5)
    box(ax, 9.6, 3.35, 2.1, 1.15, "MongoDB\n(local / Atlas)", fc=LGREEN, ec=GREEN, fs=8.5)
    box(ax, 9.6, 1.4, 2.1, 1.15, "Browser GPS\n(Geolocation API)", fc=LAMBER, ec=AMBER, fs=8.5)
    arrow(ax, (1.75, 5.85), (4.6, 4.9), "manage fleet / routes /\nattendance (HTTPS)", rad=-0.12, ly=0.34)
    arrow(ax, (1.75, 2.75), (4.1, 3.55), "GPS telemetry, trip control,\nattendance, SOS (WSS/HTTPS)", rad=0.0, ly=0.38)
    arrow(ax, (1.75, 0.75), (4.6, 2.5), "track child, notifications\n(HTTPS + WSS)", rad=0.12, ly=-0.34)
    arrow(ax, (7.9, 4.6), (9.6, 5.75), "map tiles (HTTPS)", rad=-0.1, ly=0.25)
    arrow(ax, (7.9, 3.85), (9.6, 3.95), "persist / query", ly=0.22)
    arrow(ax, (9.6, 2.0), (7.6, 2.9), "position fixes", rad=-0.12, ly=-0.28)
    save(fig, "fig_context.png")


# ------------------------------------------------------------ 2. architecture
def fig_architecture():
    fig, ax = new_ax(9.4, 6.4, (0, 12), (0, 8.6))
    # client tier
    box(ax, 0.3, 6.3, 11.4, 2.0, "", fc="#f8fafc", ec=SLATE, r=0.08)
    ax.text(0.55, 8.02, "CLIENT TIER — React 19 SPA (Vite, Tailwind CSS)", fontsize=9.5, fontweight="bold", color=NAVY)
    box(ax, 0.6, 6.55, 2.6, 1.15, "Admin Portal\n11 screens", fs=8.4)
    box(ax, 3.45, 6.55, 2.6, 1.15, "Driver Cockpit\n8 screens", fs=8.4)
    box(ax, 6.3, 6.55, 2.6, 1.15, "Parent Portal\n6 screens", fs=8.4)
    box(ax, 9.15, 6.55, 2.3, 1.15, "Public site +\nAuth screens", fs=8.4)
    # middle tier
    box(ax, 0.3, 3.15, 11.4, 2.35, "", fc="#f8fafc", ec=SLATE, r=0.08)
    ax.text(0.55, 5.2, "APPLICATION TIER — Node.js / Express (MVC)", fontsize=9.5, fontweight="bold", color=NAVY)
    box(ax, 0.6, 3.45, 3.5, 1.35, "REST API\n10 route modules · 43 endpoints\nJWT auth + RBAC middleware", fs=8.2)
    box(ax, 4.35, 3.45, 3.5, 1.35, "Socket.IO Gateway\ntrip_<id> rooms · admin_fleet_room\nlocation + SOS events", fs=8.2)
    box(ax, 8.1, 3.45, 3.35, 1.35, "Controllers / Services\nvalidation · error handler\nnotification dispatch", fs=8.2)
    # data tier
    box(ax, 0.3, 0.55, 11.4, 1.85, "", fc="#f8fafc", ec=SLATE, r=0.08)
    ax.text(0.55, 2.12, "DATA TIER — MongoDB + Mongoose ODM", fontsize=9.5, fontweight="bold", color=NAVY)
    for i, name in enumerate(["users", "students", "vans", "routes", "trips", "attendances", "locations", "notifications"]):
        box(ax, 0.6 + i * 1.42, 0.8, 1.28, 0.85, name, fc=LGREEN, ec=GREEN, fs=7.4)
    arrow(ax, (3.0, 6.55), (2.4, 4.8), "Axios HTTPS / REST\nBearer JWT", lx=-1.15, ly=0.05)
    arrow(ax, (7.6, 6.55), (6.2, 4.8), "Socket.IO (WebSocket,\npolling fallback)", lx=1.35, ly=0.05)
    arrow(ax, (2.4, 3.45), (2.4, 2.4), "Mongoose queries / indexes", lx=1.55)
    arrow(ax, (6.2, 3.45), (6.2, 2.4), "telemetry persistence", lx=1.25)
    save(fig, "fig_architecture.png")


# -------------------------------------------------------------- 3. use cases
def fig_usecase():
    fig, ax = new_ax(9.6, 7.6, (0, 12.4), (0, 10.2))
    ax.add_patch(FancyBboxPatch((2.6, 0.25), 7.2, 9.7, boxstyle="round,pad=0.02,rounding_size=0.08",
                                fc="white", ec=NAVY, lw=1.6))
    ax.text(6.2, 9.62, "School Van Tracker System", ha="center", fontsize=10.5, fontweight="bold", color=NAVY)

    def uc(x, y, label, fc=LBLUE, ec=BLUE, w=2.9, h=0.62):
        ax.add_patch(Ellipse((x, y), w, h, fc=fc, ec=ec, lw=1.2))
        ax.text(x, y, label, ha="center", va="center", fontsize=7.7, fontweight="bold", color="#0f172a")

    actor(ax, 1.1, 8.2, "Admin", 1.0)
    actor(ax, 1.1, 4.6, "Driver", 1.0)
    actor(ax, 1.1, 1.4, "Parent", 1.0)
    actor(ax, 11.3, 6.4, "GPS Device\n(browser)", 0.9, color=AMBER)

    uc(4.6, 8.95, "Manage students / parents")
    uc(4.6, 8.15, "Manage drivers & vans")
    uc(4.6, 7.35, "Configure routes & stops")
    uc(8.0, 8.55, "Broadcast announcements")
    uc(8.0, 7.75, "Monitor fleet radar")
    uc(8.0, 6.95, "Export reports / CSV")
    uc(4.6, 5.75, "Start / pause / end trip", fc=LGREEN, ec=GREEN)
    uc(4.6, 4.95, "Broadcast live GPS", fc=LGREEN, ec=GREEN)
    uc(4.6, 4.15, "Mark boarding attendance", fc=LGREEN, ec=GREEN)
    uc(4.6, 3.35, "Trigger emergency SOS", fc=LRED, ec=RED)
    uc(8.0, 4.55, "Run demo GPS simulator", fc=LAMBER, ec=AMBER)
    uc(4.6, 1.95, "Track child live on map")
    uc(4.6, 1.15, "View milestones & history")
    uc(8.0, 1.55, "Read notifications")
    uc(8.0, 2.55, "Call driver")

    for y in (8.95, 8.15, 7.35):
        arrow(ax, (1.5, 8.35), (3.15, y), style="-", lw=1.0)
    for y in (8.55, 7.75, 6.95):
        arrow(ax, (1.5, 8.5), (6.55, y), style="-", lw=1.0, rad=-0.08)
    for y in (5.75, 4.95, 4.15, 3.35):
        arrow(ax, (1.5, 4.75), (3.15, y), style="-", lw=1.0)
    arrow(ax, (1.5, 4.9), (6.6, 4.55), style="-", lw=1.0, rad=-0.06)
    for y in (1.95, 1.15):
        arrow(ax, (1.5, 1.55), (3.15, y), style="-", lw=1.0)
    for y in (1.55, 2.55):
        arrow(ax, (1.5, 1.4), (6.55, y), style="-", lw=1.0, rad=0.06)
    arrow(ax, (10.85, 6.5), (6.05, 5.05), style="-", lw=1.0, color=AMBER, rad=0.1)
    ax.text(6.2, 0.02, "All use cases require an authenticated session (UC-01 Login is a precondition).",
            ha="center", fontsize=7.8, color=SLATE, style="italic")
    save(fig, "fig_usecase.png")


# -------------------------------------------------------------------- 4. ER
def fig_er():
    fig, ax = new_ax(9.6, 6.8, (0, 12.4), (0, 9.0))

    def ent(x, y, w, h, title, fields, fc=LBLUE, ec=BLUE):
        ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.02,rounding_size=0.05",
                                    fc="white", ec=ec, lw=1.4))
        ax.add_patch(Rectangle((x, y + h - 0.42), w, 0.42, fc=fc, ec=ec, lw=1.4))
        ax.text(x + w / 2, y + h - 0.21, title, ha="center", va="center", fontsize=8.8, fontweight="bold", color=NAVY)
        ax.text(x + 0.12, y + h - 0.56, fields, ha="left", va="top", fontsize=7.0, color="#334155", linespacing=1.5)

    ent(0.3, 5.6, 2.9, 3.0, "USER", "_id (PK)\nname, email (UQ)\npassword (hash)\nphone, role\nassignedVanId (FK)\nassignedRouteId (FK)\nlinkedStudents[] (FK)", fc=LBLUE)
    ent(4.7, 5.6, 2.9, 3.0, "STUDENT", "_id (PK)\nstudentId (UQ)\nname, class, section\nparentId (FK)\nvanId (FK), routeId (FK)\npickupCoords, status\npickupOrder", fc=LGREEN, ec=GREEN)
    ent(9.2, 5.6, 2.9, 3.0, "VAN", "_id (PK)\nregistrationNumber (UQ)\nmodel, capacity\ndriverId (FK)\nrouteId (FK)\nstatus, fuelLevel\ninsuranceExpiry", fc=LAMBER, ec=AMBER)
    ent(0.3, 1.0, 2.9, 3.0, "ROUTE", "_id (PK)\nrouteName\npickupPoints[]\npathCoordinates[]\nschoolLocation\nassignedVan (FK)\nassignedDriver (FK)", fc=LBLUE)
    ent(4.7, 1.0, 2.9, 3.0, "TRIP", "_id (PK)\nvanId (FK), driverId (FK)\nrouteId (FK)\nstatus, startTime, endTime\ncurrentLocation{}\nemergencyAlert{}", fc=LRED, ec=RED)
    ent(9.2, 2.9, 2.9, 2.0, "ATTENDANCE", "_id (PK)\nstudentId (FK), tripId (FK)\nvanId (FK), date\nstatus, pickupTime\ndropoffTime, recordedBy", fc=LGREEN, ec=GREEN)
    ent(9.2, 0.35, 2.9, 2.0, "LOCATION", "_id (PK)\ndriverId, vanId, tripId (FK)\nlatitude, longitude\nspeed, heading, accuracy\ntimestamp", fc=GREY, ec=SLATE)
    ent(4.7, 4.18, 2.9, 1.28, "NOTIFICATION", "_id (PK), recipientId (FK)\nrecipientRole, type, isRead\nrelatedTripId (FK)", fc=LAMBER, ec=AMBER)

    arrow(ax, (3.2, 7.4), (4.7, 7.4), "1 : N\nparent of", style="-", ly=0.34, fs=6.8)
    arrow(ax, (7.6, 7.4), (9.2, 7.4), "N : 1\nrides in", style="-", ly=0.34, fs=6.8)
    arrow(ax, (10.6, 5.6), (10.6, 4.9), "1:N\nlogs", style="-", lx=0.62, fs=6.8)
    arrow(ax, (3.2, 2.5), (4.7, 2.5), "1 : N\nruns", style="-", ly=0.34, fs=6.8)
    arrow(ax, (7.6, 2.9), (9.2, 3.6), "1:N records", style="-", ly=0.30, lx=-0.2, fs=6.8)
    arrow(ax, (7.6, 1.7), (9.2, 1.3), "1:N trail", style="-", ly=-0.30, lx=-0.2, fs=6.8)
    arrow(ax, (1.75, 5.6), (1.75, 4.0), "1:N drives", style="-", lx=-0.72, fs=6.8)
    arrow(ax, (6.15, 4.0), (6.15, 4.18), "", style="-")
    ax.text(8.35, 4.09, "1 trip : N alerts", ha="center", fontsize=6.8, color=SLATE)
    ax.text(3.6, 5.42, "recipientId → USER", ha="center", fontsize=6.6, color=SLATE, rotation=0)
    ax.text(6.2, 8.85, "Logical entity-relationship model (MongoDB collections with referenced ObjectIds)",
            ha="center", fontsize=8.6, color=SLATE, style="italic")
    save(fig, "fig_er.png")


# --------------------------------------------------------- 5. trip statechart
def fig_trip_states():
    fig, ax = new_ax(9.4, 3.9, (0, 12.4), (0, 5.0))
    ax.add_patch(Circle((0.6, 3.1), 0.12, fc=NAVY, ec=NAVY))
    box(ax, 1.3, 2.6, 2.0, 1.0, "Not Started", fc=GREY, ec=SLATE, fs=9)
    box(ax, 4.3, 2.6, 2.2, 1.0, "In Progress", fc=LGREEN, ec=GREEN, fs=9)
    box(ax, 7.5, 2.6, 2.0, 1.0, "Paused", fc=LAMBER, ec=AMBER, fs=9)
    box(ax, 10.3, 2.6, 1.8, 1.0, "Completed", fc=LBLUE, ec=BLUE, fs=9)
    arrow(ax, (0.75, 3.1), (1.3, 3.1))
    arrow(ax, (3.3, 3.1), (4.3, 3.1), "startTrip()", ly=0.25)
    arrow(ax, (6.5, 3.3), (7.5, 3.3), "pause", ly=0.22)
    arrow(ax, (7.5, 2.85), (6.5, 2.85), "resume", ly=-0.25)
    arrow(ax, (9.5, 3.1), (10.3, 3.1), "endTrip()", ly=0.25)
    arrow(ax, (5.6, 2.6), (10.6, 2.35), "endTrip() from In Progress", rad=0.25, ly=-0.42)
    box(ax, 4.3, 0.45, 5.2, 0.95, "SOS may be triggered in any active state:\nemergencyAlert.isTriggered = true (state unchanged)",
        fc=LRED, ec=RED, fs=7.8)
    arrow(ax, (5.4, 2.6), (5.4, 1.4), "", color=RED, ls="--")
    ax.text(6.2, 4.55, "Trip status state machine (Trip.status)", ha="center", fontsize=9.5, fontweight="bold", color=NAVY)
    ax.text(10.9, 2.15, "endTime recorded", ha="center", fontsize=7.2, color=SLATE)
    save(fig, "fig_trip_states.png")


# ------------------------------------------------------ 6. student milestones
def fig_student_status():
    fig, ax = new_ax(9.6, 3.2, (0, 12.6), (0, 4.2))
    steps = ["Waiting for\nPickup", "Van\nApproaching", "Picked Up", "On The Way", "Arrived at\nSchool", "Dropped Off"]
    cols = [GREY, LAMBER, LGREEN, LGREEN, LBLUE, LBLUE]
    ecs = [SLATE, AMBER, GREEN, GREEN, BLUE, BLUE]
    x = 0.25
    for i, (s, fc, ec) in enumerate(zip(steps, cols, ecs)):
        box(ax, x, 2.0, 1.78, 1.05, s, fc=fc, ec=ec, fs=8.2)
        if i < 5:
            arrow(ax, (x + 1.82, 2.52), (x + 2.06, 2.52))
        x += 2.06
    box(ax, 4.4, 0.35, 2.4, 0.85, "Absent\n(marked by driver / admin)", fc=LRED, ec=RED, fs=8)
    arrow(ax, (1.2, 2.0), (4.6, 1.2), "student does not board", rad=0.18, color=RED, ls="--", ly=-0.3)
    ax.text(6.3, 3.85, "Student journey milestone pipeline (Student.status)", ha="center",
            fontsize=9.5, fontweight="bold", color=NAVY)
    ax.text(6.3, 0.05, "Milestones are rendered as a progress timeline in the Parent Portal; Absent is a terminal daily state.",
            ha="center", fontsize=7.6, color=SLATE, style="italic")
    save(fig, "fig_student_status.png")


# ------------------------------------------------------- 7. sequence tracking
def _lifelines(ax, names, xs, top=6.9, bottom=0.4):
    for n, x in zip(names, xs):
        box(ax, x - 1.05, top, 2.1, 0.62, n, fc=LBLUE, ec=BLUE, fs=8.2)
        ax.plot([x, x], [top, bottom], color=SLATE, lw=1.0, ls=(0, (4, 3)))


def fig_seq_tracking():
    fig, ax = new_ax(9.6, 5.6, (0, 12.4), (0, 7.8))
    xs = [1.5, 4.7, 7.9, 11.0]
    _lifelines(ax, ["Driver App\n(GPS source)", "Socket.IO\nServer", "MongoDB", "Parent / Admin\nMap Clients"], xs)
    arrow(ax, (xs[0], 6.35), (xs[1], 6.35), "join_trip_room(tripId)", ly=0.2)
    arrow(ax, (xs[3], 5.9), (xs[1], 5.9), "join_trip_room / join_admin_radar", ly=0.2)
    arrow(ax, (xs[0], 5.25), (xs[1], 5.25), "driver_location_update\n{lat, lng, speed, heading, accuracy}", ly=0.36)
    arrow(ax, (xs[1], 4.55), (xs[3], 4.55), "van_location_broadcast (trip room + fleet room)", ly=0.22)
    arrow(ax, (xs[1], 3.85), (xs[2], 3.85), "Trip.currentLocation update", ly=0.2)
    arrow(ax, (xs[1], 3.2), (xs[2], 3.2), "Location.create (trail point)", ly=0.2)
    ax.text(6.2, 2.55, "… repeats every ~3–5 seconds while the trip is active …", ha="center",
            fontsize=8, color=SLATE, style="italic")
    arrow(ax, (xs[3], 1.85), (xs[1], 1.85), "(on reconnect) GET /locations/latest/:tripId via REST", ly=0.22)
    arrow(ax, (xs[3], 1.15), (xs[2], 1.15), "GET /locations/history/:tripId (≤ 300 points)", ly=0.22)
    save(fig, "fig_seq_tracking.png")


# ------------------------------------------------------------ 8. sequence SOS
def fig_seq_sos():
    fig, ax = new_ax(9.6, 5.0, (0, 12.4), (0, 7.0))
    xs = [1.5, 4.7, 7.9, 11.0]
    _lifelines(ax, ["Driver App", "Express API /\nSocket.IO", "MongoDB", "Admin Console\n(+ trip room)"], xs, top=6.1)
    arrow(ax, (xs[0], 5.5), (xs[1], 5.5), "POST /trips/:id/sos {reason, coords}", ly=0.2)
    arrow(ax, (xs[1], 4.9), (xs[2], 4.9), "Trip.emergencyAlert = {isTriggered, reason, coords, ts}", ly=0.22)
    arrow(ax, (xs[1], 4.25), (xs[2], 4.25), "Notification.create (role: admin, type: danger)", ly=0.2)
    arrow(ax, (xs[1], 3.6), (xs[3], 3.6), "200 OK + socket emergency_sos_broadcast", ly=0.2)
    box(ax, 9.6, 2.35, 2.8, 0.85, "High-priority alert banner\n+ map pin at SOS coords", fc=LRED, ec=RED, fs=7.8)
    arrow(ax, (xs[3], 3.3), (xs[3], 3.2), "", color=RED)
    arrow(ax, (xs[3], 1.9), (xs[0], 1.9), "Admin calls driver (phone) / dispatches help", color=RED, ls="--", ly=0.22)
    ax.text(6.2, 1.1, "SOS persists even if the socket connection is down (REST path guarantees durability).",
            ha="center", fontsize=8, color=SLATE, style="italic")
    save(fig, "fig_seq_sos.png")


# ------------------------------------------------------------ 9. deployment
def fig_deployment():
    fig, ax = new_ax(9.6, 5.4, (0, 12.4), (0, 7.2))
    box(ax, 0.3, 4.4, 3.4, 2.3, "", fc="#f8fafc", ec=SLATE)
    ax.text(2.0, 6.35, "«device» User Device", ha="center", fontsize=8.8, fontweight="bold", color=NAVY)
    box(ax, 0.6, 4.7, 2.8, 1.3, "Browser (Chrome / Edge /\nSafari / Firefox)\nReact SPA + Leaflet map\nHTML5 Geolocation", fs=7.8)
    box(ax, 4.6, 4.4, 3.4, 2.3, "", fc="#f8fafc", ec=SLATE)
    ax.text(6.3, 6.35, "«cloud» Vercel CDN", ha="center", fontsize=8.8, fontweight="bold", color=NAVY)
    box(ax, 4.9, 4.7, 2.8, 1.3, "Static hosting of\nfrontend/dist (Vite build)\nSPA rewrite → index.html", fs=7.8)
    box(ax, 8.9, 4.4, 3.2, 2.3, "", fc="#f8fafc", ec=SLATE)
    ax.text(10.5, 6.35, "«server» Node.js Host", ha="center", fontsize=8.8, fontweight="bold", color=NAVY)
    box(ax, 9.2, 4.7, 2.6, 1.3, "Express REST :5000\nSocket.IO (same port)\nJWT + RBAC + MVC", fs=7.8)
    box(ax, 8.9, 1.0, 3.2, 2.0, "", fc="#f8fafc", ec=SLATE)
    ax.text(10.5, 2.65, "«database» MongoDB", ha="center", fontsize=8.8, fontweight="bold", color=NAVY)
    box(ax, 9.2, 1.25, 2.6, 1.0, "Local mongod or\nMongoDB Atlas\nschool_van_tracker DB", fs=7.8)
    box(ax, 0.3, 1.0, 3.4, 2.0, "", fc="#f8fafc", ec=SLATE)
    ax.text(2.0, 2.65, "«external» OpenStreetMap", ha="center", fontsize=8.8, fontweight="bold", color=NAVY)
    box(ax, 0.6, 1.25, 2.8, 1.0, "Free raster tile server\ntile.openstreetmap.org\n(attribution required)", fs=7.8)
    arrow(ax, (3.7, 5.55), (4.6, 5.55), "HTTPS", ly=0.2)
    arrow(ax, (3.7, 5.0), (8.9, 5.0), "HTTPS REST + WSS telemetry", rad=-0.16, ly=-0.32)
    arrow(ax, (10.5, 4.4), (10.5, 3.0), "TCP 27017\n(TLS for Atlas)", lx=1.1)
    arrow(ax, (2.0, 4.4), (2.0, 3.0), "HTTPS tiles", lx=0.85)
    save(fig, "fig_deployment.png")


if __name__ == "__main__":
    fig_context()
    fig_architecture()
    fig_usecase()
    fig_er()
    fig_trip_states()
    fig_student_status()
    fig_seq_tracking()
    fig_seq_sos()
    fig_deployment()
    print("All figures generated in", OUT)
