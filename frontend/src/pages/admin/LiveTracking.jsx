import React, { useState, useEffect, useRef } from 'react';
import { Compass, RefreshCw, AlertCircle, MapPin, Activity, ShieldCheck, Bus, Radio } from 'lucide-react';
import LiveMap from '../../components/maps/LiveMap';
import { DEMO_ROUTES, DEMO_ACTIVE_TRIP, DEMO_VANS } from '../../services/mockData';
import { getSocket } from '../../services/socket';

export const LiveTracking = () => {
  const route = DEMO_ROUTES[0];
  const [isSimulated, setIsSimulated] = useState(false);
  const [vanCoords, setVanCoords] = useState([DEMO_ACTIVE_TRIP.currentLocation.lat, DEMO_ACTIVE_TRIP.currentLocation.lng]);
  const [speed, setSpeed] = useState(42);
  const [heading, setHeading] = useState(40);
  const [accuracy, setAccuracy] = useState(5);
  const [lastTelemetry, setLastTelemetry] = useState(new Date().toLocaleTimeString());
  const [socketLive, setSocketLive] = useState(false);

  const socketRef = useRef(null);

  useEffect(() => {
    socketRef.current = getSocket();

    if (socketRef.current) {
      if (socketRef.current.connected) setSocketLive(true);

      socketRef.current.on('connect', () => {
        setSocketLive(true);
        socketRef.current.emit('join_admin_radar');
      });

      socketRef.current.emit('join_admin_radar');

      socketRef.current.on('van_location_broadcast', (data) => {
        if (data.latitude && data.longitude) {
          setVanCoords([data.latitude, data.longitude]);
          if (data.speed !== undefined) setSpeed(data.speed);
          if (data.heading !== undefined) setHeading(data.heading);
          if (data.accuracy !== undefined) setAccuracy(data.accuracy);
          setLastTelemetry(new Date().toLocaleTimeString());
        }
      });

      socketRef.current.on('disconnect', () => {
        setSocketLive(false);
      });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.off('van_location_broadcast');
      }
    };
  }, []);

  // Simulation loop when toggle is active
  useEffect(() => {
    let interval = null;
    let step = 0;
    const path = route.pathCoordinates;

    if (isSimulated) {
      interval = setInterval(() => {
        step = (step + 1) % path.length;
        const target = path[step];
        setVanCoords([target[0] + (Math.random() - 0.5) * 0.0003, target[1] + (Math.random() - 0.5) * 0.0003]);
        setSpeed(Math.floor(35 + Math.random() * 12));
        setHeading((prev) => (prev + 15) % 360);
        setLastTelemetry(new Date().toLocaleTimeString());
      }, 3500);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isSimulated, route.pathCoordinates]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">Live Fleet Radar & GPS Streaming</h2>
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
              socketLive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}>
              <Radio className="w-3 h-3 text-emerald-600 animate-pulse" />
              <span>{socketLive ? 'Socket.IO Active' : 'Connecting Stream...'}</span>
            </span>
          </div>
          <p className="text-xs text-slate-500">Live fleet tracking: Jeejal Aman School Ghotki &rarr; Adilpur Route</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSimulated(!isSimulated)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border shadow-xs ${
              isSimulated
                ? 'bg-amber-500 text-white border-amber-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSimulated ? 'animate-spin' : ''}`} />
            <span>{isSimulated ? 'Stop Route Simulation' : 'Run Ghotki-Adilpur Demo Simulation'}</span>
          </button>
        </div>
      </div>

      {isSimulated && (
        <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-800 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>DEMO MODE ACTIVE:</strong> Simulating real-time transit along Ghotki, Bhittai Abad, Pir Qadir Shah, Jamra, and Adilpur stops.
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
          schoolPosition={[route.schoolLocation.lat, route.schoolLocation.lng]}
          schoolName={route.schoolLocation.name}
          pickupPoints={route.pickupPoints}
          pathCoordinates={route.pathCoordinates}
          vanPlate="GS-2024-GHOTKI"
          driverName="Ustad Abdul Rasheed Chachar"
          lastUpdated={lastTelemetry}
          isSimulated={isSimulated}
          height="540px"
        />
      </div>

      {/* Van telemetry cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {DEMO_VANS.map((van, idx) => (
          <div key={van.id} className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${idx === 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                <Bus className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">{van.registrationNumber} ({van.model})</h4>
                <p className="text-[11px] text-slate-500">Driver: {van.driverName}</p>
              </div>
            </div>
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${idx === 0 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'}`}>
              {idx === 0 ? 'STREAMING LIVE' : 'STANDBY'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LiveTracking;
