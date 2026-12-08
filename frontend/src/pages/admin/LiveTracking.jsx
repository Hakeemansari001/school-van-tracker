import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RefreshCw, AlertCircle, Bus, Radio, Cloud, HardDrive } from 'lucide-react';
import LiveMap from '../../components/maps/LiveMap';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { DEMO_ROUTES, DEMO_ACTIVE_TRIP, DEMO_VANS } from '../../services/mockData';
import { getSocket } from '../../services/socket';

export const LiveTracking = () => {
  const { token, authReady } = useAuth();
  const [routes, setRoutes] = useState(DEMO_ROUTES);
  const [vans, setVans] = useState(DEMO_VANS);
  const [trips, setTrips] = useState([]);
  const [selectedVanIndex, setSelectedVanIndex] = useState(0);
  const [isCloudSynced, setIsCloudSynced] = useState(false);

  const [isSimulated, setIsSimulated] = useState(false);
  const [vanCoords, setVanCoords] = useState([
    DEMO_ACTIVE_TRIP.currentLocation.lat,
    DEMO_ACTIVE_TRIP.currentLocation.lng,
  ]);
  const [speed, setSpeed] = useState(42);
  const [heading, setHeading] = useState(40);
  const [accuracy, setAccuracy] = useState(5);
  const [lastTelemetry, setLastTelemetry] = useState(new Date().toLocaleTimeString());
  const [socketLive, setSocketLive] = useState(false);

  const socketRef = useRef(null);

  const loadFleetData = useCallback(async () => {
    try {
      const [vansRes, routesRes, tripsRes] = await Promise.allSettled([
        api.get('/vans'),
        api.get('/routes'),
        api.get('/trips'),
      ]);

      let synced = false;
      if (vansRes.status === 'fulfilled' && Array.isArray(vansRes.value.data?.data) && vansRes.value.data.data.length > 0) {
        setVans(vansRes.value.data.data);
        synced = true;
      }
      if (routesRes.status === 'fulfilled' && Array.isArray(routesRes.value.data?.data) && routesRes.value.data.data.length > 0) {
        setRoutes(routesRes.value.data.data);
        synced = true;
      }
      if (tripsRes.status === 'fulfilled' && Array.isArray(tripsRes.value.data?.data)) {
        const fetchedTrips = tripsRes.value.data.data;
        setTrips(fetchedTrips);
        const active = fetchedTrips.find((t) => t.status === 'In Progress');
        if (active?.currentLocation?.lat && active?.currentLocation?.lng) {
          setVanCoords([active.currentLocation.lat, active.currentLocation.lng]);
          if (active.currentLocation.speed !== undefined) setSpeed(active.currentLocation.speed);
          if (active.currentLocation.heading !== undefined) setHeading(active.currentLocation.heading);
          if (active.currentLocation.accuracy !== undefined) setAccuracy(active.currentLocation.accuracy);
        }
        synced = true;
      }
      setIsCloudSynced(synced);
    } catch {
      setIsCloudSynced(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    loadFleetData();
  }, [authReady, token, loadFleetData]);

  const selectedVan = vans[selectedVanIndex] || vans[0] || DEMO_VANS[0];
  const matchedRoute =
    routes.find(
      (r) =>
        (r._id || r.id) === (selectedVan?.routeId?._id || selectedVan?.routeId) ||
        (r.assignedVan?._id || r.assignedVan) === (selectedVan?._id || selectedVan?.id)
    ) ||
    routes[selectedVanIndex] ||
    routes[0] ||
    DEMO_ROUTES[0];

  useEffect(() => {
    socketRef.current = getSocket();

    if (socketRef.current) {
      if (socketRef.current.connected) setSocketLive(true);

      const handleConnect = () => {
        setSocketLive(true);
        socketRef.current.emit('join_admin_radar');
      };
      const handleBroadcast = (data) => {
        if (data?.latitude && data?.longitude) {
          setVanCoords([data.latitude, data.longitude]);
          if (data.speed !== undefined) setSpeed(data.speed);
          if (data.heading !== undefined) setHeading(data.heading);
          if (data.accuracy !== undefined) setAccuracy(data.accuracy);
          setLastTelemetry(new Date().toLocaleTimeString());
        }
      };
      const handleDisconnect = () => setSocketLive(false);

      socketRef.current.on('connect', handleConnect);
      socketRef.current.emit('join_admin_radar');
      socketRef.current.on('van_location_broadcast', handleBroadcast);
      socketRef.current.on('disconnect', handleDisconnect);

      return () => {
        socketRef.current?.off('connect', handleConnect);
        socketRef.current?.off('van_location_broadcast', handleBroadcast);
        socketRef.current?.off('disconnect', handleDisconnect);
      };
    }
  }, []);

  useEffect(() => {
    let interval = null;
    let step = 0;
    const path = matchedRoute?.pathCoordinates?.length
      ? matchedRoute.pathCoordinates
      : DEMO_ROUTES[0].pathCoordinates;

    if (isSimulated && path.length > 0) {
      interval = setInterval(() => {
        step = (step + 1) % path.length;
        const target = path[step];
        setVanCoords([
          target[0] + (Math.random() - 0.5) * 0.0003,
          target[1] + (Math.random() - 0.5) * 0.0003,
        ]);
        setSpeed(Math.floor(35 + Math.random() * 12));
        setHeading((prev) => (prev + 15) % 360);
        setLastTelemetry(new Date().toLocaleTimeString());
      }, 3500);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isSimulated, matchedRoute]);

  const schoolLat = matchedRoute?.schoolLocation?.lat || 27.84176;
  const schoolLng = matchedRoute?.schoolLocation?.lng || 69.268575;
  const schoolName =
    matchedRoute?.schoolLocation?.name ||
    'Jeejal Aman Public Higher Secondary School (Bhittai Abad Ghotki)';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl font-bold text-slate-900">Live Fleet Radar &amp; GPS Streaming</h2>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                socketLive
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              <Radio className="w-3 h-3 text-emerald-600 animate-pulse" />
              <span>{socketLive ? 'Socket.IO Active' : 'Connecting Stream...'}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                isCloudSynced
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {isCloudSynced ? <Cloud className="w-3 h-3" /> : <HardDrive className="w-3 h-3" />}
              {isCloudSynced ? 'Fleet Synced' : 'Demo Fleet'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Active Route: {matchedRoute?.routeName || 'Jeejal Aman School Ghotki to Adilpur Route'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadFleetData}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync Fleet</span>
          </button>
          <button
            onClick={() => setIsSimulated(!isSimulated)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border shadow-xs ${
              isSimulated
                ? 'bg-amber-500 text-white border-amber-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSimulated ? 'animate-spin' : ''}`} />
            <span>{isSimulated ? 'Stop Route Simulation' : 'Run Demo Simulation'}</span>
          </button>
        </div>
      </div>

      {isSimulated && (
        <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-800 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>DEMO MODE ACTIVE:</strong> Simulating real-time transit along{' '}
            {matchedRoute?.routeName || 'Ghotki-Adilpur'} stops.
          </span>
        </div>
      )}

      {/* Main Full-Width Live Map */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-md">
        <LiveMap
          vanPosition={vanCoords}
          heading={heading}
          speed={speed}
          accuracy={accuracy}
          schoolPosition={[schoolLat, schoolLng]}
          schoolName={schoolName}
          pickupPoints={matchedRoute?.pickupPoints || []}
          pathCoordinates={matchedRoute?.pathCoordinates || []}
          vanPlate={selectedVan?.registrationNumber || 'GS-2024-GHOTKI'}
          driverName={selectedVan?.driverId?.name || selectedVan?.driverName || 'Assigned Driver'}
          lastUpdated={lastTelemetry}
          isSimulated={isSimulated}
          height="540px"
        />
      </div>

      {/* Van telemetry cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {vans.map((van, idx) => {
          const vanId = van._id || van.id;
          const isSelected = idx === selectedVanIndex;
          const hasLiveTrip = trips.some(
            (t) =>
              t.status === 'In Progress' &&
              ((t.vanId?._id || t.vanId) === vanId)
          );
          const isStreaming = hasLiveTrip || (trips.length === 0 && idx === 0);

          return (
            <button
              type="button"
              key={vanId}
              onClick={() => setSelectedVanIndex(idx)}
              className={`text-left bg-white p-4 rounded-2xl border shadow-xs flex items-center justify-between transition-all ${
                isSelected ? 'border-blue-600 ring-2 ring-blue-100' : 'border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`p-2.5 rounded-xl ${
                    isStreaming ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  <Bus className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">
                    {van.registrationNumber} ({van.model})
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Driver: {van.driverId?.name || van.driverName || 'Unassigned'}
                  </p>
                </div>
              </div>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  isStreaming
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {isStreaming ? 'STREAMING LIVE' : 'STANDBY'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default LiveTracking;
