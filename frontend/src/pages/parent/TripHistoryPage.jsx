import React from 'react';
import { History, Calendar, Clock, CheckCircle2, MapPin } from 'lucide-react';
import Badge from '../../components/common/Badge';

export const TripHistoryPage = () => {
  const history = [
    { id: 'th_1', date: '2026-11-24', trip: 'Morning Pickup Run', child: 'Leo Connor', pickupTime: '07:16 AM', dropoffTime: '07:54 AM', status: 'Completed', van: 'SV-2024-ALPHA' },
    { id: 'th_2', date: '2026-11-23', trip: 'Afternoon Dropoff Run', child: 'Leo Connor', pickupTime: '02:30 PM', dropoffTime: '03:05 PM', status: 'Completed', van: 'SV-2024-ALPHA' },
    { id: 'th_3', date: '2026-11-23', trip: 'Morning Pickup Run', child: 'Leo Connor', pickupTime: '07:14 AM', dropoffTime: '07:52 AM', status: 'Completed', van: 'SV-2024-ALPHA' },
    { id: 'th_4', date: '2026-11-22', trip: 'Afternoon Dropoff Run', child: 'Maya Connor', pickupTime: '02:30 PM', dropoffTime: '03:06 PM', status: 'Completed', van: 'SV-2024-ALPHA' },
    { id: 'th_5', date: '2026-11-22', trip: 'Morning Pickup Run', child: 'Maya Connor', pickupTime: '07:15 AM', dropoffTime: '07:50 AM', status: 'Completed', van: 'SV-2024-ALPHA' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Trip & Boarding History</h2>
        <p className="text-xs text-slate-500">Historical records of your children's school van rides, timestamps, and route completions</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4">Child Name</th>
              <th className="py-3.5 px-4">Trip Description</th>
              <th className="py-3.5 px-4">Pickup Time</th>
              <th className="py-3.5 px-4">Dropoff Time</th>
              <th className="py-3.5 px-4">Assigned Van</th>
              <th className="py-3.5 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {history.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                <td className="py-3.5 px-4 font-mono font-medium text-slate-700">{item.date}</td>
                <td className="py-3.5 px-4 font-bold text-slate-800">{item.child}</td>
                <td className="py-3.5 px-4 text-slate-600">{item.trip}</td>
                <td className="py-3.5 px-4 font-mono text-emerald-700 font-semibold">{item.pickupTime}</td>
                <td className="py-3.5 px-4 font-mono text-slate-700 font-medium">{item.dropoffTime}</td>
                <td className="py-3.5 px-4 text-blue-700 font-semibold">{item.van}</td>
                <td className="py-3.5 px-4">
                  <Badge variant="success">{item.status}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TripHistoryPage;
