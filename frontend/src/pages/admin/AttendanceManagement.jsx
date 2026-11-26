import React, { useState } from 'react';
import { UserCheck, Search, Filter, Calendar, Download, CheckCircle2, XCircle, Clock } from 'lucide-react';
import Badge from '../../components/common/Badge';
import { DEMO_STUDENTS } from '../../services/mockData';

export const AttendanceManagement = () => {
  const [selectedDate, setSelectedDate] = useState('2026-11-24');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const attendanceRecords = [
    { id: 'att_1', student: DEMO_STUDENTS[0], status: 'Waiting', pickupTime: '--', dropoffTime: '--', van: 'GS-2024-GHOTKI' },
    { id: 'att_2', student: DEMO_STUDENTS[1], status: 'Waiting', pickupTime: '--', dropoffTime: '--', van: 'GS-2024-GHOTKI' },
    { id: 'att_3', student: DEMO_STUDENTS[2], status: 'Picked Up', pickupTime: '07:23 AM', dropoffTime: '--', van: 'GS-2024-GHOTKI' },
    { id: 'att_4', student: DEMO_STUDENTS[3], status: 'Picked Up', pickupTime: '07:24 AM', dropoffTime: '--', van: 'GS-2024-GHOTKI' },
    { id: 'att_5', student: DEMO_STUDENTS[4], status: 'Waiting', pickupTime: '--', dropoffTime: '--', van: 'GS-2024-GHOTKI' },
    { id: 'att_6', student: DEMO_STUDENTS[5], status: 'Waiting', pickupTime: '--', dropoffTime: '--', van: 'GS-2024-GHOTKI' },
    { id: 'att_7', student: DEMO_STUDENTS[6], status: 'Waiting', pickupTime: '--', dropoffTime: '--', van: 'GS-2024-GHOTKI' },
    { id: 'att_8', student: DEMO_STUDENTS[7], status: 'Waiting', pickupTime: '--', dropoffTime: '--', van: 'GS-2024-GHOTKI' },
    { id: 'att_9', student: DEMO_STUDENTS[8], status: 'Waiting', pickupTime: '--', dropoffTime: '--', van: 'GS-2024-GHOTKI' },
  ];

  const filtered = attendanceRecords.filter(r => {
    const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;
    const matchSearch = r.student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        r.student.studentId.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  const handleExportCSV = () => {
    const headers = "Student Name,Student ID,Class,Status,Pickup Time,Dropoff Time,Van\n";
    const rows = filtered.map(r => 
      `"${r.student.name}","${r.student.studentId}","${r.student.class}","${r.status}","${r.pickupTime}","${r.dropoffTime}","${r.van}"`
    ).join("\n");
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${selectedDate}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Daily Attendance Registry</h2>
          <p className="text-xs text-slate-500">Boarding verification timestamps recorded by drivers during live routes</p>
        </div>

        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-xs transition-colors"
        >
          <Download className="w-4 h-4 text-blue-600" />
          <span>Export Attendance CSV</span>
        </button>
      </div>

      {/* Filter Row */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 font-medium"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            {['ALL', 'Picked Up', 'Waiting', 'Absent'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg font-bold transition-all ${
                  statusFilter === st
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search student..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      {/* Attendance Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
              <th className="py-3.5 px-4">Student</th>
              <th className="py-3.5 px-4">Class</th>
              <th className="py-3.5 px-4">Van</th>
              <th className="py-3.5 px-4">Boarding Status</th>
              <th className="py-3.5 px-4">Pickup Timestamp</th>
              <th className="py-3.5 px-4">Dropoff Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((rec) => (
              <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3.5 px-4">
                  <div className="font-bold text-slate-800">{rec.student.name}</div>
                  <div className="text-[11px] font-mono text-slate-400">{rec.student.studentId}</div>
                </td>
                <td className="py-3.5 px-4 text-slate-600">{rec.student.class} - {rec.student.section}</td>
                <td className="py-3.5 px-4">
                  <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {rec.van}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <Badge variant={rec.status === 'Picked Up' ? 'success' : rec.status === 'Absent' ? 'danger' : 'warning'}>
                    {rec.status}
                  </Badge>
                </td>
                <td className="py-3.5 px-4 font-mono font-medium text-slate-700">{rec.pickupTime}</td>
                <td className="py-3.5 px-4 font-mono font-medium text-slate-700">{rec.dropoffTime}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AttendanceManagement;
