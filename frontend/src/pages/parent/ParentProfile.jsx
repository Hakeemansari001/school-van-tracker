import React, { useState } from 'react';
import { User, Phone, Mail, MapPin, Lock, CheckCircle2, Bell } from 'lucide-react';
import { DEMO_USERS } from '../../services/mockData';

export const ParentProfile = () => {
  const parent = DEMO_USERS.parent;
  const [phone, setPhone] = useState(parent.phone);
  const [address, setAddress] = useState(parent.address);
  const [notifySms, setNotifySms] = useState(true);
  const [notifyApp, setNotifyApp] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Guardian Profile & Notification Preferences</h2>
        <p className="text-xs text-slate-500">Manage contact details, home stop address, and arrival alert triggers</p>
      </div>

      {saved && (
        <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-2xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Parent preferences updated successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
          <img
            src={parent.profileImage}
            alt={parent.name}
            className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-xs"
          />
          <div>
            <h3 className="font-bold text-slate-900 text-base">{parent.name}</h3>
            <p className="text-xs text-slate-500">{parent.email}</p>
            <p className="text-xs text-blue-700 font-semibold mt-0.5">Linked Children: Leo & Maya Connor</p>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Guardian Contact Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Residential Pickup Stop Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            <h4 className="font-bold text-slate-800">Notification Alerts</h4>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyApp}
                  onChange={(e) => setNotifyApp(e.target.checked)}
                  className="rounded text-blue-600"
                />
                <span>Instant In-App popups for boarding & arrival</span>
              </label>
              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifySms}
                  onChange={(e) => setNotifySms(e.target.checked)}
                  className="rounded text-blue-600"
                />
                <span>SMS Alert when school van is within 500m of home</span>
              </label>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-3">
            <h4 className="font-bold text-slate-800">Account Password</h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 mb-1">New Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Confirm Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
          >
            Save Parent Preferences
          </button>
        </div>
      </form>
    </div>
  );
};

export default ParentProfile;
