"""Chapter 6 — Data Requirements and Data Dictionary."""
from dsl import h1, h2, h3, p, bullets, numbers, table, figure, note, pagebreak

DW = [0.21, 0.17, 0.28, 0.34]
DH = ["Field", "Type", "Constraints / Default", "Description"]


def chapter6():
    h1("6. Data Requirements")
    h2("6.1 Conceptual Data Model")
    p("The system persists eight MongoDB collections through Mongoose models. References between "
      "collections use ObjectId foreign keys with population at query time; a small number of "
      "denormalised display fields (vanPlate, driverName, routeName, parentName) are kept for "
      "resilient rendering. All collections carry Mongoose `timestamps` (createdAt, updatedAt).")
    figure("figures/fig_er.png", "Figure 6-1 — Entity-relationship model of the eight collections", 6.5)
    table("Table 6-1 — Collection summary",
          ["Collection", "Model", "Purpose", "Key relationships"],
          [
              ["users", "User", "Accounts for all three roles", "assignedVanId→vans, assignedRouteId→routes, linkedStudents[]→students"],
              ["students", "Student", "Enrolled children and journey status", "parentId→users, vanId→vans, routeId→routes"],
              ["vans", "Van", "Fleet vehicles", "driverId→users, routeId→routes"],
              ["routes", "Route", "Ordered stops, path, school anchor", "assignedVan→vans, assignedDriver→users"],
              ["trips", "Trip", "One run of a route", "vanId, driverId, routeId; embeds currentLocation, emergencyAlert"],
              ["attendances", "Attendance", "Daily boarding custody records", "studentId, tripId, vanId, recordedBy"],
              ["locations", "Location", "GPS telemetry trail", "driverId, vanId, tripId"],
              ["notifications", "Notification", "Announcements and system alerts", "recipientId→users (nullable), relatedTripId→trips"],
          ],
          widths=[0.14, 0.12, 0.32, 0.42])

    h2("6.2 Data Dictionary")
    p("Types use Mongoose notation. **UQ** = unique index; **REQ** = required; PK is the implicit "
      "`_id` ObjectId. Enum values are exhaustive — no other values shall be persisted.")
    h3("6.2.1 users")
    table("Table 6-2 — users collection", DH,
          [
              ["name", "String", "REQ, trimmed", "Full display name"],
              ["email", "String", "REQ, UQ, lowercase, trimmed", "Login identity"],
              ["password", "String", "REQ, min 6, select:false", "bcrypt hash (10 rounds); never returned by default"],
              ["phone", "String", "REQ, trimmed", "Contact number (+92 format)"],
              ["role", "String", "REQ, enum admin|driver|parent, default parent", "RBAC role"],
              ["profileImage", "String", "URL default avatar", "Avatar image URL"],
              ["isActive", "Boolean", "default true", "Deactivation switch (403 when false)"],
              ["licenseNumber", "String", "driver only", "Driving licence code (e.g., DL-GHK-88912)"],
              ["assignedVanId", "ObjectId→Van", "driver only", "Currently assigned vehicle"],
              ["assignedRouteId", "ObjectId→Route", "driver only", "Currently assigned route"],
              ["rating", "Number", "default 4.9", "Service rating shown on cards"],
              ["linkedStudents", "[ObjectId→Student]", "parent only", "Children visible to this parent"],
              ["address", "String", "parent only", "Home address"],
              ["createdAt / updatedAt", "Date", "timestamps", "Audit timestamps"],
          ], widths=DW, font=8.2)
    h3("6.2.2 students")
    table("Table 6-3 — students collection", DH,
          [
              ["name", "String", "REQ, trimmed", "Child's full name"],
              ["studentId", "String", "REQ, UQ (STU-JAP-NNN)", "School identity code"],
              ["class / section", "String", "REQ", "Grade and section (e.g., Grade 8 / A)"],
              ["photo", "String", "URL default", "Child photo URL"],
              ["parentId", "ObjectId→User", "REQ", "Owning guardian account"],
              ["parentName / parentPhone", "String", "denormalised", "Display resilience copies"],
              ["vanId / vanPlate", "ObjectId→Van / String", "denormalised plate", "Assigned vehicle"],
              ["routeId", "ObjectId→Route", "optional", "Assigned route"],
              ["pickupAddress", "String", "REQ", "Stop description"],
              ["pickupCoords", "{lat,lng}", "defaults 27.8485, 69.2735", "Stop coordinates"],
              ["pickupTimeExpected", "String", "default '07:20 AM'", "Scheduled pickup"],
              ["dropoffAddress", "String", "optional", "Drop-off description"],
              ["status", "String", "enum 7 journey states, default Waiting for Pickup", "Current milestone (Fig. 3-1)"],
              ["pickupOrder", "Number", "default 1", "Roster/stop sequence"],
          ], widths=DW, font=8.2)
    h3("6.2.3 vans")
    table("Table 6-4 — vans collection", DH,
          [
              ["registrationNumber", "String", "REQ, UQ, uppercase", "Plate (GS-2024-GHOTKI)"],
              ["model", "String", "REQ", "Make/model (Toyota HiAce Commuter)"],
              ["capacity", "Number", "REQ, min 4, max 60", "Seat count"],
              ["driverId / driverName", "ObjectId→User / String", "optional / denormalised", "Assigned driver"],
              ["routeId / routeName", "ObjectId→Route / String", "optional / denormalised", "Assigned route"],
              ["status", "String", "enum active|maintenance|inactive, default active", "Operational state"],
              ["fuelLevel", "String", "default '85%'", "Fuel gauge display"],
              ["lastMaintenance", "String", "date string", "Last service date"],
              ["insuranceExpiry", "String", "date string", "Insurance validity"],
          ], widths=DW, font=8.2)
    h3("6.2.4 routes (with embedded pickupPoints)")
    table("Table 6-5 — routes collection", DH,
          [
              ["routeName", "String", "REQ, trimmed", "Route title"],
              ["pickupPoints[]", "[Subdoc]", "ordered array", "Stops in pickup order"],
              ["pickupPoints.name", "String", "REQ", "Stop title"],
              ["pickupPoints.lat / lng", "Number", "REQ", "Stop coordinates"],
              ["pickupPoints.time", "String", "default '07:15 AM'", "Scheduled stop time"],
              ["pickupPoints.students[]", "[String]", "names", "Enrolled children at stop"],
              ["pickupPoints.completed", "Boolean", "default false", "Reserved for auto stop detection (R2)"],
              ["pathCoordinates", "[[Number]]", "[lat,lng] pairs", "Drivable polyline"],
              ["schoolLocation", "{name,lat,lng}", "defaults to campus 27.84176, 69.268575", "School anchor"],
              ["assignedVan / assignedDriver", "ObjectId→Van / →User", "optional", "Assignment"],
              ["totalDistance / estimatedDuration", "String", "defaults '8.4 km' / '25 mins'; seed 14.2 km / 35 mins", "Display metadata"],
              ["isActive", "Boolean", "default true", "Route availability"],
          ], widths=DW, font=8.2)
    h3("6.2.5 trips (with embedded currentLocation, emergencyAlert)")
    table("Table 6-6 — trips collection", DH,
          [
              ["vanId / driverId / routeId", "ObjectId", "REQ (all three)", "Run binding"],
              ["startTime", "Date", "default now", "Run start"],
              ["endTime", "Date", "set on Completed", "Run end"],
              ["status", "String", "enum Not Started|In Progress|Paused|Completed, default In Progress", "State machine (Fig. 3-2)"],
              ["currentLocation", "{lat,lng,speed,heading,accuracy,timestamp}", "defaults near Stop 3", "Latest fix (hot read)"],
              ["emergencyAlert.isTriggered", "Boolean", "default false", "SOS latch"],
              ["emergencyAlert.reason", "String", "default 'Emergency Distress Signal'", "Driver-supplied reason"],
              ["emergencyAlert.timestamp / coords", "Date / {lat,lng}", "set on trigger", "SOS time and place"],
          ], widths=DW, font=8.2)
    h3("6.2.6 attendances")
    table("Table 6-7 — attendances collection", DH,
          [
              ["studentId", "ObjectId→Student", "REQ", "Child"],
              ["tripId / vanId", "ObjectId", "optional", "Run context"],
              ["date", "Date", "REQ, default now", "Calendar day key (upsert)"],
              ["pickupTime / dropoffTime", "String", "HH:MM", "Custody timestamps"],
              ["status", "String", "enum Picked Up|Dropped Off|Absent|Waiting, default Waiting", "Daily state"],
              ["recordedBy", "ObjectId→User", "set by server", "Audit actor"],
          ], widths=DW, font=8.2)
    h3("6.2.7 locations")
    table("Table 6-8 — locations collection", DH,
          [
              ["driverId / vanId / tripId", "ObjectId", "REQ (all three)", "Telemetry ownership"],
              ["latitude / longitude", "Number", "REQ", "WGS-84 degrees"],
              ["accuracy", "Number", "default 5", "Metres"],
              ["speed", "Number", "default 0", "km/h"],
              ["heading", "Number", "default 0", "Degrees 0–359"],
              ["timestamp", "Date", "default now", "Fix time (server)"],
          ], widths=DW, font=8.2)
    h3("6.2.8 notifications")
    table("Table 6-9 — notifications collection", DH,
          [
              ["recipientId", "ObjectId→User", "nullable", "null = role broadcast"],
              ["recipientRole", "String", "enum admin|driver|parent|all, default all", "Audience role"],
              ["title / message", "String", "REQ, trimmed", "Content"],
              ["type", "String", "enum info|success|warning|danger, default info", "Severity styling"],
              ["isRead", "Boolean", "default false", "Read flag"],
              ["relatedTripId", "ObjectId→Trip", "optional", "System alert linkage"],
          ], widths=DW, font=8.2)

    h2("6.3 Indexes and Query Patterns")
    table("Table 6-10 — Declared indexes",
          ["Collection", "Index", "Supports"],
          [
              ["users", "email (unique)", "Login lookup, duplicate prevention"],
              ["students", "studentId (unique); parentId; vanId", "Code lookup; parent scoping; driver roster"],
              ["vans", "registrationNumber (unique)", "Plate lookup, duplicate prevention"],
              ["attendances", "studentId + date + tripId (compound)", "Daily upsert and filtered sheets"],
              ["locations", "tripId + timestamp (desc); vanId + timestamp (desc)", "Trail history and latest-fix queries"],
              ["trips", "driverId + status; vanId + status", "Active-trip enforcement and fleet radar"],
              ["notifications", "recipientRole + createdAt (desc); recipientId + createdAt (desc)", "Role/personal feeds (latest 50)"],
          ],
          widths=[0.16, 0.44, 0.40])

    h2("6.4 Data Integrity and Business Rules")
    bullets([
        "**DR-1 Referential consistency:** create/delete flows maintain bidirectional links (parent↔student, driver↔van, route↔van); deletions pull references rather than cascading blindly.",
        "**DR-2 Enum discipline:** all status/type fields accept only the enumerated values; Mongoose validation rejects others with HTTP 400.",
        "**DR-3 Uniqueness:** email, studentId and registrationNumber are unique; duplicate key errors surface as friendly 400 messages.",
        "**DR-4 Daily attendance key:** one record per (student, day); the compound index plus upsert logic prevents duplicates.",
        "**DR-5 Telemetry append-only:** Location documents are never updated or deleted by application flows; they form the audit trail.",
        "**DR-6 Password hygiene:** hashes only; `select:false` prevents accidental exposure; minimum length 6 enforced at schema level.",
        "**DR-7 Denormalised copies:** vanPlate/driverName/routeName/parentName are refreshed by assignment flows; authoritative ids remain the source of truth.",
        "**DR-8 Timestamps:** server clock is authoritative for persistence; client timestamps are carried for display and staleness checks.",
    ])

    h2("6.5 Data Retention, Seeding and Sample Data")
    bullets([
        "**Retention (R1):** trips, attendance and notifications are retained indefinitely in Release 1.0; the Location trail grows per Section 6.6 and may be pruned by a future archival job (Appendix F).",
        "**Seeding:** `npm run seed` drops and recreates the database deterministically: 6 users (1 admin, 2 drivers, 3 parents), 2 vans, 1 route (6 stops, 12 path points), 9 students, 1 active trip, sample attendance and notifications (Appendix D).",
        "**Backups:** production Atlas snapshots or `mongodump` before reseed; reseeding is destructive and shall never run against production data (Chapter 8).",
        "**Sample values:** all coordinates lie on the Ghotki→Adilpur corridor (27.84–27.94 N, 69.26–69.32 E); phone numbers use +92 3XX XXXXXXX; times are PKT strings like '07:15 AM'.",
    ])

    h2("6.6 Data Volume and Growth Estimates")
    table("Table 6-11 — Volume model (single school, 2 vans)",
          ["Collection", "Initial (seed)", "Growth model", "Year-1 estimate"],
          [
              ["users", "6", "+ parents on enrolment", "300–600 docs"],
              ["students", "9", "≈1.5 per parent", "450–900 docs"],
              ["vans / routes", "2 / 1", "fleet expansion", "≤10 / ≤10 docs"],
              ["trips", "1", "2 vans × 2 runs × 200 school days", "≈800 docs"],
              ["attendances", "sample", "students × school days", "≈90k–180k docs"],
              ["locations", "trail", "1 fix/4 s × 35 min × 2 runs × 2 vans × 200 days", "≈4.2M docs (~1.5 GB)"],
              ["notifications", "sample", "announcements + system alerts", "≈5k docs"],
          ],
          widths=[0.16, 0.16, 0.40, 0.28])
    p("The Location collection dominates storage; the compound tripId+timestamp index keeps trail "
      "queries fast, and the 300-point history cap bounds response sizes. Archival/tiering of raw "
      "telemetry older than one academic year is a Release-2 maintenance feature (Appendix F).")
