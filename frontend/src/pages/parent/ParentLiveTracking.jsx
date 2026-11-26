import React, { useState, useEffect, useRef } from 'react';
import { Compass, RefreshCw, AlertCircle, MapPin, School, Phone, CheckCircle2, Radio } from 'lucide-react';
import LiveMap from '../../components/maps/LiveMap';
import { DEMO_ROUTES, DEMO_ACTIVE_TRIP, DEMO_STUDENTS } from '../../services/mockData';
import { getSocket } from '../../services/socket';

export const ParentLiveTracking = () => {
  const route = DEMO_ROUTES[0];
  const child = DEMO_STUDENTS[0]; // Ali Raza Mahar (Stop 1: Bhittai Abad Chowk, Ghotki)

  const [vanCoords, setVanCoords] = useState([DEMO_ACTIVE_TRIP.currentLocation.lat, DEMO_ACTIVE_TRIP.currentLocation.lng]);
  const [speed, setSpeed] = useState(42);
  const [heading, setHeading] = useState(40);
  const [accuracy, setAccuracy] = useState(5);
  const [lastTelemetry, setLastTelemetry] = useState(new Date().toLocaleTimeString());
  const [isSimulated, setIsSimulated] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);

  const socketRef = useRef(null);

  // Connect to Socket.IO and listen for driver telemetry broadcasts
  useEffect(() => {
    socketRef.current = getSocket();

    if (socketRef.current) {
      if (socketRef.current.connected) setSocketConnected(true);

      socketRef.current.on('connect', () => {
        setSocketConnected(true);
        // Join specific trip room
        socketRef.current.emit('join_trip_room', DEMO_ACTIVE_TRIP.id);
      });

      socketRef.current.emit('join_trip_room', DEMO_ACTIVE_TRIP.id);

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
        setSocketConnected(false);
      });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.off('van_location_broadcast');
      }
    };
  }, []);

  // Simulation loop along the Ghotki-Adilpur road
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
        setHeading((prev) => (prev + 20) % 360);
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
            <h2 className="text-xl font-bold text-slate-900">Live Van Telemetry Map</h2>
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
              socketConnected ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}>
              <Radio className="w-3 h-3 text-emerald-600 animate-pulse" />
              <span>{socketConnected ? 'Socket.IO Live' : 'Connecting Stream...'}</span>
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Tracking {child.name}'s school van (GS-2024-GHOTKI) along Ghotki &rarr; Adilpur Route
          </p>
        </div>

        <button
          onClick={() => setIsSimulated(!isSimulated)}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border shadow-xs ${
            isSimulated
              ? 'bg-amber-500 text-white border-amber-600'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          {isSimulated ? 'Stop Live Simulator' : 'Run Ghotki-Adilpur Demo Simulation'}
        </button>
      </div>

      {isSimulated && (
        <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span><strong>DEMO SIMULATION ACTIVE:</strong> Van moving across Ghotki, Pir Qadir Shah, Jamra, and Adilpur stops.</span>
        </div>
      )}

      {/* Main Leaflet Map with pickup and school markers */}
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
          height="520px"
        />
      </div>

      {/* Honest Arrival & Stop details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Your Child's Pickup Stop</h4>
          <p className="text-xs text-slate-700 font-semibold">{child.pickupAddress}</p>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Stop #1 on Ghotki-Adilpur Route. Scheduled time: ~07:15 AM. Real-time arrival depends on morning road conditions.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">School Destination</h4>
          <p className="text-xs text-slate-700 font-semibold">{route.schoolLocation.name}</p>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Final destination where students are safely received by faculty and gates are secured.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ParentLiveTracking;
