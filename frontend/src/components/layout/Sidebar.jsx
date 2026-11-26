import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Bus, LayoutDashboard, Users, UserCheck, ShieldAlert, 
  MapPin, Route as RouteIcon, FileText, Bell, Settings, 
  Car, UserPlus, LogOut, X, Compass, History, User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = ({ role = 'admin', isOpen = true, onClose }) => {
  const { logout, user } = useAuth();

  const adminNavItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Students', path: '/admin/students', icon: Users },
    { name: 'Drivers', path: '/admin/drivers', icon: UserCheck },
    { name: 'Parents', path: '/admin/parents', icon: UserPlus },
    { name: 'Vans', path: '/admin/vans', icon: Car },
    { name: 'Routes', path: '/admin/routes', icon: RouteIcon },
    { name: 'Live Tracking', path: '/admin/live-tracking', icon: Compass },
    { name: 'Attendance', path: '/admin/attendance', icon: UserCheck },
    { name: 'Reports', path: '/admin/reports', icon: FileText },
    { name: 'Notifications', path: '/admin/notifications', icon: Bell },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  const driverNavItems = [
    { name: 'Dashboard', path: '/driver', icon: LayoutDashboard },
    { name: 'Active Trip', path: '/driver/trip', icon: Compass },
    { name: 'My Students', path: '/driver/students', icon: Users },
    { name: 'Attendance', path: '/driver/attendance', icon: UserCheck },
    { name: 'My Route', path: '/driver/route', icon: RouteIcon },
    { name: 'My Van', path: '/driver/van', icon: Car },
    { name: 'Emergency SOS', path: '/driver/sos', icon: ShieldAlert },
    { name: 'Profile', path: '/driver/profile', icon: User },
  ];

  const parentNavItems = [
    { name: 'Dashboard', path: '/parent', icon: LayoutDashboard },
    { name: 'Live Van Map', path: '/parent/tracking', icon: Compass },
    { name: 'My Children', path: '/parent/children', icon: Users },
    { name: 'Trip History', path: '/parent/history', icon: History },
    { name: 'Notifications', path: '/parent/notifications', icon: Bell },
    { name: 'Profile & Settings', path: '/parent/profile', icon: User },
  ];

  const items = role === 'driver' ? driverNavItems : role === 'parent' ? parentNavItems : adminNavItems;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          onClick={onClose} 
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside className={`
        fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 transition-transform duration-200 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-18 px-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Bus className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-white">
                VanTrack<span className="text-blue-400">.</span>
              </span>
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
                {role.toUpperCase()} CONSOLE
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg lg:hidden">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === '/admin' || item.path === '/driver' || item.path === '/parent'}
                onClick={onClose}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150
                  ${isActive 
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30 font-bold' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'}
                `}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User profile & Logout */}
        <div className="p-3 border-t border-slate-800">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-800/40 border border-slate-800">
            <img
              src={user?.profileImage || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"}
              alt={user?.name || "User"}
              className="w-9 h-9 rounded-xl object-cover border border-slate-700"
            />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">{user?.name || "Demo User"}</p>
              <p className="text-[10px] text-slate-400 capitalize truncate">{user?.role || role}</p>
            </div>
            <button
              onClick={logout}
              title="Sign Out"
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
