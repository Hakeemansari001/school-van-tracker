import React from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import { Bus, Code, Database, Server, Smartphone, ShieldCheck, MapPin, CheckCircle2 } from 'lucide-react';

export const AboutPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
            Final Year Project Overview
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            About the School Van Tracker System
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            The School Van Tracker System is an academic Final Year Project (FYP) engineered to demonstrate full-stack software development, distributed real-time telemetry, geographic mapping, and secure multi-tenant role-based access control.
          </p>
        </div>

        {/* Project Objectives */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 border border-blue-100">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">Student Transit Safety</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Eliminate the uncertainty of student transit by giving parents live visual telemetry and automated boarding timestamps.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 border border-emerald-100">
              <Bus className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">Fleet Route Governance</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Provide school administration with tools to schedule routes, organize stop sequences, assign drivers, and review trip logs.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4 border border-amber-100">
              <Smartphone className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">Cost-Free Open Stack</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Engineered with zero paid API dependencies, utilizing OpenStreetMap tiles and HTML5 browser geolocation for maximum accessibility.
            </p>
          </div>
        </div>

        {/* Technical Architecture Specs */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Full-Stack Technical Architecture</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                <Code className="w-4 h-4 text-blue-600" />
                <span>Frontend Layer</span>
              </div>
              <p className="text-slate-500">React 18/19, Vite, Tailwind CSS, React Router v6, React Leaflet, Recharts</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                <Server className="w-4 h-4 text-blue-600" />
                <span>Backend REST & Sockets</span>
              </div>
              <p className="text-slate-500">Node.js, Express.js, Socket.IO WebSockets, Express Validator, JWT</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                <Database className="w-4 h-4 text-blue-600" />
                <span>Database & Models</span>
              </div>
              <p className="text-slate-500">MongoDB with Mongoose ODM, indexed schemas, cascading relations</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span>Telemetry & GIS</span>
              </div>
              <p className="text-slate-500">OpenStreetMap, Leaflet Polyline, Browser W3C Geolocation API</p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AboutPage;
