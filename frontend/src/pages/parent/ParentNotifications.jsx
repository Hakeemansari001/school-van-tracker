import React from 'react';
import { Bell, CheckCircle2, Clock, ShieldAlert, Bus } from 'lucide-react';
import { DEMO_NOTIFICATIONS } from '../../services/mockData';

export const ParentNotifications = () => {
  const parentNotifications = [
    {
      id: 'p_notif_1',
      title: 'Child Boarded Van',
      message: 'Leo Connor was successfully marked Picked Up at 742 Evergreen Terrace.',
      timestamp: '12 minutes ago',
      type: 'success',
      icon: CheckCircle2
    },
    {
      id: 'p_notif_2',
      title: 'Van Approaching Stop',
      message: 'School Van SV-2024-ALPHA is within 400 meters of your pickup address.',
      timestamp: '18 minutes ago',
      type: 'info',
      icon: Bus
    },
    {
      id: 'p_notif_3',
      title: 'Van Started Morning Trip',
      message: 'Driver Robert Jenkins has commenced the Route 1 morning shift.',
      timestamp: '25 minutes ago',
      type: 'info',
      icon: Clock
    }
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Transit Alerts & Status Notifications</h2>
        <p className="text-xs text-slate-500">Live notifications regarding your children's pickup, transit, and safe arrival</p>
      </div>

      <div className="space-y-3">
        {parentNotifications.map((notif) => {
          const Icon = notif.icon;
          return (
            <div
              key={notif.id}
              className={`p-4 rounded-2xl border flex items-start gap-3.5 text-xs ${
                notif.type === 'success'
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                  : notif.type === 'danger'
                  ? 'bg-rose-50 border-rose-200 text-rose-950'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <div className={`p-2 rounded-xl mt-0.5 ${notif.type === 'success' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-50 text-blue-600'}`}>
                <Icon className="w-4 h-4" />
              </div>

              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm">{notif.title}</h4>
                  <span className="text-[11px] text-slate-400 font-medium">{notif.timestamp}</span>
                </div>
                <p className="text-slate-600 leading-relaxed">{notif.message}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ParentNotifications;
