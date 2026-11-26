import React, { useState } from 'react';
import { User, Phone, Mail, Award, Lock, CheckCircle2 } from 'lucide-react';
import { DEMO_USERS } from '../../services/mockData';

export const DriverProfilePage = () => {
  const driver = DEMO_USERS.driver;
  const [phone, setPhone] = useState(driver.phone);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Driver Profile</h2>
        <p className="text-xs text-slate-500">View license details and update allowed contact info or password</p>
      </div>

      {saved && (
        <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-2xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Profile changes updated successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
          <img
            src={driver.profileImage}
            alt={driver.name}
            className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-xs"
          />
          <div>
            <h3 className="font-bold text-slate-900 text-base">{driver.name}</h3>
            <p className="text-xs text-slate-500 font-mono">Commercial License: {driver.licenseNumber}</p>
            <div className="flex items-center gap-2 mt-1 text-xs text-amber-600 font-bold">
              <Award className="w-3.5 h-3.5" />
              <span>{driver.rating} ★ Rating • {driver.experience} driving experience</span>
            </div>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Email (Institutional Account)</label>
            <input
              type="email"
              disabled
              value={driver.email}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Mobile Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-3">
            <h4 className="font-bold text-slate-800">Change Password</h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-600 mb-1">New Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-600 mb-1">Confirm Password</label>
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
            Save Profile Changes
          </button>
        </div>
      </form>
    </div>
  );
};

export default DriverProfilePage;
