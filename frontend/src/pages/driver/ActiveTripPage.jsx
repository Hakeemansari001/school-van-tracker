import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  Pause,
  Square,
  AlertCircle,
  RefreshCw,
  Smartphone,
  Cloud,
  HardDrive,
  Radio,
  ShieldAlert,
  UserCheck,
  Navigation,
} from 'lucide-react';
import { toast } from 'sonner';
import LiveMap from '../../components/maps/LiveMap';
import Badge from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import { DEMO_ACTIVE_TRIP, DEMO_ROUTES, DEMO_VANS } from '../../services/mockData';
import {
  LOCAL_DRIVER_TRIP_KEY,
  LOCAL_ROUTES_KEY,
  fetchDriverWorkspaceData,
  getId,
  readLocalJson,
  writeLocalJson,
} from '../../utils/driverHelpers';

export const ActiveTripPage = () => {
  const { user, token, authReady } = useAuth();

  const [loading, setLoading] = useState(true);
  const [isCloudSynced, setIsCloudSynced] = useState(false);
  const [tripActionLoading, setTripActionLoading] = useState(false);
  const [confirmEndTrip, setConfirmEndTrip] = useState(false);

  const [driverProfile, setDriverProfile] = useState(user);
  const [van, setVan] = useState(DEMO_VANS[0]);
  const [route, setRoute] = useState(DEMO_ROUTES[0]);
  const [trip, setTrip] = useState(DEMO_ACTIVE_TRIP);

  const [isDemoSimulation, setIsDemoSimulation] = useState(false);
  const [coords, setCoords] = useState([
    DEMO_ACTIVE_TRIP.currentLocation.lat,
    DEMO_ACTIVE_TRIP.currentLocation.lng,
  ]);
  const [speed, setSpeed] = useState(42);
  const [accuracy, setAccuracy] = useState(5);
  const [heading, setHeading] = useState(40);
  const [lastUpdated, setLastUpdated] = useState('Ready');
  const [gpsError, setGpsError] = useState(null);
  const [trackingSource, setTrackingSource] = useState('Device GPS (watchPosition)');
  const [broadcastCount, setBroadcastCount] = useState(0);

  const watchIdRef = useRef(null);
  const socketRef = useRef(null);
  const headingRef = useRef(heading);
  const lastRestLogRef = useRef(0);

  useEffect(() => {
    headingRef.current = heading;
  }, [heading]);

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

        if (data.trip?.currentLocation?.lat && data.trip?.currentLocation?.lng) {
          setCoords([data.trip.currentLocation.lat, data.trip.currentLocation.lng]);
          if (data.trip.currentLocation.speed !== undefined) setSpeed(data.trip.currentLocation.speed);
          if (data.trip.currentLocation.accuracy !== undefined) setAccuracy(data.trip.currentLocation.accuracy);
          if (data.trip.currentLocation.heading !== undefined) setHeading(data.trip.currentLocation.heading);
        } else if (data.route?.pathCoordinates?.length) {
          setCoords(data.route.pathCoordinates[0]);
        } else if (data.route?.schoolLocation?.lat && data.route?.schoolLocation?.lng) {
          setCoords([data.route.schoolLocation.lat, data.route.schoolLocation.lng]);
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
    socketRef.current = socket;
    const tripId = getId(trip);
    if (!socket || !tripId) return undefined;

    const joinRoom = () => {
      socket.emit('join_trip_room', tripId);
      socket.emit('join_admin_radar');
    };
    socket.on('connect', joinRoom);
    joinRoom();

    return () => {
      socket.off('connect', joinRoom);
    };
  }, [trip]);

  const tripStatus = trip?.status || 'Not Started';
  const isTripActive = tripStatus === 'In Progress';

  const emitLocation = useCallback(
    async (lat, lng, spd, acc, hdg) => {
      const tripId = getId(trip);
      const vanId = getId(van);
      const driverId = getId(driverProfile);

      if (!tripId) return;

      const payload = {
        tripId,
        vanId,
        driverId,
        latitude: lat,
        longitude: lng,
        speed: spd,
        heading: hdg,
        accuracy: acc,
        timestamp: new Date().toISOString(),
      };

      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit('driver_location_update', payload);
        setBroadcastCount((c) => c + 1);
      }

      const now = Date.now();
      const shouldFallbackRest =
        isCloudSynced &&
        !String(tripId).startsWith('trip_') &&
        (!socketRef.current?.connected || now - lastRestLogRef.current > 15000);

      if (shouldFallbackRest) {
        lastRestLogRef.current = now;
        try {
          await api.post('/locations', payload);
          if (!socketRef.current?.connected) {
            setBroadcastCount((c) => c + 1);
          }
        } catch {
          // ignore transient network errors during live stream
        }
      } else if (!isCloudSynced) {
        const updatedTrip = {
          ...(trip || DEMO_ACTIVE_TRIP),
          currentLocation: {
            lat,
            lng,
            speed: spd,
            heading: hdg,
            accuracy: acc,
            timestamp: new Date().toISOString(),
          },
        };
        writeLocalJson(LOCAL_DRIVER_TRIP_KEY, updatedTrip);
      }
    },
    [trip, van, driverProfile, isCloudSynced]
  );

  // Real HTML5 Geolocation when trip is In Progress & demo simulation is OFF
  useEffect(() => {
    if (isTripActive && !isDemoSimulation) {
      if ('geolocation' in navigator) {
        setGpsError(null);
        setTrackingSource('Real Mobile GPS (navigator.geolocation)');

        try {
          watchIdRef.current = navigator.geolocation.watchPosition(
            (pos) => {
              const { latitude, longitude, speed: s, accuracy: acc, heading: h } = pos.coords;
              const spd = s ? Math.round(s * 3.6) : 0;
              const curAcc = Math.round(acc) || 5;
              const curHdg = h !== null && !Number.isNaN(h) ? Math.round(h) : headingRef.current;

              setCoords([latitude, longitude]);
              setSpeed(spd);
              setAccuracy(curAcc);
              setHeading(curHdg);
              setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
              setGpsError(null);

              emitLocation(latitude, longitude, spd, curAcc, curHdg);
            },
            (err) => {
              let msg = 'Unable to acquire GPS coordinates.';
              if (err.code === 1) {
                msg = 'Location access was denied. Grant GPS permission in your browser or use Route Demo GPS.';
              } else if (err.code === 2) {
                msg = 'Position unavailable. GPS signal weak or indoors.';
              } else if (err.code === 3) {
                msg = 'Location request timed out.';
              }
              setGpsError(msg);
            },
            {
              enableHighAccuracy: true,
              maximumAge: 5000,
              timeout: 12000,
            }
          );
        } catch {
          setGpsError('Geolocation initialization failed on this device.');
        }
      } else {
        setGpsError('Geolocation is not supported by your current browser.');
      }
    } else if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [isTripActive, isDemoSimulation, emitLocation]);

  // Demo Simulation along the assigned route's coordinates
  useEffect(() => {
    const path =
      Array.isArray(route?.pathCoordinates) && route.pathCoordinates.length > 0
        ? route.pathCoordinates
        : DEMO_ROUTES[0].pathCoordinates;

    if (!isTripActive || !isDemoSimulation) return undefined;

    let index = 0;
    setTrackingSource(`Route Simulator (${route?.routeName || 'Assigned Route'})`);

    const interval = setInterval(() => {
      index = (index + 1) % path.length;
      const pt = path[index];
      const newLat = Number(pt[0]) + (Math.random() - 0.5) * 0.0002;
      const newLng = Number(pt[1]) + (Math.random() - 0.5) * 0.0002;
      const newSpeed = Math.floor(32 + Math.random() * 14);
      const newHdg = (headingRef.current + 18) % 360;

      setCoords([newLat, newLng]);
      setSpeed(newSpeed);
      setAccuracy(4);
      setHeading(newHdg);
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));

      emitLocation(newLat, newLng, newSpeed, 4, newHdg);
    }, 3500);

    return () => clearInterval(interval);
  }, [isTripActive, isDemoSimulation, route, emitLocation]);

  const handleStartTrip = async () => {
    setTripActionLoading(true);
    setConfirmEndTrip(false);
    const initialLocation = {
      lat: coords[0] || route?.schoolLocation?.lat || 27.84176,
      lng: coords[1] || route?.schoolLocation?.lng || 69.268575,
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
          toast.success(res.data.message || 'Trip started & GPS broadcast activated!');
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
        const allLocalRoutes = readLocalJson(LOCAL_ROUTES_KEY, DEMO_ROUTES);
        if (Array.isArray(allLocalRoutes)) {
          writeLocalJson(
            LOCAL_ROUTES_KEY,
            allLocalRoutes.map((r) =>
              getId(r) === getId(route)
                ? { ...r, pickupPoints: (r.pickupPoints || []).map((pt) => ({ ...pt, completed: false })) }
                : r
            )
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
            ? 'Trip completed and GPS broadcast stopped.'
            : 'Trip resumed!'
        );
      } else {
        const updated = {
          ...(trip || DEMO_ACTIVE_TRIP),
          status: nextStatus,
          ...(nextStatus === 'Completed' ? { endTime: new Date().toISOString() } : {}),
        };
        setTrip(updated);
        writeLocalJson(LOCAL_DRIVER_TRIP_KEY, updated);
        toast.success(`Trip marked as ${nextStatus} (Local Mode)`);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update trip status.');
    } finally {
      setTripActionLoading(false);
    }
  };

  const schoolLat = route?.schoolLocation?.lat || 27.84176;
  const schoolLng = route?.schoolLocation?.lng || 69.268575;
  const schoolName = route?.schoolLocation?.name || 'Jeejal Aman Public Higher Secondary School';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">Active Trip & GPS Stream</h2>
            <Badge variant={isTripActive ? 'success' : tripStatus === 'Paused' ? 'warning' : 'default'}>
              {tripStatus.toUpperCase()}
            </Badge>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                isCloudSynced
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {isCloudSynced ? <Cloud className="w-3 h-3" /> : <HardDrive className="w-3 h-3" />}
              {isCloudSynced ? 'MongoDB + Socket Live' : 'Local Mode'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Route: <strong className="text-slate-700">{route?.routeName || 'Assigned Route'}</strong> • Van{' '}
            <strong className="font-mono text-slate-700">{van?.registrationNumber || 'N/A'}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => loadData({ silent: true })}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>

          <button
            onClick={() => {
              setGpsError(null);
              setIsDemoSimulation((prev) => !prev);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
              isDemoSimulation
                ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {isDemoSimulation ? 'Switch to Device GPS' : 'Run Route Demo GPS'}
          </button>
        </div>
      </div>

      {/* Info Banner */}
      <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-2xl text-xs text-blue-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-bold">
            <Smartphone className="w-4 h-4 text-blue-600 shrink-0" />
            <span>Driver Live Telemetry Broadcast</span>
          </div>
          <p className="text-[11px] text-blue-800 leading-relaxed">
            {isTripActive
              ? 'Coordinates are streaming in real time to Parents and Admin Radar. Keep this screen active while driving.'
              : 'Start or resume your trip below to begin broadcasting live GPS coordinates.'}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/driver/attendance"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-blue-700 border border-blue-200 font-bold text-xs hover:bg-blue-100/60"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Attendance</span>
          </Link>
          <Link
            to="/driver/sos"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>SOS</span>
          </Link>
        </div>
      </div>

      {gpsError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 space-y-2">
          <div className="flex items-center gap-2 font-bold">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>GPS Sensor Notice:</span>
          </div>
          <p>{gpsError}</p>
          <button
            onClick={() => {
              setGpsError(null);
              setIsDemoSimulation(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs"
          >
            Switch to Route Demo Simulator
          </button>
        </div>
      )}

      {/* Live Map Display */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 text-xs">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isTripActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
              }`}
            />
            <span className="font-bold text-slate-800">
              {isTripActive ? trackingSource : 'GPS Stream Standby'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-slate-500 font-medium">
            <span className="inline-flex items-center gap-1">
              <Radio className="w-3.5 h-3.5 text-blue-600" />
              Packets: <strong className="text-slate-800">{broadcastCount}</strong>
            </span>
            <span>
              Accuracy: <strong className="text-slate-800">±{accuracy}m</strong>
            </span>
            <span>
              Speed: <strong className="text-slate-800">{speed} km/h</strong>
            </span>
            <span>
              Updated: <strong className="text-slate-800">{lastUpdated}</strong>
            </span>
          </div>
        </div>

        <LiveMap
          vanPosition={coords}
          heading={heading}
          speed={speed}
          accuracy={accuracy}
          schoolPosition={[schoolLat, schoolLng]}
          schoolName={schoolName}
          pickupPoints={route?.pickupPoints || []}
          pathCoordinates={route?.pathCoordinates || []}
          vanPlate={van?.registrationNumber || 'Assigned Van'}
          driverName={driverProfile?.name || 'Driver'}
          lastUpdated={lastUpdated}
          isSimulated={isDemoSimulation}
          height="440px"
        />
      </div>

      {/* Trip Controls Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Trip Lifecycle Control
          </span>
          <h4 className="text-sm font-bold text-slate-900 mt-0.5 flex items-center gap-2">
            <Navigation className="w-4 h-4 text-blue-600" />
            <span>
              {tripStatus === 'In Progress'
                ? 'Active GPS Stream Broadcasting'
                : tripStatus === 'Paused'
                ? 'Trip Paused — GPS Stream Held'
                : 'No Active Trip Running'}
            </span>
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          {tripStatus === 'Not Started' || tripStatus === 'Completed' ? (
            <button
              onClick={handleStartTrip}
              disabled={tripActionLoading}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors disabled:opacity-60"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{tripActionLoading ? 'Starting...' : 'Start Route Trip'}</span>
            </button>
          ) : (
            <>
              {tripStatus === 'In Progress' ? (
                <button
                  onClick={() => handleUpdateTripStatus('Paused')}
                  disabled={tripActionLoading}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-600 text-white shadow-xs transition-colors disabled:opacity-60"
                >
                  <Pause className="w-4 h-4" />
                  <span>Pause Trip</span>
                </button>
              ) : (
                <button
                  onClick={() => handleUpdateTripStatus('In Progress')}
                  disabled={tripActionLoading}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors disabled:opacity-60"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Resume Trip</span>
                </button>
              )}

              {confirmEndTrip ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdateTripStatus('Completed')}
                    disabled={tripActionLoading}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs bg-rose-600 hover:bg-rose-700 text-white shadow-xs"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>Confirm End Trip</span>
                  </button>
                  <button
                    onClick={() => setConfirmEndTrip(false)}
                    className="px-3 py-2.5 rounded-xl font-bold text-xs bg-slate-100 hover:bg-slate-200 text-slate-700"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleUpdateTripStatus('Completed')}
                  disabled={tripActionLoading}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-slate-900 hover:bg-slate-800 text-white shadow-xs transition-colors disabled:opacity-60"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>End Trip</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActiveTripPage;
