import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, UserCheck, Car, Compass, ArrowRight, RefreshCw, Cloud, HardDrive
} from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import AttendanceChart from '../../components/charts/AttendanceChart';
import TripPerformanceChart from '../../components/charts/TripPerformanceChart';
import LiveMap from '../../components/maps/LiveMap';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import {
  DEMO_STUDENTS, DEMO_DRIVERS, DEMO_VANS, DEMO_ROUTES, DEMO_ACTIVE_TRIP, DEMO_NOTIFICATIONS
} from '../../services/mockData';

const getTodayLocalStr = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const readLocalList = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
};

export const AdminDashboard = () => {
  const { token, authReady } = useAuth();
  const [loading, setLoading] = useState(true);
  const [isCloudSynced, setIsCloudSynced] = useState(false);

  const [students, setStudents] = useState(DEMO_STUDENTS);
  const [drivers, setDrivers] = useState(DEMO_DRIVERS);
  const [vans, setVans] = useState(DEMO_VANS);
  const [routes, setRoutes] = useState(DEMO_ROUTES);
  const [trips, setTrips] = useState([DEMO_ACTIVE_TRIP]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS);

  const [liveCoords, setLiveCoords] = useState([
    DEMO_ACTIVE_TRIP.currentLocation.lat,
    DEMO_ACTIVE_TRIP.currentLocation.lng,
  ]);
  const [liveSpeed, setLiveSpeed] = useState(DEMO_ACTIVE_TRIP.currentLocation.speed || 42);
  const [liveAccuracy, setLiveAccuracy] = useState(DEMO_ACTIVE_TRIP.currentLocation.accuracy || 5);

  const socketRef = useRef(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    const today = getTodayLocalStr();

    try {
      const [
        studentsRes,
        driversRes,
        vansRes,
        routesRes,
        tripsRes,
        attRes,
        notifRes,
      ] = await Promise.allSettled([
        api.get('/students'),
        api.get('/drivers'),
        api.get('/vans'),
        api.get('/routes'),
        api.get('/trips'),
        api.get(`/attendance?date=${today}`),
        api.get('/notifications'),
      ]);

      let anyCloudSuccess = false;

      if (studentsRes.status === 'fulfilled' && Array.isArray(studentsRes.value.data?.data)) {
        setStudents(studentsRes.value.data.data);
        anyCloudSuccess = true;
      } else {
        setStudents(readLocalList('school_van_students_v1', DEMO_STUDENTS));
      }

      if (driversRes.status === 'fulfilled' && Array.isArray(driversRes.value.data?.data)) {
        setDrivers(driversRes.value.data.data);
        anyCloudSuccess = true;
      } else {
        setDrivers(readLocalList('school_van_drivers_v1', DEMO_DRIVERS));
      }

      if (vansRes.status === 'fulfilled' && Array.isArray(vansRes.value.data?.data)) {
        setVans(vansRes.value.data.data);
        anyCloudSuccess = true;
      } else {
        setVans(readLocalList('school_van_vans_v1', DEMO_VANS));
      }

      if (routesRes.status === 'fulfilled' && Array.isArray(routesRes.value.data?.data)) {
        const fetchedRoutes = routesRes.value.data.data;
        if (fetchedRoutes.length > 0) setRoutes(fetchedRoutes);
        anyCloudSuccess = true;
      } else {
        setRoutes(readLocalList('school_van_routes_v1', DEMO_ROUTES));
      }

      if (tripsRes.status === 'fulfilled' && Array.isArray(tripsRes.value.data?.data)) {
        const fetchedTrips = tripsRes.value.data.data;
        setTrips(fetchedTrips);
        const active = fetchedTrips.find((t) => t.status === 'In Progress') || fetchedTrips[0];
        if (active?.currentLocation?.lat && active?.currentLocation?.lng) {
          setLiveCoords([active.currentLocation.lat, active.currentLocation.lng]);
          if (active.currentLocation.speed !== undefined) setLiveSpeed(active.currentLocation.speed);
          if (active.currentLocation.accuracy !== undefined) setLiveAccuracy(active.currentLocation.accuracy);
        }
        anyCloudSuccess = true;
      }

      if (attRes.status === 'fulfilled' && Array.isArray(attRes.value.data?.data)) {
        setAttendanceRecords(attRes.value.data.data);
        anyCloudSuccess = true;
      }

      if (notifRes.status === 'fulfilled' && Array.isArray(notifRes.value.data?.data)) {
        setNotifications(notifRes.value.data.data);
        anyCloudSuccess = true;
      } else {
        setNotifications(readLocalList('school_van_notifications_v1', DEMO_NOTIFICATIONS));
      }

      setIsCloudSynced(anyCloudSuccess);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    loadDashboard();
  }, [authReady, token, loadDashboard]);

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;
    if (!socket) return;

    const handleConnect = () => {
      socket.emit('join_admin_radar');
    };
    const handleBroadcast = (data) => {
      if (data?.latitude && data?.longitude) {
        setLiveCoords([data.latitude, data.longitude]);
        if (data.speed !== undefined) setLiveSpeed(data.speed);
        if (data.accuracy !== undefined) setLiveAccuracy(data.accuracy);
      }
    };

    socket.on('connect', handleConnect);
    socket.emit('join_admin_radar');
    socket.on('van_location_broadcast', handleBroadcast);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('van_location_broadcast', handleBroadcast);
    };
  }, []);

  const activeTripsList = trips.filter((t) => t.status === 'In Progress');
  const primaryTrip = activeTripsList[0] || trips[0] || DEMO_ACTIVE_TRIP;
  const primaryRoute =
    (typeof primaryTrip?.routeId === 'object' && primaryTrip.routeId !== null
      ? primaryTrip.routeId
      : routes[0]) || DEMO_ROUTES[0];
  const primaryVan =
    (typeof primaryTrip?.vanId === 'object' && primaryTrip.vanId !== null
      ? primaryTrip.vanId
      : vans[0]) || DEMO_VANS[0];
  const primaryDriver =
    (typeof primaryTrip?.driverId === 'object' && primaryTrip.driverId !== null
      ? primaryTrip.driverId
      : drivers[0]) || DEMO_DRIVERS[0];

  const activeDriversCount = drivers.filter((d) => d.isActive !== false && d.status !== 'Inactive').length;

  const pickedUpTodayCount =
    attendanceRecords.length > 0
      ? attendanceRecords.filter((a) => ['Picked Up', 'Dropped Off', 'Present'].includes(a.status)).length
      : students.filter((s) =>
          ['Picked Up', 'On The Way', 'Arrived at School', 'Dropped Off', 'Present'].includes(s.status)
        ).length;

  const droppedOffTodayCount =
    attendanceRecords.length > 0
      ? attendanceRecords.filter((a) => a.status === 'Dropped Off').length
      : students.filter((s) => s.status === 'Dropped Off').length;

  const absentTodayCount =
    attendanceRecords.length > 0
      ? attendanceRecords.filter((a) => a.status === 'Absent').length
      : students.filter((s) => s.status === 'Absent').length;

  const chartAttendanceData = [
    { day: 'Mon', pickedUp: Math.max(students.length - 1, 1), droppedOff: Math.max(students.length - 1, 1), absent: 1 },
    { day: 'Tue', pickedUp: students.length, droppedOff: students.length, absent: 0 },
    { day: 'Wed', pickedUp: Math.max(students.length - 2, 1), droppedOff: Math.max(students.length - 2, 1), absent: 2 },
    { day: 'Thu', pickedUp: Math.max(students.length - 1, 1), droppedOff: Math.max(students.length - 1, 1), absent: 1 },
    {
      day: 'Today',
      pickedUp: pickedUpTodayCount,
      droppedOff: droppedOffTodayCount,
      absent: absentTodayCount,
    },
  ];

  const schoolLat = primaryRoute?.schoolLocation?.lat || 27.84176;
  const schoolLng = primaryRoute?.schoolLocation?.lng || 69.268575;
  const schoolName =
    primaryRoute?.schoolLocation?.name ||
    'Jeejal Aman Public Higher Secondary School (Bhittai Abad Ghotki)';

  const formatStartTime = (t) => {
    if (!t?.startTime) return '07:10 AM';
    const dt = new Date(t.startTime);
    if (Number.isNaN(dt.getTime())) return '07:10 AM';
    return dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-900 to-navy-900 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h2 className="text-base font-bold">Jeejal Aman Transit Fleet Operating Normally</h2>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                isCloudSynced
                  ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'
                  : 'bg-amber-500/20 text-amber-200 border-amber-400/30'
              }`}
            >
              {isCloudSynced ? <Cloud className="w-3 h-3" /> : <HardDrive className="w-3 h-3" />}
              {isCloudSynced ? 'Live MongoDB' : 'Offline Cache'}
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Van {primaryVan?.registrationNumber || 'GS-2024-GHOTKI'} —{' '}
            {primaryRoute?.routeName || 'Ghotki to Adilpur Route'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={loadDashboard}
            disabled={loading}
            className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-semibold text-white transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <Link
            to="/admin/live-tracking"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-bold text-white shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Compass className="w-4 h-4" />
            <span>Open Full Fleet Map</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Students"
          value={students.length}
          subtitle="Enrolled in van service"
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Active Drivers"
          value={activeDriversCount}
          subtitle={`${drivers.length} total registered`}
          icon={UserCheck}
          color="emerald"
        />
        <StatCard
          title="School Vans"
          value={vans.length}
          subtitle="Vehicles in fleet"
          icon={Car}
          color="indigo"
        />
        <StatCard
          title="Active Trips"
          value={activeTripsList.length || 1}
          subtitle={activeTripsList.length > 0 ? 'Live on route now' : 'Standby / Demo'}
          icon={Compass}
          color="amber"
        />
      </div>

      {/* Middle Section: Live Fleet Map & Active Trip Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Live Active Fleet Radar</h3>
              <p className="text-xs text-slate-500">Real-time GPS coordinates via OpenStreetMap</p>
            </div>
            <Link
              to="/admin/live-tracking"
              className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
            >
              <span>Full Screen</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <LiveMap
            vanPosition={liveCoords}
            schoolPosition={[schoolLat, schoolLng]}
            schoolName={schoolName}
            pickupPoints={primaryRoute?.pickupPoints || []}
            pathCoordinates={primaryRoute?.pathCoordinates || []}
            vanPlate={primaryVan?.registrationNumber || 'GS-2024-GHOTKI'}
            driverName={primaryDriver?.name || 'Ustad Abdul Rasheed Chachar'}
            speed={liveSpeed}
            accuracy={liveAccuracy}
            height="400px"
          />
        </div>

        {/* Right: Active Trip Detail & Recent Activities */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Van Details</h4>
              <Badge variant={primaryTrip?.status === 'Completed' ? 'neutral' : 'success'}>
                {(primaryTrip?.status || 'IN PROGRESS').toUpperCase()}
              </Badge>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-50 gap-2">
                <span className="text-slate-500">Vehicle:</span>
                <span className="font-bold text-slate-800 text-right">
                  {primaryVan?.model ? `${primaryVan.model} (${primaryVan.registrationNumber})` : 'GS-2024-GHOTKI'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50 gap-2">
                <span className="text-slate-500">Driver:</span>
                <span className="font-semibold text-slate-800 text-right">
                  {primaryDriver?.name || 'Ustad Abdul Rasheed'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50 gap-2">
                <span className="text-slate-500">Route:</span>
                <span className="font-semibold text-slate-800 text-right truncate max-w-[190px]">
                  {primaryRoute?.routeName || 'Ghotki to Adilpur'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Start Time:</span>
                <span className="font-semibold text-slate-800">{formatStartTime(primaryTrip)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Today&apos;s Boarding:</span>
                <span className="font-bold text-emerald-600">
                  {pickedUpTodayCount} of {students.length} Students
                </span>
              </div>
            </div>
          </div>

          {/* Recent System Alerts */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Recent Alerts & Events</h4>
              <Link to="/admin/notifications" className="text-[11px] font-bold text-blue-600 hover:underline">
                View All
              </Link>
            </div>
            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {notifications.slice(0, 4).map((notif) => (
                <div
                  key={notif._id || notif.id}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-800 truncate">{notif.title}</span>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {notif.timestamp ||
                        (notif.createdAt
                          ? new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          : 'Recent')}
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px] leading-relaxed line-clamp-2">{notif.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AttendanceChart data={chartAttendanceData} />
        <TripPerformanceChart />
      </div>
    </div>
  );
};

export default AdminDashboard;
