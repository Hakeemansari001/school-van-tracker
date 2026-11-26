import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const mockTripData = [
  { time: '06:30', activeVans: 0 },
  { time: '07:00', activeVans: 3 },
  { time: '07:30', activeVans: 8 },
  { time: '08:00', activeVans: 10 },
  { time: '08:30', activeVans: 4 },
  { time: '09:00', activeVans: 1 },
];

export const TripPerformanceChart = ({ data = mockTripData, title = "Active Fleet Concurrency" }) => {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-bold text-slate-800">{title}</h4>
        <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">Morning Shift</span>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="vanGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#026ac8" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#026ac8" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="time" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                fontSize: '12px',
              }}
            />
            <Area
              type="monotone"
              dataKey="activeVans"
              name="Active Vans"
              stroke="#026ac8"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#vanGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TripPerformanceChart;
