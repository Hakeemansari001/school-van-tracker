import api from '../services/api';
import {
  DEMO_ACTIVE_TRIP,
  DEMO_ROUTES,
  DEMO_STUDENTS,
  DEMO_VANS,
} from '../services/mockData';

export const LOCAL_STUDENTS_KEY = 'school_van_students_v1';
export const LOCAL_VANS_KEY = 'school_van_vans_v1';
export const LOCAL_ROUTES_KEY = 'school_van_routes_v1';
export const LOCAL_ATTENDANCE_KEY = 'school_van_attendance_v1';
export const LOCAL_DRIVER_TRIP_KEY = 'school_van_driver_trip_v1';
export const LOCAL_DRIVER_INSPECTION_KEY = 'school_van_driver_inspection_v1';
export const LOCAL_DRIVER_SOS_KEY = 'school_van_driver_sos_v1';

export const DEFAULT_STUDENT_PHOTO =
  'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&q=80&w=200';

export const DEFAULT_DRIVER_PHOTO =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250';

export const getTodayLocalStr = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const readLocalJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
};

export const writeLocalJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
};

export const getId = (val) => {
  if (!val) return '';
  if (typeof val === 'object') return val._id || val.id || '';
  return String(val);
};

export const normalizeStudentStatus = (status) => {
  if (!status) return 'Waiting';
  if (status === 'Waiting for Pickup') return 'Waiting';
  return status;
};

export const getStatusBadgeVariant = (status) => {
  if (status === 'Picked Up' || status === 'Present' || status === 'Arrived at School') return 'success';
  if (status === 'Dropped Off') return 'primary';
  if (status === 'Absent') return 'danger';
  return 'warning';
};

