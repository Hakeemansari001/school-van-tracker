import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, Compass, Shield, Clock, MapPin, 
  Phone, CheckCircle2, ChevronRight, Navigation, AlertCircle 
} from 'lucide-react';
import Badge from '../../components/common/Badge';
import LiveMap from '../../components/maps/LiveMap';
import { DEMO_STUDENTS, DEMO_ACTIVE_TRIP, DEMO_ROUTES, DEMO_NOTIFICATIONS } from '../../services/mockData';

export const ParentDashboard = () => {
  // Parent Sardar Ali Nawaz Mahar has children: Ali Raza (Grade 8-A), Fatima (Grade 5-B), Zainab (Grade 6-B)
  const children = [DEMO_STUDENTS[0], DEMO_STUDENTS[1], DEMO_STUDENTS[5]];
  const [selectedChild, setSelectedChild] = useState(children[0]);
  const route = DEMO_ROUTES[0];
  const trip = DEMO_ACTIVE_TRIP;

  // Status progression milestones
  const milestones = [
    { label: 'Waiting for Pickup', done: true },
    { label: 'Van Approaching', done: true },
    { label: 'Picked Up', done: selectedChild.status === 'Picked Up' },
    { label: 'On The Way', done: selectedChild.status === 'Picked Up' },
    { label: 'Arrived at School', done: false },
    { label: 'Dropped Off', done: false }
  ];

  return (
    <div className="space-y-6">
      {/* Child Switcher Tabs (For parents with 1 or multiple children) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Select Child to Track</span>
          <div className="flex items-center gap-2 mt-1">
            {children.map((child) => {
              const isSelected = selectedChild.id === child.id;
              return (
                <button
                  key={child.id}
                  onClick={() => setSelectedChild(child)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <img
                    src={child.photo}
                    alt={child.name}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                  <span>{child.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <Link
          to="/parent/tracking"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold hover:bg-blue-100 transition-colors shrink-0"
        >
          <Compass className="w-4 h-4" />
          <span>Full-Screen Live GPS Map</span>
        </Link>
      </div>

      {/* Primary Trip Status Card */}
      <div className="bg-gradient-to-r from-blue-900 to-navy-950 text-white p-6 rounded-3xl shadow-xl border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={selectedChild.photo}
              alt={selectedChild.name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-blue-400/40 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black">{selectedChild.name}</h2>
                <Badge variant={selectedChild.status === 'Picked Up' ? 'success' : 'warning'}>
                  {selectedChild.status}
                </Badge>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {selectedChild.class} - Section {selectedChild.section} • {selectedChild.studentId}
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[11px] font-bold uppercase text-blue-400">Assigned School Van</span>
            <p className="text-base font-black text-white">{selectedChild.vanPlate}</p>
            <p className="text-xs text-slate-300">Driver: Ustad Abdul Rasheed Chachar</p>
          </div>
        </div>

        {/* Milestone Stepper */}
        <div className="pt-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Live Boarding Milestones</h4>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
            {milestones.map((ms, idx) => (
              <div
                key={idx}
                className={`p-2.5 rounded-xl text-center text-xs font-semibold border transition-all ${
                  ms.done
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-white/5 text-slate-400 border-white/10'
                }`}
              >
                <div className="text-[10px] font-mono text-slate-400 mb-0.5">Step 0{idx + 1}</div>
                <div className="text-[11px] font-bold">{ms.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Map Preview & Telemetry Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Map Preview */}
        <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Live Van Location</h3>
            <span className="text-xs text-slate-500">Last Telemetry: Just now</span>
          </div>

          <LiveMap
            vanPosition={[trip.currentLocation.lat, trip.currentLocation.lng]}
            schoolPosition={[route.schoolLocation.lat, route.schoolLocation.lng]}
            schoolName={route.schoolLocation.name}
            pickupPoints={route.pickupPoints}
            pathCoordinates={route.pathCoordinates}
            vanPlate="GS-2024-GHOTKI"
            driverName="Ustad Abdul Rasheed Chachar"
            speed={trip.currentLocation.speed}
            accuracy={trip.currentLocation.accuracy}
            height="380px"
          />
        </div>

        {/* Right: Assigned Driver & Transit Info */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Driver Contact Card</h4>
            <div className="flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200"
                alt="Driver"
                className="w-12 h-12 rounded-2xl object-cover border border-slate-200"
              />
              <div>
                <h5 className="font-bold text-slate-900 text-sm">Ustad Abdul Rasheed</h5>
                <p className="text-[11px] text-slate-500">Commercial License DL-GHK-88912</p>
                <p className="text-xs text-amber-600 font-bold mt-0.5">4.9 ★ Rating (9 yrs exp)</p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <a
                href="tel:03019876543"
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-xs border border-blue-200 transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Call Van Driver (+92 301 9876543)</span>
              </a>
            </div>
          </div>

          {/* Honest ETA Note (Master Prompt requirement: no fake ETA) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Arrival Estimate</h4>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600 space-y-1">
              <div className="flex items-center gap-2 text-slate-800 font-bold">
                <Clock className="w-4 h-4 text-blue-600" />
                <span>Scheduled Stop: ~07:15 AM</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Live arrival times vary with morning traffic and street lights. View the live map above for real-time proximity.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParentDashboard;
