import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

// Layouts
import AdminLayout from '../layouts/AdminLayout';
import DriverLayout from '../layouts/DriverLayout';
import ParentLayout from '../layouts/ParentLayout';

// Public Pages
import LandingPage from '../pages/LandingPage';
import AboutPage from '../pages/AboutPage';
import FeaturesPage from '../pages/FeaturesPage';
import ContactPage from '../pages/ContactPage';
import NotFoundPage from '../pages/NotFoundPage';
import Login from '../pages/auth/Login';

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import StudentManagement from '../pages/admin/StudentManagement';
import DriverManagement from '../pages/admin/DriverManagement';
import ParentManagement from '../pages/admin/ParentManagement';
import VanManagement from '../pages/admin/VanManagement';
import RouteManagement from '../pages/admin/RouteManagement';
import LiveTracking from '../pages/admin/LiveTracking';
import AttendanceManagement from '../pages/admin/AttendanceManagement';
import ReportsPage from '../pages/admin/ReportsPage';
import NotificationsPage from '../pages/admin/NotificationsPage';
import SettingsPage from '../pages/admin/SettingsPage';

// Driver Pages
import DriverDashboard from '../pages/driver/DriverDashboard';
import ActiveTripPage from '../pages/driver/ActiveTripPage';
import MyStudentsPage from '../pages/driver/MyStudentsPage';
import DriverAttendancePage from '../pages/driver/DriverAttendancePage';
import MyRoutePage from '../pages/driver/MyRoutePage';
import MyVanPage from '../pages/driver/MyVanPage';
import EmergencySosPage from '../pages/driver/EmergencySosPage';
import DriverProfilePage from '../pages/driver/DriverProfilePage';

// Parent Pages
import ParentDashboard from '../pages/parent/ParentDashboard';
import ParentLiveTracking from '../pages/parent/ParentLiveTracking';
import MyChildrenPage from '../pages/parent/MyChildrenPage';
import TripHistoryPage from '../pages/parent/TripHistoryPage';
import ParentNotifications from '../pages/parent/ParentNotifications';
import ParentProfile from '../pages/parent/ParentProfile';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/features" element={<FeaturesPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/login" element={<Login />} />

      {/* Admin Panel */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="students" element={<StudentManagement />} />
        <Route path="drivers" element={<DriverManagement />} />
        <Route path="parents" element={<ParentManagement />} />
        <Route path="vans" element={<VanManagement />} />
        <Route path="routes" element={<RouteManagement />} />
        <Route path="live-tracking" element={<LiveTracking />} />
        <Route path="attendance" element={<AttendanceManagement />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Driver Panel */}
      <Route
        path="/driver"
        element={
          <ProtectedRoute allowedRoles={['driver']}>
            <DriverLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DriverDashboard />} />
        <Route path="trip" element={<ActiveTripPage />} />
        <Route path="students" element={<MyStudentsPage />} />
        <Route path="attendance" element={<DriverAttendancePage />} />
        <Route path="route" element={<MyRoutePage />} />
        <Route path="van" element={<MyVanPage />} />
        <Route path="sos" element={<EmergencySosPage />} />
        <Route path="profile" element={<DriverProfilePage />} />
      </Route>

      {/* Parent Panel */}
      <Route
        path="/parent"
        element={
          <ProtectedRoute allowedRoles={['parent']}>
            <ParentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ParentDashboard />} />
        <Route path="tracking" element={<ParentLiveTracking />} />
        <Route path="children" element={<MyChildrenPage />} />
        <Route path="history" element={<TripHistoryPage />} />
        <Route path="notifications" element={<ParentNotifications />} />
        <Route path="profile" element={<ParentProfile />} />
      </Route>

      {/* Fallback 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;
