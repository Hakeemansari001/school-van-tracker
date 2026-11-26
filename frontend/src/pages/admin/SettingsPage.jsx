import React, { useState } from 'react';
import { Settings, School, Lock, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const SettingsPage = () => {
  const { user } = useAuth();
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [schoolData, setSchoolData] = useState({
    name: 'Jeejal Aman Public Higher Secondary School (Bhittai Abad Ghotki)',
    contactEmail: 'info@jeejalaman.edu.pk',
    phone: '+92 300 1234567',
    address: 'Bhittai Abad, Ghotki, Sindh 65110, Pakistan',
    gpsFrequencySeconds: 5,
    autoGeofenceAlerts: true
  });

  const handleSave = (e) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900">System Preferences & Settings</h2>
        <p className="text-xs text-slate-500">Manage school transport details, GPS telemetry polling bounds, and admin security</p>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>System configuration updated successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* School Profile Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <School className="w-4 h-4 text-blue-600" />
            <h3 className="font-bold text-slate-900 text-sm">School Entity Details</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">School / Institution Name</label>
              <input
                type="text"
                value={schoolData.name}
                onChange={(e) => setSchoolData({ ...schoolData, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Dispatch Hotline</label>
              <input
                type="text"
                value={schoolData.phone}
                onChange={(e) => setSchoolData({ ...schoolData, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Transport Email</label>
              <input
                type="email"
                value={schoolData.contactEmail}
                onChange={(e) => setSchoolData({ ...schoolData, contactEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Main Gate Address</label>
              <input
                type="text"
                value={schoolData.address}
                onChange={(e) => setSchoolData({ ...schoolData, address: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
        </div>

        {/* GPS Telemetry Settings */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Settings className="w-4 h-4 text-blue-600" />
            <h3 className="font-bold text-slate-900 text-sm">Telemetry & GPS Rules</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Driver GPS Transmit Interval (Seconds)
              </label>
              <input
                type="number"
                min="3"
                max="30"
                value={schoolData.gpsFrequencySeconds}
                onChange={(e) => setSchoolData({ ...schoolData, gpsFrequencySeconds: parseInt(e.target.value) })}
                className="w-48 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Recommended 5–10s to balance mobile battery life with live tracking smoothness.
              </p>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <input
                type="checkbox"
                id="autoGeofence"
                checked={schoolData.autoGeofenceAlerts}
                onChange={(e) => setSchoolData({ ...schoolData, autoGeofenceAlerts: e.target.checked })}
                className="rounded text-blue-600"
              />
              <label htmlFor="autoGeofence" className="text-slate-700 font-semibold cursor-pointer">
                Automatically trigger "Van Approaching" notification within 500m of student pickup stop
              </label>
            </div>
          </div>
        </div>

        {/* Password & Security Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Lock className="w-4 h-4 text-blue-600" />
            <h3 className="font-bold text-slate-900 text-sm">Security & Password</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">New Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Confirm New Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-colors"
          >
            Save All Preferences
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsPage;
