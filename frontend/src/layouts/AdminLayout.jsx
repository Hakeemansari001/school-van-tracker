import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';

export const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const getPageTitle = (pathname) => {
    if (pathname.includes('/students')) return 'Student Management';
    if (pathname.includes('/drivers')) return 'Driver Management';
    if (pathname.includes('/parents')) return 'Parent Accounts';
    if (pathname.includes('/vans')) return 'School Van Fleet';
    if (pathname.includes('/routes')) return 'Route Planning & Stops';
    if (pathname.includes('/live-tracking')) return 'Live Fleet GPS Radar';
    if (pathname.includes('/attendance')) return 'Daily Student Attendance';
    if (pathname.includes('/reports')) return 'Reports & Analytics';
    if (pathname.includes('/notifications')) return 'System Broadcasts & Alerts';
    if (pathname.includes('/settings')) return 'System Settings';
    return 'Admin Executive Dashboard';
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar for Admin */}
      <Sidebar role="admin" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <Header 
          onOpenSidebar={() => setSidebarOpen(true)} 
          pageTitle={getPageTitle(location.pathname)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
