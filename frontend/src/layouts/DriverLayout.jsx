import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';

export const DriverLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const getPageTitle = (pathname) => {
    if (pathname.includes('/trip')) return 'Active Trip & GPS Stream';
    if (pathname.includes('/students')) return 'My Assigned Students';
    if (pathname.includes('/attendance')) return 'Student Pickup Attendance';
    if (pathname.includes('/route')) return 'Today\'s Route & Stops';
    if (pathname.includes('/van')) return 'Assigned Vehicle Status';
    if (pathname.includes('/sos')) return 'Emergency SOS Dispatch';
    if (pathname.includes('/profile')) return 'Driver Profile';
    return 'Driver Control Cockpit';
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar role="driver" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <Header 
          onOpenSidebar={() => setSidebarOpen(true)} 
          pageTitle={getPageTitle(location.pathname)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DriverLayout;
