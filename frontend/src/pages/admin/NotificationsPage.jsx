import React, { useState, useEffect, useCallback } from 'react';
import {
  Send, CheckCircle2, RefreshCw, Cloud, HardDrive, Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { DEMO_NOTIFICATIONS } from '../../services/mockData';

const LOCAL_NOTIFICATIONS_KEY = 'school_van_notifications_v1';

const formatTimestamp = (n) => {
  if (n.timestamp) return n.timestamp;
  if (n.createdAt) {
    const dt = new Date(n.createdAt);
    if (!Number.isNaN(dt.getTime())) {
      return dt.toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  }
  return 'Just now';
};

const normalizeNotification = (n) => ({
  ...n,
  id: n._id || n.id,
  recipientRole: n.recipientRole || 'all',
  title: n.title || '',
  message: n.message || '',
  type: n.type || 'info',
  isRead: Boolean(n.isRead),
  timestamp: formatTimestamp(n),
});

const getStoredLocalNotifications = () => {
  try {
    const raw = localStorage.getItem(LOCAL_NOTIFICATIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(normalizeNotification);
    }
  } catch (err) {
    console.warn('Could not read local notifications cache:', err);
  }
  return DEMO_NOTIFICATIONS.map(normalizeNotification);
};

const saveStoredLocalNotifications = (list) => {
  try {
    localStorage.setItem(LOCAL_NOTIFICATIONS_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn('Could not write local notifications cache:', err);
  }
};

export const NotificationsPage = () => {
  const { token, authReady } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [isCloudSynced, setIsCloudSynced] = useState(false);
  const [filterRole, setFilterRole] = useState('all_filter');

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [recipient, setRecipient] = useState('all');
  const [type, setType] = useState('info');
  const [sentSuccess, setSentSuccess] = useState(false);

  const loadNotifications = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.get('/notifications');
      if (Array.isArray(res.data?.data)) {
        setNotifications(res.data.data.map(normalizeNotification));
        setIsCloudSynced(true);
      } else {
        setNotifications(getStoredLocalNotifications());
        setIsCloudSynced(false);
      }
    } catch {
      setNotifications(getStoredLocalNotifications());
      setIsCloudSynced(false);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    loadNotifications();
  }, [authReady, token, loadNotifications]);

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    setSending(true);
    const payload = {
      recipientRole: recipient,
      title: title.trim(),
      message: message.trim(),
      type,
    };

    try {
      const res = await api.post('/notifications', payload);
      const created = normalizeNotification(res.data.data);
      setNotifications((prev) => [created, ...prev]);
      setIsCloudSynced(true);
      setTitle('');
      setMessage('');
      setSentSuccess(true);
      toast.success('Broadcast saved and dispatched!');
      setTimeout(() => setSentSuccess(false), 4000);
    } catch (err) {
      const apiMsg = err.response?.data?.message;
      const isNetworkOrAuth = !err.response || err.response.status === 401 || err.response.status === 403;

      if (apiMsg && !isNetworkOrAuth) {
        toast.error(apiMsg);
        setSending(false);
        return;
      }

      const localNotif = normalizeNotification({
        ...payload,
        id: `notif_${Date.now()}`,
        timestamp: 'Just now',
        isRead: false,
      });
      const updated = [localNotif, ...notifications];
      setNotifications(updated);
      saveStoredLocalNotifications(updated);
      setIsCloudSynced(false);
      setTitle('');
      setMessage('');
      setSentSuccess(true);
      toast.success('Broadcast saved locally (offline mode).');
      setTimeout(() => setSentSuccess(false), 4000);
    } finally {
      setSending(false);
    }
  };

  const handleDeleteNotification = async (notif) => {
    const targetId = notif._id || notif.id;
    try {
      await api.delete(`/notifications/${targetId}`);
      setNotifications((prev) => prev.filter((n) => (n._id || n.id) !== targetId));
      toast.success('Notification removed.');
    } catch {
      const updated = notifications.filter((n) => (n._id || n.id) !== targetId);
      setNotifications(updated);
      saveStoredLocalNotifications(updated);
      toast.success('Notification removed locally.');
    }
  };

  const visibleNotifications =
    filterRole === 'all_filter'
      ? notifications
      : notifications.filter((n) => n.recipientRole === filterRole);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-xl font-bold text-slate-900">Broadcasts & Incident Alerts</h2>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                isCloudSynced
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {isCloudSynced ? <Cloud className="w-3 h-3" /> : <HardDrive className="w-3 h-3" />}
              {isCloudSynced ? 'MongoDB Cloud Synced' : 'Local Storage Mode'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Dispatch real-time announcements to parent dashboards and van drivers
          </p>
        </div>

        <button
          onClick={() => loadNotifications()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl font-semibold text-xs text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Compose Form */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Send className="w-4 h-4 text-blue-600" />
            <h3 className="font-bold text-slate-900 text-sm">Send Dispatch Broadcast</h3>
          </div>

          {sentSuccess && (
            <div className="p-3 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Broadcast dispatched successfully!</span>
            </div>
          )}

          <form onSubmit={handleSendBroadcast} className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Target Audience</label>
              <select
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600 bg-white"
              >
                <option value="all">All Users (Parents + Drivers)</option>
                <option value="parent">Parents Only</option>
                <option value="driver">Van Drivers Only</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Alert Category</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600 bg-white"
              >
                <option value="info">General Transit Announcement</option>
                <option value="success">Route Completed Confirmation</option>
                <option value="warning">Schedule / Minor Delay Notice</option>
                <option value="danger">Emergency / Delay Advisory</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Alert Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Weather Delay Advisory"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Broadcast Message</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Details of the announcement..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 transition-colors shadow-xs"
            >
              {sending ? 'Dispatching...' : 'Dispatch Broadcast'}
            </button>
          </form>
        </div>

        {/* Right: Broadcast Feed */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm">
              Recent Dispatch Log ({visibleNotifications.length})
            </h3>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 focus:outline-none focus:border-blue-600"
            >
              <option value="all_filter">All Recipients</option>
              <option value="all">All Users</option>
              <option value="parent">Parents Only</option>
              <option value="driver">Drivers Only</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {loading ? (
            <div className="py-10 text-center text-xs text-slate-500">Loading dispatch log...</div>
          ) : visibleNotifications.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">No broadcasts found.</div>
          ) : (
            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {visibleNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                    notif.type === 'danger'
                      ? 'bg-rose-50 border-rose-200 text-rose-900'
                      : notif.type === 'warning'
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : notif.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold">{notif.title}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] text-slate-500">{notif.timestamp}</span>
                      <button
                        onClick={() => handleDeleteNotification(notif)}
                        className="text-slate-400 hover:text-rose-600 transition-colors"
                        title="Delete broadcast"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-slate-600 leading-relaxed text-[11px]">{notif.message}</p>
                  <div className="text-[10px] font-semibold text-slate-400 uppercase pt-1">
                    Recipient: {notif.recipientRole}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;
