import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Route as RouteIcon,
  CheckCircle2,
  RefreshCw,
  Cloud,
  HardDrive,
  School,
  Users,
  Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import LiveMap from '../../components/maps/LiveMap';
import Badge from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import { DEMO_ACTIVE_TRIP, DEMO_ROUTES, DEMO_STUDENTS, DEMO_VANS } from '../../services/mockData';
import {
  LOCAL_ATTENDANCE_KEY,
  LOCAL_ROUTES_KEY,
  fetchDriverWorkspaceData,
  getId,
  getStatusBadgeVariant,
  matchStudentsToStop,
  mergeStudentsWithAttendance,
  readLocalJson,
  writeLocalJson,
} from '../../utils/driverHelpers';

export const MyRoutePage = () => {
  const { user, token, authReady } = useAuth();

  const [loading, setLoading] = useState(true);
  const [isCloudSynced, setIsCloudSynced] = useState(false);
  const [togglingStopIdx, setTogglingStopIdx] = useState(null);

  const [driverProfile, setDriverProfile] = useState(user);
  const [van, setVan] = useState(DEMO_VANS[0]);
  const [route, setRoute] = useState(DEMO_ROUTES[0]);
  const [trip, setTrip] = useState(DEMO_ACTIVE_TRIP);
  const [students, setStudents] = useState(DEMO_STUDENTS);
  const [attendanceDocs, setAttendanceDocs] = useState([]);
  const [localAttendanceMap, setLocalAttendanceMap] = useState(() =>
    readLocalJson(LOCAL_ATTENDANCE_KEY, {})
  );
  const [vanCoords, setVanCoords] = useState([
    DEMO_ACTIVE_TRIP.currentLocation.lat,
    DEMO_ACTIVE_TRIP.currentLocation.lng,
  ]);

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const data = await fetchDriverWorkspaceData(user);
        setIsCloudSynced(data.cloudSynced);
        setDriverProfile(data.driverProfile);
        setVan(data.van);
        setRoute(data.route);
        setTrip(data.trip);
        setStudents(data.students);
        setAttendanceDocs(data.attendanceDocs);
        if (!data.cloudSynced) {
          setLocalAttendanceMap(readLocalJson(LOCAL_ATTENDANCE_KEY, {}));
        }

        if (data.trip?.currentLocation?.lat && data.trip?.currentLocation?.lng) {
          setVanCoords([data.trip.currentLocation.lat, data.trip.currentLocation.lng]);
        } else if (data.route?.pathCoordinates?.length) {
          setVanCoords(data.route.pathCoordinates[0]);
        } else if (data.route?.schoolLocation?.lat && data.route?.schoolLocation?.lng) {
          setVanCoords([data.route.schoolLocation.lat, data.route.schoolLocation.lng]);
        }
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  useEffect(() => {
    if (!authReady) return;
    loadData();
  }, [authReady, token, loadData]);

  useEffect(() => {
    const socket = getSocket();
    const tripId = getId(trip);
    if (!socket) return undefined;

    const joinRoom = () => {
      if (tripId) socket.emit('join_trip_room', tripId);
      socket.emit('join_admin_radar');
    };

    const handleBroadcast = (data) => {
      if (!data?.latitude || !data?.longitude) return;
      if (tripId && data.tripId && String(data.tripId) !== String(tripId)) return;
      setVanCoords([data.latitude, data.longitude]);
    };

    socket.on('connect', joinRoom);
    joinRoom();
    socket.on('van_location_broadcast', handleBroadcast);

    return () => {
      socket.off('connect', joinRoom);
      socket.off('van_location_broadcast', handleBroadcast);
    };
  }, [trip]);

  const enrichedStudents = useMemo(
    () =>
      mergeStudentsWithAttendance(
        students,
        attendanceDocs,
        localAttendanceMap,
        isCloudSynced
      ),
    [students, attendanceDocs, localAttendanceMap, isCloudSynced]
  );

  const pickupPoints = Array.isArray(route?.pickupPoints) ? route.pickupPoints : [];
  const completedCount = pickupPoints.filter((pt) => Boolean(pt.completed)).length;
  const progressPct =
    pickupPoints.length > 0 ? Math.round((completedCount / pickupPoints.length) * 100) : 0;

  const handleToggleStop = async (idx) => {
    const targetStop = pickupPoints[idx];
    if (!targetStop) return;
    const nextCompleted = !targetStop.completed;
    const routeId = getId(route);

    setTogglingStopIdx(idx);
    try {
      if (isCloudSynced && routeId && !String(routeId).startsWith('route_')) {
        const res = await api.put(`/routes/${routeId}/stops/${idx}`, {
          completed: nextCompleted,
        });
        if (res.data?.data) {
          setRoute(res.data.data);
        }
        toast.success(
          nextCompleted ? `Completed ${targetStop.name}` : `Re-opened ${targetStop.name}`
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

  const schoolLat = route?.schoolLocation?.lat || 27.84176;
  const schoolLng = route?.schoolLocation?.lng || 69.268575;
  const schoolName =
    route?.schoolLocation?.name || 'Jeejal Aman Public Higher Secondary School';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">Today&apos;s Assigned Route</h2>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                isCloudSynced
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {isCloudSynced ? <Cloud className="w-3 h-3" /> : <HardDrive className="w-3 h-3" />}
              {isCloudSynced ? 'MongoDB Synced' : 'Local Mode'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            <strong className="text-slate-700">{route?.routeName || 'School Route'}</strong> • Total:{' '}
            {route?.totalDistance || '--'} (~{route?.estimatedDuration || '--'}) • Van{' '}
            <strong className="font-mono text-slate-700">{van?.registrationNumber || 'Assigned'}</strong>
          </p>
        </div>

        <button
          onClick={() => loadData({ silent: true })}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Route</span>
        </button>
      </div>

      {/* Map */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs">
        <LiveMap
          vanPosition={vanCoords}
          schoolPosition={[schoolLat, schoolLng]}
          schoolName={schoolName}
          pickupPoints={pickupPoints}
          pathCoordinates={route?.pathCoordinates || []}
          vanPlate={van?.registrationNumber || 'Assigned Van'}
          driverName={driverProfile?.name || 'Driver'}
          height="380px"
        />
      </div>

      {/* Waypoints & Interactive Checklist */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <RouteIcon className="w-4 h-4 text-blue-600" />
              <span>Ordered Route Waypoints & Stop Checklist</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Tap a stop to mark it completed as you progress along the route.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="font-bold text-slate-700">
              {completedCount}/{pickupPoints.length} Stops ({progressPct}%)
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
          {pickupPoints.map((pt, idx) => {
            const matchedStudents = matchStudentsToStop(pt, idx, enrichedStudents);
            const isBusy = togglingStopIdx === idx;
            return (
              <div
                key={`${pt.name}-${idx}`}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition-colors ${
                  pt.completed ? 'bg-emerald-50/50' : 'bg-slate-50/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => handleToggleStop(idx)}
                    disabled={isBusy}
                    title={pt.completed ? 'Mark Pending' : 'Mark Completed'}
                    className={`w-7 h-7 rounded-full font-bold flex items-center justify-center text-xs shrink-0 transition-all ${
                      pt.completed
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {pt.completed ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </button>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4
                        className={`font-bold ${
                          pt.completed ? 'text-emerald-900 line-through' : 'text-slate-800'
                        }`}
                      >
                        {pt.name}
                      </h4>
                      <Badge variant={pt.completed ? 'success' : 'warning'}>
                        {pt.completed ? 'Completed' : 'Pending'}
                      </Badge>
                    </div>

                    {matchedStudents.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {matchedStudents.map((s) => (
                          <span
                            key={s.id}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-[11px] font-medium text-slate-700"
                          >
                            <Users className="w-3 h-3 text-blue-600" />
                            <span>{s.name}</span>
                            <Badge variant={getStatusBadgeVariant(s.effectiveStatus)} size="sm">
                              {s.effectiveStatus}
                            </Badge>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500">
                        Boarding:{' '}
                        {Array.isArray(pt.students) && pt.students.length > 0
                          ? pt.students.join(', ')
                          : 'Assigned route passengers'}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {pt.time}
                  </span>
                  <button
                    onClick={() => handleToggleStop(idx)}
                    disabled={isBusy}
                    className={`px-3 py-1.5 rounded-lg font-bold text-[11px] border transition-colors ${
                      pt.completed
                        ? 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                        : 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    {isBusy ? 'Saving...' : pt.completed ? 'Re-open' : 'Mark Done'}
                  </button>
                </div>
              </div>
            );
          })}

          {/* Final School Destination */}
          <div className="p-4 bg-blue-50/60 flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center text-xs shrink-0">
                <School className="w-3.5 h-3.5" />
              </span>
              <div>
                <h4 className="font-bold text-slate-900">{schoolName}</h4>
                <p className="text-[11px] text-slate-500">Final Destination: Main School Gate</p>
              </div>
            </div>
            <span className="font-mono font-bold text-blue-700 bg-white px-2.5 py-1 rounded-lg border border-blue-200">
              {route?.estimatedDuration || 'School Gate'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyRoutePage;