export const matchStudentsToStop = (stop, stopIdx, allStudents) => {
  const stopNames = Array.isArray(stop?.students)
    ? stop.students.map((n) => String(n).trim().toLowerCase())
    : [];
  const stopNumberToken = `stop ${stopIdx + 1}`;
  const stopTitleToken = String(stop?.name || '')
    .replace(/^stop\s*\d+\s*:\s*/i, '')
    .split(/[(,/]/)[0]
    .trim()
    .toLowerCase();

  return allStudents.filter((std) => {
    const stdName = String(std.name || '').trim().toLowerCase();
    if (stopNames.includes(stdName)) return true;

    const addr = String(std.pickupAddress || '').toLowerCase();
    if (addr.includes(stopNumberToken)) return true;
    if (stopTitleToken && stopTitleToken.length >= 4 && addr.includes(stopTitleToken)) return true;

    if (
      std.pickupCoords?.lat &&
      std.pickupCoords?.lng &&
      stop?.lat &&
      stop?.lng &&
      Math.abs(Number(std.pickupCoords.lat) - Number(stop.lat)) < 0.002 &&
      Math.abs(Number(std.pickupCoords.lng) - Number(stop.lng)) < 0.002
    ) {
      return true;
    }

    return false;
  });
};

export const fetchDriverWorkspaceData = async (fallbackUser) => {
  const today = getTodayLocalStr();

  const [meRes, tripsRes, studentsRes, routesRes, vansRes, attRes] = await Promise.allSettled([
    api.get('/auth/me'),
    api.get('/trips'),
    api.get('/students'),
    api.get('/routes'),
    api.get('/vans'),
    api.get('/attendance', { params: { date: today } }),
  ]);

  let cloudSynced = false;

  const driverProfile =
    meRes.status === 'fulfilled' && meRes.value.data?.user
      ? meRes.value.data.user
      : fallbackUser;

  if (meRes.status === 'fulfilled' && meRes.value.data?.user) {
    cloudSynced = true;
  }

  const meId = getId(driverProfile);
  const meVanId = getId(driverProfile?.assignedVanId);
  const meRouteId = getId(driverProfile?.assignedRouteId);

  let van = null;
  if (vansRes.status === 'fulfilled' && Array.isArray(vansRes.value.data?.data)) {
    const fetchedVans = vansRes.value.data.data;
    van =
      fetchedVans.find((v) => getId(v) === meVanId) ||
      fetchedVans.find((v) => getId(v.driverId) === meId) ||
      fetchedVans[0] ||
      null;
    cloudSynced = true;
  } else {
    const localVans = readLocalJson(LOCAL_VANS_KEY, DEMO_VANS);
    const list = Array.isArray(localVans) && localVans.length > 0 ? localVans : DEMO_VANS;
    van = list.find((v) => getId(v) === meVanId || getId(v.driverId) === meId) || list[0];
  }

  let trip = null;
  if (tripsRes.status === 'fulfilled' && Array.isArray(tripsRes.value.data?.data)) {
    const fetchedTrips = tripsRes.value.data.data;
    trip =
      fetchedTrips.find((t) => t.status === 'In Progress' || t.status === 'Paused') ||
      fetchedTrips[0] ||
      null;
    cloudSynced = true;
  } else {
    trip = readLocalJson(LOCAL_DRIVER_TRIP_KEY, DEMO_ACTIVE_TRIP);
  }

  let route = null;
  if (routesRes.status === 'fulfilled' && Array.isArray(routesRes.value.data?.data)) {
    const fetchedRoutes = routesRes.value.data.data;
    const vanRouteId = getId(van?.routeId);
    const tripRouteId = getId(trip?.routeId);
    route =
      fetchedRoutes.find((r) => getId(r) === meRouteId) ||
      fetchedRoutes.find((r) => getId(r) === vanRouteId) ||
      fetchedRoutes.find((r) => getId(r) === tripRouteId) ||
      fetchedRoutes.find((r) => getId(r.assignedDriver) === meId) ||
      fetchedRoutes.find((r) => getId(r.assignedVan) === getId(van)) ||
      fetchedRoutes[0] ||
      DEMO_ROUTES[0];
    cloudSynced = true;
  } else {
    const localRoutes = readLocalJson(LOCAL_ROUTES_KEY, DEMO_ROUTES);
    const list = Array.isArray(localRoutes) && localRoutes.length > 0 ? localRoutes : DEMO_ROUTES;
    route =
      list.find((r) => getId(r) === meRouteId || getId(r.assignedDriver) === meId) ||
      list[0];
  }

  if (trip?.vanId && typeof trip.vanId === 'object' && !van) {
    van = trip.vanId;
  }

  let students = [];
  if (studentsRes.status === 'fulfilled' && Array.isArray(studentsRes.value.data?.data)) {
    students = studentsRes.value.data.data;
    cloudSynced = true;
  } else {
    const localStudents = readLocalJson(LOCAL_STUDENTS_KEY, DEMO_STUDENTS);
    const list = Array.isArray(localStudents) ? localStudents : DEMO_STUDENTS;
    const targetVanId = getId(van);
    const targetPlate = van?.registrationNumber;
    const filtered = list.filter(
      (s) =>
        (!targetVanId && !targetPlate) ||
        getId(s.vanId) === targetVanId ||
        (targetPlate && s.vanPlate === targetPlate)
    );
    students = filtered.length > 0 ? filtered : list;
  }

  let attendanceDocs = [];
  if (attRes.status === 'fulfilled' && Array.isArray(attRes.value.data?.data)) {
    attendanceDocs = attRes.value.data.data;
    cloudSynced = true;
  }

  return {
    cloudSynced,
    driverProfile,
    van: van || DEMO_VANS[0],
    route: route || DEMO_ROUTES[0],
    trip,
    students,
    attendanceDocs,
  };
};

export const mergeStudentsWithAttendance = (
  students,
  attendanceDocs,
  localAttendanceMap,
  isCloudSynced
) => {
  const today = getTodayLocalStr();
  const docByStudentId = new Map();

  if (isCloudSynced) {
    for (const rec of attendanceDocs) {
      const sid = getId(rec.studentId);
      if (sid && !docByStudentId.has(sid)) {
        docByStudentId.set(sid, rec);
      }
    }
  }

  const localDayMap = localAttendanceMap[today] || {};

  return students.map((std) => {
    const sid = getId(std);
    const doc = docByStudentId.get(sid);
    const localEntry = !isCloudSynced ? localDayMap[sid] : null;
    const effectiveStatus = doc?.status || localEntry?.status || normalizeStudentStatus(std.status);

    return {
      ...std,
      id: sid,
      effectiveStatus,
      pickupTime: doc?.pickupTime || localEntry?.pickupTime || null,
      dropoffTime: doc?.dropoffTime || localEntry?.dropoffTime || null,
    };
  });
};
