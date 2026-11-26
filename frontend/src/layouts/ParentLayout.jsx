import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';

export const ParentLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const getPageTitle = (pathname) => {
    if (pathname.includes('/tracking')) return 'Live Van Map & GPS Telemetry';
    if (pathname.includes('/children')) return 'My Children Profiles';
    if (pathname.includes('/history')) return 'Trip & Boarding History';
    if (pathname.includes('/notifications')) return 'Trip Alerts & Notifications';
    if (pathname.includes('/profile')) return 'Parent Profile & Preferences';
    return 'Parent Family Portal';
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar role="parent" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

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

export default ParentLayout;
