import React, { useState } from 'react';
import { UserCheck, CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-react';
import Badge from '../../components/common/Badge';
import { DEMO_STUDENTS } from '../../services/mockData';

export const DriverAttendancePage = () => {
  const [students, setStudents] = useState(
    DEMO_STUDENTS.map(s => ({
      ...s,
      boardedTime: s.status === 'Picked Up' ? '07:23 AM' : null,
      droppedTime: null
    }))
  );

  const [notificationMsg, setNotificationMsg] = useState('');

  const markStatus = (studentId, newStatus) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        return {
          ...s,
          status: newStatus,
          boardedTime: newStatus === 'Picked Up' ? timeStr : s.boardedTime,
          droppedTime: newStatus === 'Dropped Off' ? timeStr : s.droppedTime,
        };
      }
      return s;
    }));

    const std = students.find(s => s.id === studentId);
    setNotificationMsg(`Marked ${std?.name} as "${newStatus}" at ${timeStr}`);
    setTimeout(() => setNotificationMsg(''), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Student Pickup & Dropoff Attendance</h2>
        <p className="text-xs text-slate-500">Record boarding events in real-time. Timestamps are instantly synchronized to parents.</p>
      </div>

      {notificationMsg && (
        <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-2xl text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{notificationMsg}</span>
        </div>
      )}

      <div className="space-y-3">
        {students.map((student, idx) => (
          <div key={student.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={student.photo}
                  alt={student.name}
                  className="w-11 h-11 rounded-2xl object-cover border border-slate-200"
                />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    {student.name} <span className="text-xs text-slate-400 font-normal">({student.class}-{student.section})</span>
                  </h4>
                  <p className="text-[11px] text-slate-500">Stop: {student.pickupAddress}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant={student.status === 'Picked Up' ? 'success' : student.status === 'Dropped Off' ? 'primary' : student.status === 'Absent' ? 'danger' : 'warning'}>
                  {student.status}
                </Badge>
                {student.boardedTime && (
                  <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    Picked: {student.boardedTime}
                  </span>
                )}
              </div>
            </div>

            {/* Quick action buttons for Driver on Mobile */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs font-bold">
              <button
                onClick={() => markStatus(student.id, 'Picked Up')}
                className={`py-2 px-3 rounded-xl border transition-all ${
                  student.status === 'Picked Up'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                Mark Picked Up
              </button>

              <button
                onClick={() => markStatus(student.id, 'Dropped Off')}
                className={`py-2 px-3 rounded-xl border transition-all ${
                  student.status === 'Dropped Off'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                }`}
              >
                Mark Dropped Off
              </button>

              <button
                onClick={() => markStatus(student.id, 'Absent')}
                className={`py-2 px-3 rounded-xl border transition-all ${
                  student.status === 'Absent'
                    ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                    : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                }`}
              >
                Mark Absent
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DriverAttendancePage;
