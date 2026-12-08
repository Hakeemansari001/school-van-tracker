import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  Pause,
  Square,
  UserCheck,
  MapPin,
  ShieldAlert,
  Navigation,
  CheckCircle2,
  RefreshCw,
  Cloud,
  HardDrive,
  Phone,
  Users,
  Car,
  Fuel,
  Radio,
  Flag,
  XCircle,
  Bus,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { toast } from 'sonner';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import LiveMap from '../../components/maps/LiveMap';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import {
  DEMO_ACTIVE_TRIP,
  DEMO_ROUTES,
  DEMO_STUDENTS,
  DEMO_VANS,
} from '../../services/mockData';

const LOCAL_STUDENTS_KEY = 'school_van_students_v1';
const LOCAL_VANS_KEY = 'school_van_vans_v1';
const LOCAL_ROUTES_KEY = 'school_van_routes_v1';
const LOCAL_ATTENDANCE_KEY = 'school_van_attendance_v1';
const LOCAL_DRIVER_TRIP_KEY = 'school_van_driver_trip_v1';

const DEFAULT_STUDENT_PHOTO =
  'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&q=80&w=200';

const getTodayLocalStr = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const readLocalJson = (key, fallback) => {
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

const writeLocalJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
};

const getId = (val) => {
  if (!val) return '';
  if (typeof val === 'object') return val._id || val.id || '';
  return String(val);
};

const normalizeStudentStatus = (status) => {
  if (!status) return 'Waiting';
  if (status === 'Waiting for Pickup') return 'Waiting';
  return status;
};

const getStatusBadgeVariant = (status) => {
  if (status === 'Picked Up' || status === 'Present' || status === 'Arrived at School') return 'success';
  if (status === 'Dropped Off') return 'primary';
  if (status === 'Absent') return 'danger';
  return 'warning';
};

const formatElapsed = (startTime, endTime, status) => {
  if (!startTime) return '--:--';
  const start = new Date(startTime);
  if (Number.isNaN(start.getTime())) return String(startTime);
  const end = status === 'Completed' && endTime ? new Date(endTime) : new Date();
  const diffSec = Math.max(0, Math.floor((end.getTime() - start.getTime()) / 1000));
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  if (hrs > 0) return `${hrs}h ${String(mins).padStart(2, '0')}m`;
  return `${mins}m`;
};

