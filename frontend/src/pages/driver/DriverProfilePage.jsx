import React, { useState, useEffect, useCallback } from 'react';
import {
  Award,
  Lock,
  CheckCircle2,
  Cloud,
  HardDrive,
  RefreshCw,
  Car,
  Route as RouteIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { DEMO_USERS } from '../../services/mockData';
import {
  DEFAULT_DRIVER_PHOTO,
  fetchDriverWorkspaceData,
  getId,
} from '../../utils/driverHelpers';

export const DriverProfilePage = () => {
  const { user, token, authReady, updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [isCloudSynced, setIsCloudSynced] = useState(false);

  const [driver, setDriver] = useState(user || DEMO_USERS.driver);
  const [van, setVan] = useState(null);
  const [route, setRoute] = useState(null);

  const [phone, setPhone] = useState(user?.phone || '');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const data = await fetchDriverWorkspaceData(user);
        setIsCloudSynced(data.cloudSynced);
        if (data.driverProfile) {
          setDriver(data.driverProfile);
          setPhone(data.driverProfile.phone || '');
          setProfileImage(data.driverProfile.profileImage || '');
        }
        setVan(data.van);
        setRoute(data.route);
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  useEffect(() => {
    if (!authReady) return;
    loadData();
  }, [authReady, token, loadData]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!phone.trim()) {
      toast.error('Mobile phone number cannot be empty.');
      return;
    }

    const driverId = getId(driver);
    setSavingProfile(true);
    try {
      if (isCloudSynced && driverId && !String(driverId).startsWith('usr_')) {
        const res = await api.put(`/drivers/${driverId}`, {
          phone: phone.trim(),
          ...(profileImage.trim() ? { profileImage: profileImage.trim() } : {}),
        });
        const updated = res.data?.data || {
          ...driver,
          phone: phone.trim(),
          profileImage: profileImage.trim() || driver.profileImage,
        };
        setDriver(updated);
        updateUser({
          phone: updated.phone,
          profileImage: updated.profileImage,
        });
        toast.success('Profile updated in MongoDB.');
      } else {
        const updated = {
          ...driver,
          phone: phone.trim(),
          profileImage: profileImage.trim() || driver.profileImage,
        };
        setDriver(updated);
        updateUser({
          phone: updated.phone,
          profileImage: updated.profileImage,
        });
        toast.success('Profile updated (Local Mode).');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast.error('Please enter your current and new password.');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      if (!isCloudSynced) {
        toast.info('Password change requires an active backend connection.');
        return;
      }
      const res = await api.put('/auth/updatepassword', {
        currentPassword,
        newPassword,
      });
      if (res.data?.token) {
        localStorage.setItem('school_van_token', res.data.token);
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password updated successfully!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">Driver Profile & Security</h2>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                isCloudSynced
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {isCloudSynced ? <Cloud className="w-3 h-3" /> : <HardDrive className="w-3 h-3" />}
              {isCloudSynced ? 'MongoDB Synced' : 'Local Mode'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            View license details, assigned vehicle/route, and update contact info or password
          </p>
        </div>

        <button
          onClick={() => loadData({ silent: true })}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Sync</span>
        </button>
      </div>

      {/* Contact & Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-slate-100">
          <img
            src={profileImage || driver?.profileImage || DEFAULT_DRIVER_PHOTO}
            alt={driver?.name}
            onError={(e) => {
              e.currentTarget.src = DEFAULT_DRIVER_PHOTO;
            }}
            className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-xs shrink-0"
          />
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-base">{driver?.name || 'Driver'}</h3>
            <p className="text-xs text-slate-500 font-mono">
              Commercial License: {driver?.licenseNumber || 'N/A'}
            </p>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                <Award className="w-3.5 h-3.5" />
                {driver?.rating || 4.9} ★ Rating
              </span>
              {van?.registrationNumber && (
                <span className="inline-flex items-center gap-1 text-slate-600 font-semibold">
                  <Car className="w-3.5 h-3.5 text-blue-600" />
                  {van.registrationNumber}
                </span>
              )}
              {route?.routeName && (
                <span className="inline-flex items-center gap-1 text-slate-600 font-semibold">
                  <RouteIcon className="w-3.5 h-3.5 text-indigo-600" />
                  {route.routeName}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Email (Institutional Account)
            </label>
            <input
              type="email"
              disabled
              value={driver?.email || ''}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Mobile Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+92 300 0000000"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Profile Image URL</label>
            <input
              type="url"
              value={profileImage}
              onChange={(e) => setProfileImage(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>

      {/* Password Update Form */}
      <form
        onSubmit={handleChangePassword}
        className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4 text-xs"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Lock className="w-4 h-4 text-slate-700" />
          <h4 className="font-bold text-slate-900 text-sm">Change Account Password</h4>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">Current Password</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-slate-700 mb-1">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={savingPassword}
            className="px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-slate-900 hover:bg-slate-800 shadow-xs transition-colors disabled:opacity-60"
          >
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DriverProfilePage;
