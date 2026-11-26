import React from 'react';
import { Link } from 'react-router-dom';
import { Bus, Shield, MapPin, Phone, Mail, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <Bus className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                VanTrack<span className="text-blue-400">.</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Real-time school van tracking, driver route telemetry, student boarding verification, and parent safety monitoring system.
            </p>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-emerald-950/60 px-3 py-1.5 rounded-lg border border-emerald-800/50 w-fit">
              <Shield className="w-4 h-4" />
              <span>Full-Stack Final Year Project (FYP)</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Portals</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="hover:text-blue-400 transition-colors">School Admin Portal</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-blue-400 transition-colors">Van Driver Console</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-blue-400 transition-colors">Parent Live Tracking</Link>
              </li>
              <li>
                <Link to="/features" className="hover:text-blue-400 transition-colors">System Capabilities</Link>
              </li>
            </ul>
          </div>

          {/* Modules */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Core Safety</h4>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                <span>OpenStreetMap GPS Tracker</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                <span>Digital Pickup Attendance</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                <span>Emergency SOS Dispatch</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                <span>Role-Based Access Control</span>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Contact Info</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>Central Campus, Department of Computer Science & Software Engineering</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                <span>+1 (800) 555-VANS</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <span>fyp.project@schoolvan.edu</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} School Van Tracker System. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Engineered with React, Node.js, Leaflet & Socket.IO
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
