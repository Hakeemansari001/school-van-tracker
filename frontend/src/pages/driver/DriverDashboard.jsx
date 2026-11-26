import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Bus, Play, Pause, Square, UserCheck, 
  MapPin, ShieldAlert, Navigation, Clock, CheckCircle2, AlertCircle 
} from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import { DEMO_ACTIVE_TRIP, DEMO_ROUTES, DEMO_STUDENTS, DEMO_VANS } from '../../services/mockData';

export const DriverDashboard = () => {
  const [tripState, setTripState] = useState('In Progress'); // 'Not Started' | 'In Progress' | 'Paused' | 'Completed'
  const van = DEMO_VANS[0];
  const route = DEMO_ROUTES[0];
  const assignedStudents = DEMO_STUDENTS;

  const handleTripAction = (action) => {
    setTripState(action);
  };

  return (
    <div className="space-y-6">
      {/* Top Welcome Card with Quick Trip Controller */}
      <div className="bg-gradient-to-r from-slate-900 to-navy-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-400 bg-blue-950/60 px-3 py-1 rounded-full border border-blue-800/60">
              Assigned Vehicle: {van.registrationNumber}
            </span>
            <h2 className="text-2xl font-black mt-2 tracking-tight">Driver Control Cockpit</h2>
            <p className="text-xs text-slate-400 mt-1">Route: {route.routeName}</p>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={tripState === 'In Progress' ? 'success' : tripState === 'Paused' ? 'warning' : 'default'} size="lg">
              {tripState.toUpperCase()}
            </Badge>
          </div>
        </div>

        {/* Big Trip Controls for Drivers on Mobile / Tablet */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <button
            onClick={() => handleTripAction('In Progress')}
            disabled={tripState === 'In Progress'}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-md transition-all"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Start Trip</span>
          </button>

          <button
            onClick={() => handleTripAction('Paused')}
            disabled={tripState !== 'In Progress'}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs bg-amber-600 hover:bg-amber-500 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-md transition-all"
          >
            <Pause className="w-4 h-4" />
            <span>Pause Trip</span>
          </button>

          <button
            onClick={() => handleTripAction('In Progress')}
            disabled={tripState !== 'Paused'}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-md transition-all"
          >
            <Play className="w-4 h-4" />
            <span>Resume</span>
          </button>

          <button
            onClick={() => handleTripAction('Completed')}
            disabled={tripState === 'Completed' || tripState === 'Not Started'}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-md transition-all"
          >
            <Square className="w-4 h-4 fill-white" />
            <span>End Trip</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard
          title="Assigned Students"
          value={assignedStudents.length}
          subtitle="On this morning route"
          icon={UserCheck}
          color="blue"
        />
        <StatCard
          title="Pickups Done"
          value="2"
          subtitle="Students boarded"
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Stops Pending"
          value="2"
          subtitle="Remaining pickup points"
          icon={MapPin}
          color="amber"
        />
        <StatCard
          title="Next Stop"
          value="Stop 3"
          subtitle="River Road (Highgrove)"
          icon={Navigation}
          color="indigo"
        />
      </div>

      {/* Quick Links for Driver */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/driver/trip"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-blue-500 hover:shadow-md transition-all flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-xs">Active GPS Radar</h4>
              <p className="text-[11px] text-slate-500">Live stream location to parents</p>
            </div>
          </div>
          <span className="text-blue-600 font-bold">&rarr;</span>
        </Link>

        <Link
          to="/driver/attendance"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-blue-500 hover:shadow-md transition-all flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-xs">Boarding Attendance</h4>
              <p className="text-[11px] text-slate-500">Mark picked up or absent</p>
            </div>
          </div>
          <span className="text-emerald-600 font-bold">&rarr;</span>
        </Link>

        <Link
          to="/driver/sos"
          className="bg-rose-50/70 p-5 rounded-2xl border border-rose-200 shadow-xs hover:bg-rose-100/70 transition-all flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-rose-600 text-white">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-rose-900 text-xs">Emergency SOS</h4>
              <p className="text-[11px] text-rose-700">Dispatch immediate distress alert</p>
            </div>
          </div>
          <span className="text-rose-600 font-bold">&rarr;</span>
        </Link>
      </div>

      {/* Stop Progression Checklist */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-sm">Today's Stop Order Checklist</h3>
          <span className="text-xs text-slate-400">Route 1 Morning</span>
        </div>

        <div className="space-y-3">
          {route.pickupPoints.map((pt, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-xl border flex items-center justify-between text-xs transition-colors ${
                idx < 2
                  ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                  : idx === 2
                  ? 'bg-blue-50/80 border-blue-300 text-blue-950 font-semibold'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                    idx < 2 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {idx < 2 ? '✓' : idx + 1}
                </div>
                <div>
                  <p className="font-bold">{pt.name}</p>
                  <p className="text-[11px] text-slate-500">Boarding: {pt.students?.join(', ')}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="font-mono text-xs font-bold">{pt.time}</span>
                <p className="text-[10px] uppercase font-bold text-slate-400">
                  {idx < 2 ? 'Completed' : idx === 2 ? 'Next Up' : 'Pending'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;