const formatStartTime = (startTime) => {
  if (!startTime) return 'Not started';
  const dt = new Date(startTime);
  if (Number.isNaN(dt.getTime())) return String(startTime);
  return dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const matchStudentsToStop = (stop, stopIdx, allStudents) => {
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

export const DriverDashboard = () => {
  const { user, token, authReady } = useAuth();

  const [loading, setLoading] = useState(true);
  const [isCloudSynced, setIsCloudSynced] = useState(false);
  const [tripActionLoading, setTripActionLoading] = useState(false);
  const [confirmEndTrip, setConfirmEndTrip] = useState(false);
  const [togglingStopIdx, setTogglingStopIdx] = useState(null);
  const [markingStudentId, setMarkingStudentId] = useState(null);

  const [driverProfile, setDriverProfile] = useState(user);
  const [van, setVan] = useState(DEMO_VANS[0]);
  const [route, setRoute] = useState(DEMO_ROUTES[0]);
  const [trip, setTrip] = useState(DEMO_ACTIVE_TRIP);
  const [students, setStudents] = useState(DEMO_STUDENTS);
  const [attendanceDocs, setAttendanceDocs] = useState([]);
  const [localAttendanceMap, setLocalAttendanceMap] = useState(() =>
    readLocalJson(LOCAL_ATTENDANCE_KEY, {})
  );

  const [liveCoords, setLiveCoords] = useState([
    DEMO_ACTIVE_TRIP.currentLocation.lat,
    DEMO_ACTIVE_TRIP.currentLocation.lng,
  ]);
  const [liveSpeed, setLiveSpeed] = useState(DEMO_ACTIVE_TRIP.currentLocation.speed || 42);
  const [liveAccuracy, setLiveAccuracy] = useState(DEMO_ACTIVE_TRIP.currentLocation.accuracy || 5);
  const [liveHeading, setLiveHeading] = useState(DEMO_ACTIVE_TRIP.currentLocation.heading || 40);
  const [lastTelemetry, setLastTelemetry] = useState('Live');
  const [, setClockTick] = useState(0);

  const socketRef = useRef(null);

  // Refresh elapsed timer every 30s while trip is active
  useEffect(() => {
    if (trip?.status !== 'In Progress') return undefined;
    const id = setInterval(() => setClockTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, [trip?.status]);

  const loadDashboard = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    const today = getTodayLocalStr();

    try {
      const [meRes, tripsRes, studentsRes, routesRes, vansRes, attRes] = await Promise.allSettled([
        api.get('/auth/me'),
        api.get('/trips'),
        api.get('/students'),
        api.get('/routes'),
        api.get('/vans'),
        api.get('/attendance', { params: { date: today } }),
      ]);

      let cloudOk = false;

      const meUser =
        meRes.status === 'fulfilled' && meRes.value.data?.user
          ? meRes.value.data.user
          : user;
      if (meRes.status === 'fulfilled' && meRes.value.data?.user) {
        setDriverProfile(meRes.value.data.user);
        cloudOk = true;
      } else {
        setDriverProfile(user);
      }

      const meId = getId(meUser);
      const meVanId = getId(meUser?.assignedVanId);
      const meRouteId = getId(meUser?.assignedRouteId);

      // Resolve Vans
      let resolvedVan = null;
      if (vansRes.status === 'fulfilled' && Array.isArray(vansRes.value.data?.data)) {
        const fetchedVans = vansRes.value.data.data;
        resolvedVan =
          fetchedVans.find((v) => getId(v) === meVanId) ||
          fetchedVans.find((v) => getId(v.driverId) === meId) ||
          fetchedVans[0] ||
          null;
        cloudOk = true;
      } else {
        const localVans = readLocalJson(LOCAL_VANS_KEY, DEMO_VANS);
        const list = Array.isArray(localVans) && localVans.length > 0 ? localVans : DEMO_VANS;
        resolvedVan =
          list.find((v) => getId(v) === meVanId || getId(v.driverId) === meId) || list[0];
      }

      // Resolve Trips
      let resolvedTrip = null;
      if (tripsRes.status === 'fulfilled' && Array.isArray(tripsRes.value.data?.data)) {
        const fetchedTrips = tripsRes.value.data.data;
        resolvedTrip =
          fetchedTrips.find((t) => t.status === 'In Progress' || t.status === 'Paused') ||
          fetchedTrips[0] ||
          null;
        cloudOk = true;
      } else {
        const savedLocalTrip = readLocalJson(LOCAL_DRIVER_TRIP_KEY, null);
        resolvedTrip = savedLocalTrip || DEMO_ACTIVE_TRIP;
      }

      // Resolve Routes
      let resolvedRoute = null;
      if (routesRes.status === 'fulfilled' && Array.isArray(routesRes.value.data?.data)) {
        const fetchedRoutes = routesRes.value.data.data;
        const vanRouteId = getId(resolvedVan?.routeId);
        const tripRouteId = getId(resolvedTrip?.routeId);
        resolvedRoute =
          fetchedRoutes.find((r) => getId(r) === meRouteId) ||
          fetchedRoutes.find((r) => getId(r) === vanRouteId) ||
          fetchedRoutes.find((r) => getId(r) === tripRouteId) ||
          fetchedRoutes.find((r) => getId(r.assignedDriver) === meId) ||
          fetchedRoutes.find((r) => getId(r.assignedVan) === getId(resolvedVan)) ||
          fetchedRoutes[0] ||
          DEMO_ROUTES[0];
        cloudOk = true;
      } else {
        const localRoutes = readLocalJson(LOCAL_ROUTES_KEY, DEMO_ROUTES);
        const list = Array.isArray(localRoutes) && localRoutes.length > 0 ? localRoutes : DEMO_ROUTES;
        resolvedRoute =
          list.find((r) => getId(r) === meRouteId || getId(r.assignedDriver) === meId) ||
          list[0];
      }

      // If trip has populated vanId/routeId details, merge cleanly
      if (resolvedTrip?.vanId && typeof resolvedTrip.vanId === 'object' && !resolvedVan) {
        resolvedVan = resolvedTrip.vanId;
      }
      if (resolvedVan) setVan(resolvedVan);
      if (resolvedRoute) setRoute(resolvedRoute);
      setTrip(resolvedTrip);

      if (resolvedTrip?.currentLocation?.lat && resolvedTrip?.currentLocation?.lng) {
        setLiveCoords([resolvedTrip.currentLocation.lat, resolvedTrip.currentLocation.lng]);
        if (resolvedTrip.currentLocation.speed !== undefined) {
          setLiveSpeed(resolvedTrip.currentLocation.speed);
        }
        if (resolvedTrip.currentLocation.accuracy !== undefined) {
          setLiveAccuracy(resolvedTrip.currentLocation.accuracy);
        }
        if (resolvedTrip.currentLocation.heading !== undefined) {
          setLiveHeading(resolvedTrip.currentLocation.heading);
        }
      } else if (resolvedRoute?.schoolLocation?.lat && resolvedRoute?.schoolLocation?.lng) {
        setLiveCoords([resolvedRoute.schoolLocation.lat, resolvedRoute.schoolLocation.lng]);
      }

      // Resolve Students
      if (studentsRes.status === 'fulfilled' && Array.isArray(studentsRes.value.data?.data)) {
        setStudents(studentsRes.value.data.data);
        cloudOk = true;
      } else {
        const localStudents = readLocalJson(LOCAL_STUDENTS_KEY, DEMO_STUDENTS);
        const list = Array.isArray(localStudents) ? localStudents : DEMO_STUDENTS;
        const targetVanId = getId(resolvedVan);
        const targetPlate = resolvedVan?.registrationNumber;
        const filtered = list.filter(
          (s) =>
            (!targetVanId && !targetPlate) ||
            getId(s.vanId) === targetVanId ||
            (targetPlate && s.vanPlate === targetPlate)
        );
        setStudents(filtered.length > 0 ? filtered : list);
      }

      // Resolve Today's Attendance
      if (attRes.status === 'fulfilled' && Array.isArray(attRes.value.data?.data)) {
        setAttendanceDocs(attRes.value.data.data);
        cloudOk = true;
      } else {
        setAttendanceDocs([]);
        setLocalAttendanceMap(readLocalJson(LOCAL_ATTENDANCE_KEY, {}));
      }

      setIsCloudSynced(cloudOk);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authReady) return;
    loadDashboard();
  }, [authReady, token, loadDashboard]);

  // Socket.IO listener for live telemetry updates
  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;
    if (!socket) return undefined;

    const tripId = getId(trip);
    const joinRoom = () => {
      if (tripId) {
        socket.emit('join_trip_room', tripId);
      }
      socket.emit('join_admin_radar');
    };

    const handleBroadcast = (data) => {
      if (!data?.latitude || !data?.longitude) return;
      if (tripId && data.tripId && String(data.tripId) !== String(tripId)) return;

      setLiveCoords([data.latitude, data.longitude]);
      if (data.speed !== undefined) setLiveSpeed(data.speed);
      if (data.accuracy !== undefined) setLiveAccuracy(data.accuracy);
      if (data.heading !== undefined) setLiveHeading(data.heading);
      setLastTelemetry(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };

    socket.on('connect', joinRoom);
    joinRoom();
    socket.on('van_location_broadcast', handleBroadcast);

    return () => {
      socket.off('connect', joinRoom);
      socket.off('van_location_broadcast', handleBroadcast);
    };
  }, [trip]);

  // Merge student records with today's attendance
  const enrichedStudents = useMemo(() => {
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
  }, [students, attendanceDocs, localAttendanceMap, isCloudSynced]);

  const tripStatus = trip?.status || 'Not Started';
  const pickupPoints = Array.isArray(route?.pickupPoints) ? route.pickupPoints : [];
  const completedStopsCount = pickupPoints.filter((pt) => Boolean(pt.completed)).length;
  const pendingStopsCount = Math.max(pickupPoints.length - completedStopsCount, 0);
  const nextStopIndex = pickupPoints.findIndex((pt) => !pt.completed);
  const nextStop = nextStopIndex >= 0 ? pickupPoints[nextStopIndex] : null;

  const pickedUpCount = enrichedStudents.filter((s) =>
    ['Picked Up', 'Present', 'Arrived at School', 'On The Way', 'Dropped Off'].includes(s.effectiveStatus)
  ).length;
  const droppedOffCount = enrichedStudents.filter((s) => s.effectiveStatus === 'Dropped Off').length;
  const absentCount = enrichedStudents.filter((s) => s.effectiveStatus === 'Absent').length;
  const waitingCount = Math.max(enrichedStudents.length - pickedUpCount - absentCount, 0);

  const nextStopStudents = useMemo(() => {
    if (!nextStop || nextStopIndex < 0) return [];
    return matchStudentsToStop(nextStop, nextStopIndex, enrichedStudents);
  }, [nextStop, nextStopIndex, enrichedStudents]);

  // Trip Lifecycle Handlers
  const handleStartTrip = async () => {
    setTripActionLoading(true);
    setConfirmEndTrip(false);
    const initialLocation = {
      lat: liveCoords[0] || route?.schoolLocation?.lat || 27.84176,
      lng: liveCoords[1] || route?.schoolLocation?.lng || 69.268575,
      speed: 0,
      heading: 0,
      accuracy: 5,
      timestamp: new Date().toISOString(),
    };

    try {
      if (isCloudSynced) {
        const res = await api.post('/trips/start', { initialLocation });
        if (res.data?.data) {
          setTrip(res.data.data);
          if (res.data.data.routeId && typeof res.data.data.routeId === 'object') {
            setRoute((prev) => ({ ...prev, ...res.data.data.routeId }));
          } else {
            setRoute((prev) => ({
              ...prev,
              pickupPoints: (prev?.pickupPoints || []).map((pt) => ({ ...pt, completed: false })),
            }));
          }
          toast.success(res.data.message || 'Trip started successfully!');
        }
      } else {
        const localTrip = {
          ...(trip || DEMO_ACTIVE_TRIP),
          id: getId(trip) || `trip_local_${Date.now()}`,
          status: 'In Progress',
          startTime: new Date().toISOString(),
          endTime: null,
          currentLocation: initialLocation,
        };
        setTrip(localTrip);
        writeLocalJson(LOCAL_DRIVER_TRIP_KEY, localTrip);

        const resetPoints = pickupPoints.map((pt) => ({ ...pt, completed: false }));
        const updatedRoute = { ...route, pickupPoints: resetPoints };
        setRoute(updatedRoute);
        const allLocalRoutes = readLocalJson(LOCAL_ROUTES_KEY, DEMO_ROUTES);
        if (Array.isArray(allLocalRoutes)) {
          writeLocalJson(
            LOCAL_ROUTES_KEY,
            allLocalRoutes.map((r) => (getId(r) === getId(route) ? updatedRoute : r))
          );
        }
        toast.success('Trip started (Local Mode)');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not start trip.');
    } finally {
      setTripActionLoading(false);
    }
  };

  const handleUpdateTripStatus = async (nextStatus) => {
    if (nextStatus === 'Completed' && !confirmEndTrip) {
      setConfirmEndTrip(true);
      return;
    }

    setTripActionLoading(true);
    setConfirmEndTrip(false);
    const tripId = getId(trip);

    try {
      if (isCloudSynced && tripId && !String(tripId).startsWith('trip_')) {
        const res = await api.put(`/trips/${tripId}/status`, { status: nextStatus });
        if (res.data?.data) {
          setTrip(res.data.data);
        } else {
          setTrip((prev) => ({
            ...prev,
            status: nextStatus,
            ...(nextStatus === 'Completed' ? { endTime: new Date().toISOString() } : {}),
          }));
        }
        toast.success(
          nextStatus === 'Paused'
            ? 'Trip paused.'
            : nextStatus === 'Completed'
            ? 'Trip completed and logged.'
            : 'Trip resumed!'
        );
      } else {
        const updatedTrip = {
          ...(trip || DEMO_ACTIVE_TRIP),
          status: nextStatus,
          ...(nextStatus === 'Completed' ? { endTime: new Date().toISOString() } : {}),
        };
        setTrip(updatedTrip);
        writeLocalJson(LOCAL_DRIVER_TRIP_KEY, updatedTrip);
        toast.success(`Trip marked as ${nextStatus} (Local Mode)`);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update trip status.');
    } finally {
      setTripActionLoading(false);
    }
  };

  // Interactive Stop Checklist Toggle
  const handleToggleStop = async (idx) => {
    const targetStop = pickupPoints[idx];
    if (!targetStop) return;
    const nextCompleted = !targetStop.completed;
    const routeId = getId(route);

    setTogglingStopIdx(idx);
    try {
      if (isCloudSynced && routeId && !String(routeId).startsWith('route_')) {
        const res = await api.put(`/routes/${routeId}/stops/${idx}`, { completed: nextCompleted });
        if (res.data?.data) {
          setRoute(res.data.data);
        }
        toast.success(
          nextCompleted
            ? `Completed ${targetStop.name}`
            : `Re-opened ${targetStop.name}`
        );
      } else {
        const updatedPoints = pickupPoints.map((pt, i) =>
          i === idx ? { ...pt, completed: nextCompleted } : pt
        );
        const updatedRoute = { ...route, pickupPoints: updatedPoints };
        setRoute(updatedRoute);
        const localRoutes = readLocalJson(LOCAL_ROUTES_KEY, DEMO_ROUTES);
        if (Array.isArray(localRoutes)) {
          writeLocalJson(
            LOCAL_ROUTES_KEY,
            localRoutes.map((r) => (getId(r) === routeId ? updatedRoute : r))
          );
        }
        toast.success(
          `${nextCompleted ? 'Completed' : 'Re-opened'} ${targetStop.name} (Local Mode)`
        );
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not update stop status.');
    } finally {
      setTogglingStopIdx(null);
    }
  };

  // Quick Boarding Attendance Mark right from Dashboard
  const handleQuickMarkStudent = async (student, newStatus) => {
    const sid = getId(student);
    const today = getTodayLocalStr();
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMarkingStudentId(sid);

    try {
      if (isCloudSynced) {
        const res = await api.post('/attendance', {
          studentId: sid,
          tripId: getId(trip) || undefined,
          vanId: getId(van) || undefined,
          status: newStatus,
          date: today,
        });
        const savedDoc = res.data?.data;
        if (savedDoc) {
          setAttendanceDocs((prev) => [
            savedDoc,
            ...prev.filter((item) => getId(item.studentId) !== sid),
          ]);
        }
        setStudents((prev) =>
          prev.map((s) =>
            getId(s) === sid
              ? { ...s, status: newStatus === 'Waiting' ? 'Waiting for Pickup' : newStatus }
              : s
          )
        );
        toast.success(`${student.name} marked as "${newStatus}"`);
      } else {
        const nextMap = { ...localAttendanceMap };
        const dayRecords = { ...(nextMap[today] || {}) };
        dayRecords[sid] = {
          status: newStatus,
          pickupTime:
            newStatus === 'Picked Up' || newStatus === 'Present'
              ? timeStr
              : dayRecords[sid]?.pickupTime || '--',
          dropoffTime: newStatus === 'Dropped Off' ? timeStr : '--',
          van: van?.registrationNumber || student.vanPlate || 'Assigned Van',
        };
        nextMap[today] = dayRecords;
        setLocalAttendanceMap(nextMap);
        writeLocalJson(LOCAL_ATTENDANCE_KEY, nextMap);

        const updatedStudents = students.map((s) =>
          getId(s) === sid
            ? { ...s, status: newStatus === 'Waiting' ? 'Waiting for Pickup' : newStatus }
            : s
        );
        setStudents(updatedStudents);
        writeLocalJson(LOCAL_STUDENTS_KEY, updatedStudents);
        toast.success(`${student.name} marked as "${newStatus}" (Local Mode)`);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update boarding status.');
    } finally {
      setMarkingStudentId(null);
    }
  };

  const tripBadgeVariant =
    tripStatus === 'In Progress'
      ? 'success'
      : tripStatus === 'Paused'
      ? 'warning'
      : tripStatus === 'Completed'
      ? 'primary'
      : 'default';

  const schoolLat = route?.schoolLocation?.lat || 27.84176;
  const schoolLng = route?.schoolLocation?.lng || 69.268575;
  const schoolName =
    route?.schoolLocation?.name || 'Jeejal Aman Public Higher Secondary School (Bhittai Abad Ghotki)';

  return (
    <div className="space-y-6">
      {/* Emergency SOS Active Alert Banner */}
      {trip?.emergencyAlert?.isTriggered && (
        <div className="p-4 rounded-2xl bg-rose-600 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-6 h-6 shrink-0" />
            <div>
              <h3 className="font-extrabold text-sm">EMERGENCY SOS ALERT ACTIVE</h3>
              <p className="text-xs text-rose-100">
                {trip.emergencyAlert.reason || 'Distress signal dispatched to school administration.'}
              </p>
            </div>
          </div>
          <Link
            to="/driver/sos"
            className="px-4 py-2 rounded-xl bg-white text-rose-700 font-bold text-xs hover:bg-rose-50 transition-colors shrink-0 text-center"
          >
            View SOS Dispatch
          </Link>
        </div>
      )}

      {/* Top Cockpit Banner & Trip Lifecycle Controls */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-navy-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-300 bg-blue-950/70 px-3 py-1 rounded-full border border-blue-800/70">
                Vehicle: {van?.registrationNumber || 'GS-2024-GHOTKI'}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                  isCloudSynced
                    ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'
                    : 'bg-amber-500/20 text-amber-200 border-amber-400/30'
                }`}
              >
                {isCloudSynced ? <Cloud className="w-3 h-3" /> : <HardDrive className="w-3 h-3" />}
                {isCloudSynced ? 'Live MongoDB' : 'Local Mode'}
              </span>
              {van?.fuelLevel && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/10 text-slate-200 border border-white/10">
                  <Fuel className="w-3 h-3 text-emerald-400" />
                  Fuel {van.fuelLevel}
                </span>
              )}
            </div>

            <h2 className="text-2xl font-black tracking-tight pt-1">
              {driverProfile?.name ? `Welcome, ${driverProfile.name}` : 'Driver Control Cockpit'}
            </h2>
            <p className="text-xs text-slate-300 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>Route: <strong className="text-white">{route?.routeName || 'Ghotki to Adilpur Route'}</strong></span>
              <span className="text-slate-500">&bull;</span>
              <span>{route?.totalDistance || '14.2 km'} ({route?.estimatedDuration || '35 mins'})</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="px-3.5 py-2 rounded-2xl bg-white/5 border border-white/10 text-xs">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Started / Elapsed</span>
              <span className="font-mono font-bold text-white">
                {formatStartTime(trip?.startTime)} &bull; {formatElapsed(trip?.startTime, trip?.endTime, tripStatus)}
              </span>
            </div>

            <Badge variant={tripBadgeVariant} size="lg">
              <span
                className={`w-2 h-2 rounded-full ${
                  tripStatus === 'In Progress'
                    ? 'bg-emerald-500 animate-pulse'
                    : tripStatus === 'Paused'
                    ? 'bg-amber-500'
                    : 'bg-slate-400'
                }`}
              />
              {tripStatus.toUpperCase()}
            </Badge>

            <button
              type="button"
              onClick={() => loadDashboard()}
              disabled={loading}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/10 transition-colors"
              title="Refresh Dashboard Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Big Touch-Friendly Trip Controls */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <button
            type="button"
            onClick={handleStartTrip}
            disabled={tripActionLoading || tripStatus === 'In Progress' || tripStatus === 'Paused'}
            className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-md transition-all"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>{tripStatus === 'Completed' ? 'Start New Trip' : 'Start Trip'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleUpdateTripStatus('Paused')}
            disabled={tripActionLoading || tripStatus !== 'In Progress'}
            className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl font-bold text-xs bg-amber-600 hover:bg-amber-500 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-md transition-all"
          >
            <Pause className="w-4 h-4" />
            <span>Pause Trip</span>
          </button>

          <button
            type="button"
            onClick={() => handleUpdateTripStatus('In Progress')}
            disabled={tripActionLoading || tripStatus !== 'Paused'}
            className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-md transition-all"
          >
            <Play className="w-4 h-4" />
            <span>Resume Trip</span>
          </button>

          {confirmEndTrip ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleUpdateTripStatus('Completed')}
                disabled={tripActionLoading}
                className="flex-1 py-3.5 px-3 rounded-xl font-bold text-xs bg-rose-600 hover:bg-rose-500 text-white shadow-md transition-all"
              >
                Confirm End
              </button>
              <button
                type="button"
                onClick={() => setConfirmEndTrip(false)}
                className="py-3.5 px-3 rounded-xl font-bold text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 transition-all"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleUpdateTripStatus('Completed')}
              disabled={tripActionLoading || tripStatus === 'Completed' || tripStatus === 'Not Started'}
              className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl font-bold text-xs bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-md transition-all"
            >
              <Square className="w-4 h-4 fill-white" />
              <span>End Trip</span>
            </button>
          )}
        </div>
      </div>

      {/* Dynamic KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Assigned Students"
          value={enrichedStudents.length}
          subtitle={`${waitingCount} waiting • ${absentCount} absent`}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Pickups Done"
          value={pickedUpCount}
          subtitle={
            droppedOffCount > 0
              ? `${droppedOffCount} dropped off today`
              : `${enrichedStudents.length > 0 ? Math.round((pickedUpCount / enrichedStudents.length) * 100) : 0}% boarded`
          }
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Stops Pending"
          value={`${pendingStopsCount} / ${pickupPoints.length}`}
          subtitle={`${completedStopsCount} stops completed`}
          icon={MapPin}
          color="amber"
        />
        <StatCard
          title="Next Stop"
          value={nextStop ? `Stop ${nextStopIndex + 1}` : 'School'}
          subtitle={
            nextStop
              ? `${nextStop.name.replace(/^Stop\s*\d+\s*:\s*/i, '')} (${nextStop.time})`
              : 'All stops completed — head to school'
          }
          icon={Navigation}
          color="indigo"
        />
      </div>

      {/* Main Operations Grid: Left = Stop Progression Checklist, Right = Next Stop Boarding + Live Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Today's Stop Order Checklist */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Today&apos;s Stop Order Checklist</h3>
              <p className="text-[11px] text-slate-500">
                Tap any stop to mark arrival/completion. Syncs live to parent &amp; admin maps.
              </p>
            </div>
            <Link
              to="/driver/route"
              className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1 shrink-0"
            >
              <span>Full Route</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {pickupPoints.map((pt, idx) => {
              const isCompleted = Boolean(pt.completed);
              const isNext = idx === nextStopIndex;
              const stopStudents = matchStudentsToStop(pt, idx, enrichedStudents);
              const isBusy = togglingStopIdx === idx;

              return (
                <div
                  key={pt._id || idx}
                  className={`p-3.5 rounded-2xl border transition-all space-y-2.5 ${
                    isCompleted
                      ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                      : isNext
                      ? 'bg-blue-50/80 border-blue-300 text-blue-950 shadow-xs'
                      : 'bg-slate-50/80 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 ${
                          isCompleted
                            ? 'bg-emerald-600 text-white'
                            : isNext
                            ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {isCompleted ? '✓' : idx + 1}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-bold text-xs sm:text-sm">{pt.name}</p>
                          {isNext && (
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-600 text-white">
                              Next Up
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Scheduled: <span className="font-mono font-semibold text-slate-700">{pt.time || '07:15 AM'}</span>
                          {pt.students?.length > 0 && ` • ${pt.students.length} student(s)`}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleStop(idx)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all shrink-0 flex items-center gap-1 disabled:opacity-50 ${
                        isCompleted
                          ? 'bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                          : isNext
                          ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700 shadow-xs'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {isCompleted ? (
                        <>
                          <RotateCcw className="w-3 h-3" />
                          <span>Undo</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Mark Done</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Students at this stop with live status */}
                  {stopStudents.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pl-10">
                      {stopStudents.map((st) => (
                        <span
                          key={st.id}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                            st.effectiveStatus === 'Picked Up' || st.effectiveStatus === 'Present'
                              ? 'bg-emerald-100/80 text-emerald-800 border-emerald-200'
                              : st.effectiveStatus === 'Dropped Off'
                              ? 'bg-blue-100/80 text-blue-800 border-blue-200'
                              : st.effectiveStatus === 'Absent'
                              ? 'bg-rose-100/80 text-rose-800 border-rose-200'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          <span>{st.name}</span>
                          <span className="text-[10px] opacity-75">({st.effectiveStatus})</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    pt.students?.length > 0 && (
                      <div className="text-[11px] text-slate-500 pl-10">
                        Boarding: {pt.students.join(', ')}
                      </div>
                    )
                  )}
                </div>
              );
            })}

            {/* Final Destination: School Gate */}
            <div
              className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                !nextStop && pickupPoints.length > 0
                  ? 'bg-blue-50 border-blue-300 text-blue-950'
                  : 'bg-slate-900 text-white border-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-black text-xs shrink-0">
                  <Flag className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-bold text-xs sm:text-sm">{schoolName}</p>
                  <p className={`text-[11px] ${!nextStop && pickupPoints.length > 0 ? 'text-blue-700' : 'text-slate-400'}`}>
                    Final Destination &bull; Main School Gate
                  </p>
                </div>
              </div>
              <Link
                to="/driver/attendance"
                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold shrink-0"
              >
                Drop-off Roll
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: Next Stop Quick Boarding + Live Route Map Preview */}
        <div className="lg:col-span-5 space-y-6">
          {/* Next Stop Quick Boarding Panel */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600">
                  {nextStop ? `Next Stop Action • Stop ${nextStopIndex + 1}` : 'All Pickup Stops Complete'}
                </span>
                <h3 className="font-bold text-slate-900 text-sm mt-0.5">
                  {nextStop ? nextStop.name : 'Ready for School Drop-Off'}
                </h3>
              </div>
              {nextStop?.time && (
                <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                  {nextStop.time}
                </span>
              )}
            </div>

            {nextStop ? (
              <>
                {nextStopStudents.length > 0 ? (
                  <div className="space-y-3">
                    {nextStopStudents.map((st) => {
                      const isBusy = markingStudentId === st.id;
                      return (
                        <div
                          key={st.id}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={st.photo || DEFAULT_STUDENT_PHOTO}
                                alt={st.name}
                                onError={(e) => {
                                  e.currentTarget.src = DEFAULT_STUDENT_PHOTO;
                                }}
                                className="w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-bold text-xs text-slate-900 truncate">{st.name}</p>
                                <p className="text-[11px] text-slate-500 truncate">
                                  {st.class}{st.section ? `-${st.section}` : ''} &bull; {st.parentName}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {st.parentPhone && (
                                <a
                                  href={`tel:${st.parentPhone}`}
                                  className="p-1.5 rounded-lg bg-white border border-slate-200 text-blue-600 hover:bg-blue-50"
                                  title={`Call ${st.parentName}: ${st.parentPhone}`}
                                >
                                  <Phone className="w-3.5 h-3.5" />
                                </a>
                              )}
                              <Badge variant={getStatusBadgeVariant(st.effectiveStatus)} size="sm">
                                {st.effectiveStatus}
                              </Badge>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleQuickMarkStudent(st, 'Picked Up')}
                              className={`py-1.5 px-2 rounded-lg border flex items-center justify-center gap-1 transition-all disabled:opacity-50 ${
                                st.effectiveStatus === 'Picked Up'
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                              }`}
                            >
                              <Bus className="w-3 h-3" />
                              <span>Pick Up</span>
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleQuickMarkStudent(st, 'Dropped Off')}
                              className={`py-1.5 px-2 rounded-lg border flex items-center justify-center gap-1 transition-all disabled:opacity-50 ${
                                st.effectiveStatus === 'Dropped Off'
                                  ? 'bg-blue-600 text-white border-blue-600'
                                  : 'bg-white text-blue-700 border-blue-200 hover:bg-blue-50'
                              }`}
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Drop Off</span>
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleQuickMarkStudent(st, 'Absent')}
                              className={`py-1.5 px-2 rounded-lg border flex items-center justify-center gap-1 transition-all disabled:opacity-50 ${
                                st.effectiveStatus === 'Absent'
                                  ? 'bg-rose-600 text-white border-rose-600'
                                  : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'
                              }`}
                            >
                              <XCircle className="w-3 h-3" />
                              <span>Absent</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    No student records linked directly to this stop yet.
                  </p>
                )}

                <button
                  type="button"
                  disabled={togglingStopIdx === nextStopIndex}
                  onClick={() => handleToggleStop(nextStopIndex)}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Complete Stop {nextStopIndex + 1} &amp; Advance</span>
                </button>
              </>
            ) : (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-2">
                <p className="font-bold">All route stops are marked completed!</p>
                <p className="text-[11px] text-emerald-700">
                  Proceed to {schoolName} and mark students as Dropped Off in Boarding Attendance.
                </p>
                <Link
                  to="/driver/attendance"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-[11px] hover:bg-emerald-700"
                >
                  <span>Open Boarding Attendance</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* Live Telemetry & Mini Map */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Radio className={`w-4 h-4 ${tripStatus === 'In Progress' ? 'text-emerald-600 animate-pulse' : 'text-slate-400'}`} />
                  <span>Live Route Radar</span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  Speed: <strong>{liveSpeed} km/h</strong> &bull; Updated: <strong>{lastTelemetry}</strong>
                </p>
              </div>
              <Link
                to="/driver/trip"
                className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold hover:bg-blue-100 transition-colors"
              >
                Open GPS Stream
              </Link>
            </div>

            <LiveMap
              vanPosition={liveCoords}
              heading={liveHeading}
              speed={liveSpeed}
              accuracy={liveAccuracy}
              schoolPosition={[schoolLat, schoolLng]}
              schoolName={schoolName}
              pickupPoints={pickupPoints}
              pathCoordinates={route?.pathCoordinates || []}
              vanPlate={van?.registrationNumber || 'GS-2024-GHOTKI'}
              driverName={driverProfile?.name || 'Driver'}
              lastUpdated={lastTelemetry}
              height="270px"
            />
          </div>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/driver/trip"
          className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs hover:border-blue-500 hover:shadow-md transition-all flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-xs">Active GPS Radar</h4>
              <p className="text-[11px] text-slate-500">Broadcast live coordinates</p>
            </div>
          </div>
          <span className="text-blue-600 font-bold">&rarr;</span>
        </Link>

        <Link
          to="/driver/attendance"
          className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs hover:border-emerald-500 hover:shadow-md transition-all flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-xs">Boarding Roll</h4>
              <p className="text-[11px] text-slate-500">Full student attendance</p>
            </div>
          </div>
          <span className="text-emerald-600 font-bold">&rarr;</span>
        </Link>

        <Link
          to="/driver/van"
          className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs hover:border-indigo-500 hover:shadow-md transition-all flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-xs">Vehicle &amp; Route</h4>
              <p className="text-[11px] text-slate-500">{van?.registrationNumber || 'Van Status'}</p>
            </div>
          </div>
          <span className="text-indigo-600 font-bold">&rarr;</span>
        </Link>

        <Link
          to="/driver/sos"
          className="bg-rose-50/70 p-4 rounded-2xl border border-rose-200 shadow-xs hover:bg-rose-100/70 transition-all flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-600 text-white">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-rose-900 text-xs">Emergency SOS</h4>
              <p className="text-[11px] text-rose-700">Dispatch distress alert</p>
            </div>
          </div>
          <span className="text-rose-600 font-bold">&rarr;</span>
        </Link>
      </div>
    </div>
  );
};

export default DriverDashboard;
