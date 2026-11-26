import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Bus, Shield, Compass, Bell, CheckCircle2, 
  MapPin, Clock, ArrowRight, UserCheck, ShieldAlert,
  Smartphone, Database, Lock, Eye, Users, ChevronRight
} from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import LiveMap from '../components/maps/LiveMap';
import { DEMO_ROUTES } from '../services/mockData';

export const LandingPage = () => {
  const [demoPos, setDemoPos] = useState([27.8740, 69.2925]);
  const defaultRoute = DEMO_ROUTES[0];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-white via-blue-50/30 to-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Heading and CTA */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/70 text-blue-700 text-xs font-bold border border-blue-200">
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
                <span>Final Year Project (FYP) • Real-Time GPS Tracking System</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                Your Child's Journey, <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500">
                  Always in Sight.
                </span>
              </h1>

              <p className="text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                A modern, full-stack school van telemetry and attendance solution. Designed for schools to manage fleets and routes, drivers to track stops seamlessly, and parents to monitor live bus locations with zero guesswork.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/25 transition-all text-base"
                >
                  <span>Launch Live Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/features"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 shadow-xs transition-colors text-base"
                >
                  <span>Explore Capabilities</span>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 border-t border-slate-200/80 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-600 font-medium">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>OpenStreetMap Free GPS Tiles</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Real-Time Socket.IO Telemetry</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Instant Boarding Attendance</span>
                </div>
              </div>
            </div>

            {/* Right Column: Live Interactive Tracking Preview */}
            <div className="lg:col-span-5">
              <div className="bg-white p-3 rounded-3xl shadow-xl border border-slate-200/90 relative">
                <div className="flex items-center justify-between pb-3 px-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500"></span>
                    <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                    <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                    <span className="ml-2 text-xs font-bold text-slate-700">Live Van Telemetry Preview</span>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    Active Run
                  </span>
                </div>

                <div className="mt-3">
                  <LiveMap
                    vanPosition={demoPos}
                    schoolPosition={[defaultRoute.schoolLocation.lat, defaultRoute.schoolLocation.lng]}
                    schoolName={defaultRoute.schoolLocation.name}
                    pickupPoints={defaultRoute.pickupPoints}
                    pathCoordinates={defaultRoute.pathCoordinates}
                    vanPlate="GS-2024-GHOTKI"
                    driverName="Ustad Abdul Rasheed Chachar"
                    speed={42}
                    accuracy={5}
                    height="380px"
                  />
                </div>

                <div className="mt-3 p-3 bg-slate-50 rounded-2xl flex items-center justify-between text-xs border border-slate-100">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span className="text-slate-600">Next: Pir Qadir Shah Stop (~07:30 AM) &rarr; Adilpur (07:55 AM)</span>
                  </div>
                  <Link to="/login" className="font-bold text-blue-600 hover:underline">
                    View in Parent App &rarr;
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Three User Roles Section */}
      <section className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              Role-Based Architecture
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Three Dedicated Panels for Complete Transport Oversight
            </h2>
            <p className="text-base text-slate-600">
              Tailored interfaces built specifically for school administrators, van drivers, and student parents.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Admin Panel Card */}
            <div className="bg-slate-50 rounded-2xl p-7 border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-5 shadow-md shadow-blue-600/20">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">School Admin Panel</h3>
                <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                  Full control over school fleet operations, students, drivers, parents, routes, daily logs, and emergency broadcasts.
                </p>
                <ul className="space-y-2.5 text-xs text-slate-700 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>CRUD management for Students & Drivers</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Live fleet map with all active vans</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Attendance logs & CSV report exports</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>School route creation & waypoint ordering</span>
                  </li>
                </ul>
              </div>
              <Link
                to="/login"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-blue-700 bg-blue-100/70 hover:bg-blue-200/80 transition-colors"
              >
                <span>Enter Admin Demo</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Driver Panel Card */}
            <div className="bg-slate-50 rounded-2xl p-7 border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center mb-5 shadow-md shadow-slate-900/20">
                  <Bus className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Driver Cockpit</h3>
                <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                  Streamlined, mobile-friendly interface for drivers to broadcast GPS location, manage route stops, and check in students.
                </p>
                <ul className="space-y-2.5 text-xs text-slate-700 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>One-touch Start / Pause / End trip switch</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Browser Geolocation GPS streaming</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Mark student Picked Up, Dropped, or Absent</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Emergency SOS dispatch with coordinates</span>
                  </li>
                </ul>
              </div>
              <Link
                to="/login"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-slate-800 bg-slate-200 hover:bg-slate-300 transition-colors"
              >
                <span>Enter Driver Demo</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Parent Panel Card */}
            <div className="bg-slate-50 rounded-2xl p-7 border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white flex items-center justify-center mb-5 shadow-md shadow-sky-600/20">
                  <Shield className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Parent Family Portal</h3>
                <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                  Peace of mind for parents to track their specific children's van in real-time, view boarding milestones, and receive instant alerts.
                </p>
                <ul className="space-y-2.5 text-xs text-slate-700 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Live Leaflet map with van marker updates</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Boarding status (Waiting, Picked Up, Dropped)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Supports multiple linked children seamlessly</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Strict privacy: never see other parents' kids</span>
                  </li>
                </ul>
              </div>
              <Link
                to="/login"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-sky-800 bg-sky-100 hover:bg-sky-200 transition-colors"
              >
                <span>Enter Parent Demo</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              Simple Workflow
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              How the Real-Time GPS Tracking System Operates
            </h2>
            <p className="text-base text-slate-600">
              From the morning route departure to safe school drop-off, every step is synchronized via WebSockets and MongoDB.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 relative">
              <span className="absolute -top-3.5 left-6 px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-black">
                01
              </span>
              <h4 className="font-bold text-slate-900 mt-2 mb-2 text-base">Trip Kickoff</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Driver logs into mobile cockpit and taps "Start Trip". Location permission is granted via HTML5 Geolocation API.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 relative">
              <span className="absolute -top-3.5 left-6 px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-black">
                02
              </span>
              <h4 className="font-bold text-slate-900 mt-2 mb-2 text-base">Telemetry Stream</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Coordinates, speed, and heading are transmitted every 5–10s to Node.js backend & logged in MongoDB.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 relative">
              <span className="absolute -top-3.5 left-6 px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-black">
                03
              </span>
              <h4 className="font-bold text-slate-900 mt-2 mb-2 text-base">Socket.IO Broadcast</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                The location is instantly broadcast only to authorized parents whose children are assigned to that van trip.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 relative">
              <span className="absolute -top-3.5 left-6 px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-black">
                04
              </span>
              <h4 className="font-bold text-slate-900 mt-2 mb-2 text-base">Attendance & Safety</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Driver scans/marks student boarding. Parents get instant status badges: Picked Up, On The Way, or Arrived.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Safety & Emergency SOS Section */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-950 text-rose-400 text-xs font-bold border border-rose-800">
                <ShieldAlert className="w-4 h-4" />
                <span>Zero Compromise Safety Architecture</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Emergency SOS Dispatch & Instant Incident Notification
              </h2>

              <p className="text-slate-300 text-base leading-relaxed">
                In unforeseen road emergencies, flat tires, or security incidents, drivers can trigger a one-tap Emergency SOS with precise coordinates, immediately alerting the school admin desk and linked families.
              </p>

              <div className="space-y-3 text-sm text-slate-300">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>Immediate high-priority visual alert on Admin console</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>GPS location snapshot logged at exact moment of distress</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>Role-isolated notifications prevent panic while informing guardians</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/80 p-6 rounded-3xl border border-slate-700 shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500 animate-ping"></div>
                  <span className="font-bold text-rose-400 text-sm">Emergency SOS Dispatch Simulation</span>
                </div>
                <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded">Real-Time</span>
              </div>
              <div className="p-4 bg-rose-950/40 rounded-2xl border border-rose-900/60 text-xs space-y-2">
                <div className="flex items-center justify-between text-rose-300 font-bold">
                  <span>VAN SV-2024-ALPHA</span>
                  <span>07:28 AM</span>
                </div>
                <p className="text-slate-300">
                  Driver Robert Jenkins reported: <em>"Traffic obstruction & engine inspection near Sector G-9. Delay estimated ~10 mins."</em>
                </p>
                <div className="text-[11px] text-slate-400">
                  Coordinates: 33.69450° N, 73.05680° E
                </div>
              </div>
              <div className="text-xs text-slate-400 flex items-center justify-between pt-2">
                <span>St. Jude School Command Center</span>
                <span className="text-emerald-400 font-semibold">Response Unit Notified</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default LandingPage;
