import React, { useState } from 'react';
import { Bell, Send, ShieldAlert, CheckCircle2, MessageSquare, Info } from 'lucide-react';
import { DEMO_NOTIFICATIONS } from '../../services/mockData';

export const NotificationsPage = () => {
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [recipient, setRecipient] = useState('all');
  const [type, setType] = useState('info');
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleSendBroadcast = (e) => {
    e.preventDefault();
    const newNotif = {
      id: `notif_${Date.now()}`,
      recipientRole: recipient,
      title,
      message,
      timestamp: 'Just now',
      type,
      isRead: false
    };
    setNotifications([newNotif, ...notifications]);
    setTitle('');
    setMessage('');
    setSentSuccess(true);
    setTimeout(() => setSentSuccess(false), 4000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Broadcasts & Incident Alerts</h2>
        <p className="text-xs text-slate-500">Dispatch real-time announcements to parent dashboards and van drivers</p>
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
              className="w-full py-2.5 px-4 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-xs"
            >
              Dispatch Broadcast
            </button>
          </form>
        </div>

        {/* Right: Broadcast Feed */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm">Recent Dispatch Log</h3>
            <span className="text-xs text-slate-400">{notifications.length} messages</span>
          </div>

          <div className="space-y-3">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                  notif.type === 'danger'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : notif.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold">{notif.title}</span>
                  <span className="text-[10px] text-slate-500">{notif.timestamp}</span>
                </div>
                <p className="text-slate-600 leading-relaxed text-[11px]">{notif.message}</p>
                <div className="text-[10px] font-semibold text-slate-400 uppercase pt-1">
                  Recipient: {notif.recipientRole}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;
