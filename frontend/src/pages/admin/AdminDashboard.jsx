import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, UserCheck, UserPlus, Car, Compass, 
  CheckCircle2, AlertTriangle, ArrowRight, Activity, 
  MapPin, Clock, RefreshCw, ShieldAlert 
} from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import AttendanceChart from '../../components/charts/AttendanceChart';
import TripPerformanceChart from '../../components/charts/TripPerformanceChart';
import LiveMap from '../../components/maps/LiveMap';
import { 
  DEMO_STUDENTS, DEMO_DRIVERS, DEMO_PARENTS, 
  DEMO_VANS, DEMO_ROUTES, DEMO_ACTIVE_TRIP, DEMO_NOTIFICATIONS 
} from '../../services/mockData';

export const AdminDashboard = () => {
  const [activeTrip, setActiveTrip] = useState(DEMO_ACTIVE_TRIP);
  const route = DEMO_ROUTES[0];

  return (
    <div className="space-y-6">
      {/* Top Banner if Active Alert exists */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-900 to-navy-900 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h2 className="text-base font-bold">Jeejal Aman Transit Fleet Operating Normally</h2>
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Van GS-2024-GHOTKI actively broadcasting live GPS telemetry along Ghotki &rarr; Adilpur Route.
          </p>
        </div>
        <Link
          to="/admin/live-tracking"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-bold text-white shadow-xs transition-colors flex items-center gap-1.5 shrink-0"
        >
          <Compass className="w-4 h-4" />
          <span>Open Full Fleet Map</span>
        </Link>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Students"
          value={DEMO_STUDENTS.length}
          subtitle="Enrolled in van service"
          icon={Users}
          color="blue"
          trend={+2}
        />
        <StatCard
          title="Active Drivers"
          value={DEMO_DRIVERS.length}
          subtitle="Licensed & assigned"
          icon={UserCheck}
          color="emerald"
        />
        <StatCard
          title="School Vans"
          value={DEMO_VANS.length}
          subtitle="Vehicles in fleet"
          icon={Car}
          color="indigo"
        />
        <StatCard
          title="Active Trips"
          value="1"
          subtitle="En route right now"
          icon={Compass}
          color="amber"
        />
      </div>

      {/* Middle Section: Live Fleet Map & Active Trip Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Live Active Fleet Radar</h3>
              <p className="text-xs text-slate-500">Real-time GPS coordinates via OpenStreetMap</p>
            </div>
            <Link
              to="/admin/live-tracking"
              className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
            >
              <span>Full Screen</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <LiveMap
            vanPosition={[activeTrip.currentLocation.lat, activeTrip.currentLocation.lng]}
            schoolPosition={[route.schoolLocation.lat, route.schoolLocation.lng]}
            schoolName={route.schoolLocation.name}
            pickupPoints={route.pickupPoints}
            pathCoordinates={route.pathCoordinates}
            vanPlate="GS-2024-GHOTKI"
            driverName="Ustad Abdul Rasheed Chachar"
            speed={activeTrip.currentLocation.speed}
            accuracy={activeTrip.currentLocation.accuracy}
            height="400px"
          />
        </div>

        {/* Right: Active Trip Detail & Recent Activities */}
        <div className="lg:col-span-4 space-y-6">
          {/* Active Trip Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Van Details</h4>
              <Badge variant="success">IN PROGRESS</Badge>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Vehicle:</span>
                <span className="font-bold text-slate-800">Toyota HiAce (GS-2024-GHOTKI)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Driver:</span>
                <span className="font-semibold text-slate-800">Ustad Abdul Rasheed</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Route:</span>
                <span className="font-semibold text-slate-800">Jeejal Aman School &rarr; Adilpur</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Start Time:</span>
                <span className="font-semibold text-slate-800">07:10 AM</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Pickups Done:</span>
                <span className="font-bold text-emerald-600">2 of 9 Students</span>
              </div>
            </div>
          </div>

          {/* Recent System Alerts */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Recent Telemetry Events</h4>
            <div className="space-y-2.5">
              {DEMO_NOTIFICATIONS.map((notif) => (
                <div key={notif.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{notif.title}</span>
                    <span className="text-[10px] text-slate-400">{notif.timestamp}</span>
                  </div>
                  <p className="text-slate-500 text-[11px] leading-relaxed">{notif.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AttendanceChart />
        <TripPerformanceChart />
      </div>
    </div>
  );
};

export default AdminDashboard;
