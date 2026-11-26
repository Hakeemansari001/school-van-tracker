import React from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import { 
  Compass, Users, Bus, Route as RouteIcon, 
  CheckCircle2, Bell, ShieldAlert, FileText, 
  Settings, Smartphone, Lock, Eye
} from 'lucide-react';

export const FeaturesPage = () => {
  const featureList = [
    {
      category: "Real-Time GPS Tracking",
      icon: Compass,
      color: "blue",
      items: [
        "Live driver geolocation streaming with 5-10s updates",
        "Vehicle speed, heading rotation, and GPS accuracy bounds",
        "OpenStreetMap tiles with custom van and school gate markers",
        "Realistic simulation toggle for lab evaluation and desktop testing"
      ]
    },
    {
      category: "Digital Boarding Attendance",
      icon: CheckCircle2,
      color: "emerald",
      items: [
        "One-click status updates: Waiting, Picked Up, Dropped Off, Absent",
        "Automatic timestamping prevents manual falsification",
        "Immediate sync to parent dashboard status pill",
        "Filtered daily attendance sheets with export capabilities"
      ]
    },
    {
      category: "Fleet & Route Planning",
      icon: RouteIcon,
      color: "indigo",
      items: [
        "Custom route builder with sequential waypoint coordinates",
        "Vehicle capacity limits and driver-van pairing",
        "Student pickup order sequencing to minimize total transit time",
        "Automated stop progression as the van moves"
      ]
    },
    {
      category: "Safety & Incident Management",
      icon: ShieldAlert,
      color: "rose",
      items: [
        "Instant one-touch Emergency SOS for vehicle breakdowns or delays",
        "Exact GPS snapshot delivered directly to Admin command desk",
        "Targeted parent alerts without causing campus-wide panic",
        "Role-isolated privacy: parents only see their assigned children"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
            System Capabilities
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Designed for Reliability, Safety, and Transparency
          </h1>
          <p className="text-base text-slate-600">
            Explore the comprehensive feature set powering the School Van Tracker FYP architecture.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {featureList.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div key={idx} className="bg-white p-7 rounded-2xl border border-slate-200/90 shadow-xs space-y-5">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{feature.category}</h3>
                </div>
                <ul className="space-y-3">
                  {feature.items.map((item, itemIdx) => (
                    <li key={itemIdx} className="flex items-start gap-2.5 text-xs text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FeaturesPage;
