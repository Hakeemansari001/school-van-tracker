import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';

const mockAttendanceData = [
  { day: 'Mon', pickedUp: 45, droppedOff: 45, absent: 2 },
  { day: 'Tue', pickedUp: 47, droppedOff: 46, absent: 1 },
  { day: 'Wed', pickedUp: 44, droppedOff: 44, absent: 4 },
  { day: 'Thu', pickedUp: 46, droppedOff: 46, absent: 2 },
  { day: 'Fri', pickedUp: 48, droppedOff: 47, absent: 0 },
];

export const AttendanceChart = ({ data = mockAttendanceData, title = "Weekly Student Boarding Analytics" }) => {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-bold text-slate-800">{title}</h4>
        <span className="text-xs text-slate-400 font-medium">Last 5 Days</span>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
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
            <Legend
              wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
              iconType="circle"
            />
            <Bar dataKey="pickedUp" name="Picked Up" fill="#026ac8" radius={[4, 4, 0, 0]} />
            <Bar dataKey="droppedOff" name="Dropped Off" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="absent" name="Absent" fill="#f43f5e" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AttendanceChart;
