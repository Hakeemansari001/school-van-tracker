import React, { useState } from 'react';
import { Menu, Bell, ShieldAlert, ArrowLeftRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { DEMO_USERS } from '../../services/mockData';

export const Header = ({ onOpenSidebar, pageTitle = "Dashboard", emergencyAlert = false }) => {
  const { user, login } = useAuth();
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-3.5 flex items-center justify-between">
      {/* Left items */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">{pageTitle}</h1>
          <p className="text-xs text-slate-500 hidden sm:block">
            School Van Tracker FYP System • Jeejal Aman School Ghotki
          </p>
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Role Quick Switcher (Helpful for examiners & demo evaluators) */}
        <div className="relative">
          <button
            onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors border border-slate-200"
            title="Switch demo panel role quickly"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Role:</span>
            <span className="capitalize font-bold text-blue-700">{user?.role || 'admin'}</span>
          </button>

          {showRoleSwitcher && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95">
              <div className="px-3 py-1.5 border-b border-slate-100 text-[10px] uppercase font-bold text-slate-400">
                Switch Active View
              </div>
              <button
                onClick={() => { login('admin'); setShowRoleSwitcher(false); }}
                className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 flex items-center justify-between"
              >
                <span>Admin Panel</span>
                {user?.role === 'admin' && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />}
              </button>
              <button
                onClick={() => { login('driver'); setShowRoleSwitcher(false); }}
                className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 flex items-center justify-between"
              >
                <span>Driver Panel</span>
                {user?.role === 'driver' && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />}
              </button>
              <button
                onClick={() => { login('parent'); setShowRoleSwitcher(false); }}
                className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 flex items-center justify-between"
              >
                <span>Parent Panel</span>
                {user?.role === 'parent' && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />}
              </button>
            </div>
          )}
        </div>

        {/* Emergency SOS status icon if active */}
        {emergencyAlert && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold animate-pulse">
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            <span className="hidden sm:inline">SOS ACTIVE</span>
          </div>
        )}

        {/* User Avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <img
            src={user?.profileImage || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"}
            alt="Avatar"
            className="w-8 h-8 rounded-xl object-cover border border-slate-200 shadow-xs"
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
