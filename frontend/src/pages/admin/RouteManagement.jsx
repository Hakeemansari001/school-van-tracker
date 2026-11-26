import React, { useState } from 'react';
import { Route as RouteIcon, Plus, MapPin, Navigation, Clock, CheckCircle2 } from 'lucide-react';
import { DEMO_ROUTES, DEMO_VANS } from '../../services/mockData';
import LiveMap from '../../components/maps/LiveMap';
import Modal from '../../components/common/Modal';

export const RouteManagement = () => {
  const [routes, setRoutes] = useState(DEMO_ROUTES);
  const [selectedRoute, setSelectedRoute] = useState(DEMO_ROUTES[0]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Transit Routes & Waypoint Stops</h2>
          <p className="text-xs text-slate-500">Configure morning and afternoon pickup sequences, distance metrics, and van assignments</p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Route</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Route List */}
        <div className="lg:col-span-5 space-y-4">
          {routes.map((r) => {
            const isSelected = selectedRoute.id === r.id;
            return (
              <div
                key={r.id}
                onClick={() => setSelectedRoute(r)}
                className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/40 shadow-sm'
                    : 'border-slate-200/80 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 text-sm">{r.routeName}</h4>
                  <span className="text-[11px] font-bold text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded-md">
                    {r.estimatedDuration}
                  </span>
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-blue-600" />
                    <span><strong>{r.pickupPoints.length}</strong> Pickup Stops</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Navigation className="w-3.5 h-3.5 text-blue-600" />
                    <span>Distance: <strong>{r.totalDistance}</strong></span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Destination:</span>
                  <span className="font-semibold text-slate-800">{r.schoolLocation.name}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Route Stops Preview & Map */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Route Waypoint Visualizer</h3>
            <span className="text-xs font-semibold text-slate-500">{selectedRoute.routeName}</span>
          </div>

          <LiveMap
            vanPosition={selectedRoute.pathCoordinates[0]}
            schoolPosition={[selectedRoute.schoolLocation.lat, selectedRoute.schoolLocation.lng]}
            schoolName={selectedRoute.schoolLocation.name}
            pickupPoints={selectedRoute.pickupPoints}
            pathCoordinates={selectedRoute.pathCoordinates}
            vanPlate="GS-2024-GHOTKI"
            height="380px"
          />

          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Pickup Stop Schedule</h4>
            <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
              {selectedRoute.pickupPoints.map((pt, idx) => (
                <div key={idx} className="p-3 bg-slate-50 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-bold text-slate-800">{pt.name}</p>
                      <p className="text-[11px] text-slate-500">Students: {pt.students?.join(', ')}</p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {pt.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create New Bus Route"
      >
        <div className="space-y-3 text-xs">
          <p className="text-slate-600">
            Define route name, assign dedicated vehicle, and sequentially pin waypoint stops.
          </p>
          <input
            type="text"
            placeholder="Route Name (e.g. West Valley Express)"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
          />
          <div className="pt-2 flex justify-end gap-2">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
            >
              Close
            </button>
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold"
            >
              Save Route Plan
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default RouteManagement;
