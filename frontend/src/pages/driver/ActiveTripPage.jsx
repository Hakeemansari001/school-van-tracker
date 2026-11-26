import React, { useState, useEffect, useRef } from 'react';
import { 
  Navigation, Play, Pause, Square, AlertCircle, 
  RefreshCw, Smartphone, ShieldCheck, Compass, CheckCircle2 
} from 'lucide-react';
import LiveMap from '../../components/maps/LiveMap';
import Badge from '../../components/common/Badge';
import { DEMO_ROUTES, DEMO_ACTIVE_TRIP } from '../../services/mockData';
import { getSocket } from '../../services/socket';

export const ActiveTripPage = () => {
  const route = DEMO_ROUTES[0];
  const [isTripActive, setIsTripActive] = useState(true);
  const [isDemoSimulation, setIsDemoSimulation] = useState(false);
  const [coords, setCoords] = useState([DEMO_ACTIVE_TRIP.currentLocation.lat, DEMO_ACTIVE_TRIP.currentLocation.lng]);
  const [speed, setSpeed] = useState(42);
  const [accuracy, setAccuracy] = useState(5);
  const [heading, setHeading] = useState(40);
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString());
  const [gpsError, setGpsError] = useState(null);
  const [trackingSource, setTrackingSource] = useState('Device GPS (watchPosition)');

  const watchIdRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    socketRef.current = getSocket();
  }, []);

  // Transmit location over Socket.IO whenever coordinates update
  const emitLocation = (lat, lng, spd, acc, hdg) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('driver_location_update', {
        tripId: DEMO_ACTIVE_TRIP.id,
        vanId: 'van_1',
        driverId: 'usr_driver_1',
        latitude: lat,
        longitude: lng,
        speed: spd,
        heading: hdg,
        accuracy: acc,
        timestamp: new Date().toISOString(),
      });
    }
  };

  // Real HTML5 Geolocation when trip is active & demo simulation is OFF
  useEffect(() => {
    if (isTripActive && !isDemoSimulation) {
      if ('geolocation' in navigator) {
        setGpsError(null);
        setTrackingSource('Real Mobile GPS (navigator.geolocation)');

        try {
          watchIdRef.current = navigator.geolocation.watchPosition(
            (pos) => {
              const { latitude, longitude, speed: s, accuracy: acc, heading: h } = pos.coords;
              const spd = s ? Math.round(s * 3.6) : Math.floor(35 + Math.random() * 10);
              const curAcc = Math.round(acc) || 5;
              const curHdg = h ? Math.round(h) : 40;

              setCoords([latitude, longitude]);
              setSpeed(spd);
              setAccuracy(curAcc);
              setHeading(curHdg);
              setLastUpdated(new Date().toLocaleTimeString());
              setGpsError(null);

              emitLocation(latitude, longitude, spd, curAcc, curHdg);
            },
            (err) => {
              let msg = 'Unable to acquire GPS coordinates.';
              if (err.code === 1) msg = 'Location access was denied. Please grant permission or run Demo Mode.';
              else if (err.code === 2) msg = 'Position unavailable. GPS weak or offline.';
              else if (err.code === 3) msg = 'Location request timed out.';
              setGpsError(msg);
            },
            {
              enableHighAccuracy: true,
              maximumAge: 5000,
              timeout: 10000,
            }
          );
        } catch (e) {
          setGpsError('Geolocation initialization failed on device.');
        }
      } else {
        setGpsError('Geolocation is not supported by your current browser.');
      }
    } else {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    }

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [isTripActive, isDemoSimulation]);

  // Demo Simulation fallback along the Ghotki-Adilpur corridor
  useEffect(() => {
    let interval = null;
    let index = 0;
    const path = route.pathCoordinates;

    if (isTripActive && isDemoSimulation) {
      setTrackingSource('DEMO GPS SIMULATOR (Ghotki-Adilpur Road)');
      interval = setInterval(() => {
        index = (index + 1) % path.length;
        const pt = path[index];
        const newLat = pt[0] + (Math.random() - 0.5) * 0.0002;
        const newLng = pt[1] + (Math.random() - 0.5) * 0.0002;
        const newSpeed = Math.floor(35 + Math.random() * 12);
        const newHdg = (heading + 15) % 360;

        setCoords([newLat, newLng]);
        setSpeed(newSpeed);
        setAccuracy(4);
        setHeading(newHdg);
        setLastUpdated(new Date().toLocaleTimeString());

        emitLocation(newLat, newLng, newSpeed, 4, newHdg);
      }, 3500);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTripActive, isDemoSimulation, route.pathCoordinates]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Active Trip GPS Stream</h2>
          <p className="text-xs text-slate-500">
            Broadcasting live coordinates for Route: Jeejal Aman School Ghotki &rarr; Adilpur
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsDemoSimulation(!isDemoSimulation)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              isDemoSimulation
                ? 'bg-amber-500 text-white border-amber-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {isDemoSimulation ? 'Switch to Device GPS' : 'Run Ghotki-Adilpur Demo GPS'}
          </button>
        </div>
      </div>

      <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-2xl text-xs text-blue-900 space-y-1">
        <div className="flex items-center gap-2 font-bold">
          <Smartphone className="w-4 h-4 text-blue-600 shrink-0" />
          <span>Driver Cockpit Live Broadcast:</span>
        </div>
        <p className="text-[11px] text-blue-800 leading-relaxed">
          Coordinates are transmitted every ~5 seconds to parents and admin console via WebSockets. Keep browser tab open while driving.
        </p>
      </div>

      {gpsError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 space-y-2">
          <div className="flex items-center gap-2 font-bold">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>GPS Sensor Notice:</span>
          </div>
          <p>{gpsError}</p>
          <button
            onClick={() => setIsDemoSimulation(true)}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs"
          >
            Switch to Ghotki Demo Route Simulator
          </button>
        </div>
      )}

      {/* Live Map Display */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 text-xs">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${isTripActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
            <span className="font-bold text-slate-800">Source: {trackingSource}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-500 font-medium">
            <span>Accuracy: <strong className="text-slate-800">±{accuracy}m</strong></span>
            <span>Speed: <strong className="text-slate-800">{speed} km/h</strong></span>
            <span>Last Update: <strong className="text-slate-800">{lastUpdated}</strong></span>
          </div>
        </div>

        <LiveMap
          vanPosition={coords}
          heading={heading}
          speed={speed}
          accuracy={accuracy}
          schoolPosition={[route.schoolLocation.lat, route.schoolLocation.lng]}
          schoolName={route.schoolLocation.name}
          pickupPoints={route.pickupPoints}
          pathCoordinates={route.pathCoordinates}
          vanPlate="GS-2024-GHOTKI"
          driverName="Ustad Abdul Rasheed Chachar"
          lastUpdated={lastUpdated}
          isSimulated={isDemoSimulation}
          height="450px"
        />
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase text-slate-400">Current Trip State</span>
          <h4 className="text-sm font-bold text-slate-900 mt-0.5">
            {isTripActive ? 'Active GPS Stream Broadcasting' : 'Trip Paused / Ended'}
          </h4>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {isTripActive ? (
            <button
              onClick={() => setIsTripActive(false)}
              className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl font-bold text-xs bg-rose-600 hover:bg-rose-700 text-white shadow-xs transition-colors"
            >
              Stop Tracking & End Trip
            </button>
          ) : (
            <button
              onClick={() => setIsTripActive(true)}
              className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors"
            >
              Resume Live Tracking
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActiveTripPage;
