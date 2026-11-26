import React from 'react';
import { Route as RouteIcon, MapPin, Navigation, School, Clock } from 'lucide-react';
import LiveMap from '../../components/maps/LiveMap';
import { DEMO_ROUTES } from '../../services/mockData';

export const MyRoutePage = () => {
  const route = DEMO_ROUTES[0];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Today's Assigned Route</h2>
        <p className="text-xs text-slate-500">{route.routeName} • Total: {route.totalDistance} (~{route.estimatedDuration})</p>
      </div>

      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs">
        <LiveMap
          vanPosition={route.pathCoordinates[2]}
          schoolPosition={[route.schoolLocation.lat, route.schoolLocation.lng]}
          schoolName={route.schoolLocation.name}
          pickupPoints={route.pickupPoints}
          pathCoordinates={route.pathCoordinates}
          vanPlate="GS-2024-GHOTKI"
          height="380px"
        />
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 text-sm">Ordered Route Waypoints</h3>
        <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
          {route.pickupPoints.map((pt, idx) => (
            <div key={idx} className="p-3.5 bg-slate-50/70 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                  {idx + 1}
                </span>
                <div>
                  <h4 className="font-bold text-slate-800">{pt.name}</h4>
                  <p className="text-[11px] text-slate-500">Boarding: {pt.students?.join(', ')}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="font-mono font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                  {pt.time}
                </span>
              </div>
            </div>
          ))}

          {/* Destination */}
          <div className="p-3.5 bg-blue-50/60 flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center text-xs">
                ★
              </span>
              <div>
                <h4 className="font-bold text-slate-900">{route.schoolLocation.name}</h4>
                <p className="text-[11px] text-slate-500">Destination: Main School Gate</p>
              </div>
            </div>
            <span className="font-mono font-bold text-blue-700 bg-white px-2 py-0.5 rounded border border-blue-200">
              07:55 AM
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyRoutePage;
