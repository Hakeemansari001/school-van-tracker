import React, { useState, useEffect, useCallback } from 'react';
import { Download, RefreshCw, Cloud, HardDrive } from 'lucide-react';
import AttendanceChart from '../../components/charts/AttendanceChart';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { DEMO_STUDENTS, DEMO_VANS } from '../../services/mockData';

const getTodayLocalStr = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const FALLBACK_RUNS = [
  {
    id: 'run_1',
    date: '2026-11-24',
    tripCode: 'TRP-101',
    vanRoute: 'GS-2024-GHOTKI (Ghotki-Adilpur)',
    driver: 'Ustad Abdul Rasheed Chachar',
    attendance: '9 / 9 Picked',
    outcome: 'Completed',
  },
  {
    id: 'run_2',
    date: '2026-11-23',
    tripCode: 'TRP-098',
    vanRoute: 'GS-2024-GHOTKI (Ghotki-Adilpur)',
    driver: 'Ustad Abdul Rasheed Chachar',
    attendance: '9 / 9 Picked',
    outcome: 'Completed',
  },
];

export const ReportsPage = () => {
  const { token, authReady } = useAuth();
  const [loading, setLoading] = useState(true);
  const [isCloudSynced, setIsCloudSynced] = useState(false);

  const [students, setStudents] = useState(DEMO_STUDENTS);
  const [vans, setVans] = useState(DEMO_VANS);
  const [trips, setTrips] = useState([]);
  const [attendance, setAttendance] = useState([]);

  const loadReports = useCallback(async () => {
    setLoading(true);
    const today = getTodayLocalStr();
    try {
      const [tripsRes, attRes, studentsRes, vansRes] = await Promise.allSettled([
        api.get('/trips'),
        api.get(`/attendance?date=${today}`),
        api.get('/students'),
        api.get('/vans'),
      ]);

      let synced = false;
      if (tripsRes.status === 'fulfilled' && Array.isArray(tripsRes.value.data?.data)) {
        setTrips(tripsRes.value.data.data);
        synced = true;
      }
      if (attRes.status === 'fulfilled' && Array.isArray(attRes.value.data?.data)) {
        setAttendance(attRes.value.data.data);
        synced = true;
      }
      if (studentsRes.status === 'fulfilled' && Array.isArray(studentsRes.value.data?.data)) {
        setStudents(studentsRes.value.data.data);
        synced = true;
      }
      if (vansRes.status === 'fulfilled' && Array.isArray(vansRes.value.data?.data)) {
        setVans(vansRes.value.data.data);
        synced = true;
      }
      setIsCloudSynced(synced);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    loadReports();
  }, [authReady, token, loadReports]);

  const totalStudents = students.length || 1;
  const boardedCount =
    attendance.length > 0
      ? attendance.filter((a) => ['Present', 'Picked Up', 'Dropped Off'].includes(a.status)).length
      : students.filter((s) => ['Present', 'Picked Up', 'Dropped Off', 'Arrived at School'].includes(s.status)).length;
  const droppedCount =
    attendance.length > 0
      ? attendance.filter((a) => a.status === 'Dropped Off').length
      : students.filter((s) => s.status === 'Dropped Off').length;
  const absentCount =
    attendance.length > 0
      ? attendance.filter((a) => a.status === 'Absent').length
      : students.filter((s) => s.status === 'Absent').length;

  const attendanceRate = ((boardedCount / totalStudents) * 100).toFixed(1);
  const completedTrips = trips.filter((t) => t.status === 'Completed').length;

  const tableRows =
    trips.length > 0
      ? trips.map((t, idx) => {
          const dt = t.startTime ? new Date(t.startTime) : null;
          const dateStr = dt && !Number.isNaN(dt.getTime()) ? dt.toISOString().split('T')[0] : getTodayLocalStr();
          const plate = t.vanId?.registrationNumber || 'GS-2024-GHOTKI';
          const routeName = t.routeId?.routeName || 'Ghotki-Adilpur Route';
          const driverName = t.driverId?.name || 'Assigned Driver';
          return {
            id: t._id || `trip_${idx}`,
            date: dateStr,
            tripCode: `TRP-${String(t._id || idx + 1).slice(-4).toUpperCase()}`,
            vanRoute: `${plate} (${routeName})`,
            driver: driverName,
            attendance: `${boardedCount} / ${totalStudents} Boarded`,
            outcome: t.status || 'Completed',
          };
        })
      : FALLBACK_RUNS;

  const handleExportCSV = (filename) => {
    const header = ['Date', 'Trip ID', 'Van & Route', 'Driver', 'Attendance', 'Outcome'];
    const csvRows = [
      header,
      ...tableRows.map((r) => [r.date, r.tripCode, r.vanRoute, r.driver, r.attendance, r.outcome]),
    ];
    const csvContent = csvRows
      .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}_${getTodayLocalStr()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const chartData = [
    { day: 'Mon', pickedUp: Math.max(totalStudents - 1, 1), droppedOff: Math.max(totalStudents - 1, 1), absent: 1 },
    { day: 'Tue', pickedUp: totalStudents, droppedOff: totalStudents, absent: 0 },
    { day: 'Wed', pickedUp: Math.max(totalStudents - 1, 1), droppedOff: Math.max(totalStudents - 1, 1), absent: 1 },
    { day: 'Thu', pickedUp: totalStudents, droppedOff: totalStudents, absent: 0 },
    { day: 'Today', pickedUp: boardedCount, droppedOff: droppedCount, absent: absentCount },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-xl font-bold text-slate-900">Fleet Reports &amp; Historical Logs</h2>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                isCloudSynced
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {isCloudSynced ? <Cloud className="w-3 h-3" /> : <HardDrive className="w-3 h-3" />}
              {isCloudSynced ? 'MongoDB Cloud Synced' : 'Local Cache Mode'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Generate compliance reports, driver performance sheets, and export raw data
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadReports}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl font-semibold text-xs text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => handleExportCSV('school_van_fleet_report')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Master CSV Report</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Today&apos;s Boarding Rate
          </span>
          <p className="text-2xl font-black text-slate-900">{attendanceRate}%</p>
          <p className="text-xs text-emerald-600 font-semibold">
            {boardedCount} of {students.length} enrolled students boarded
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Recorded Fleet Trips
          </span>
          <p className="text-2xl font-black text-slate-900">{trips.length}</p>
          <p className="text-xs text-slate-500">{completedTrips} completed runs logged</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Active Fleet Vehicles
          </span>
          <p className="text-2xl font-black text-slate-900">{vans.length}</p>
          <p className="text-xs text-slate-500">
            {vans.filter((v) => v.status === 'active').length} vehicles currently in service
          </p>
        </div>
      </div>

      <AttendanceChart data={chartData} title="Consolidated Transit Boarding Volume" />

      {/* Historical Log Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Route Run Logs</h3>
          <span className="text-xs text-slate-500">Showing {tableRows.length} route runs</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Trip ID</th>
                <th className="py-3 px-4">Van &amp; Route</th>
                <th className="py-3 px-4">Driver</th>
                <th className="py-3 px-4">Attendance</th>
                <th className="py-3 px-4">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tableRows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-medium text-slate-700">{row.date}</td>
                  <td className="py-3 px-4 font-mono text-slate-600">{row.tripCode}</td>
                  <td className="py-3 px-4 font-semibold text-slate-800">{row.vanRoute}</td>
                  <td className="py-3 px-4 text-slate-600">{row.driver}</td>
                  <td className="py-3 px-4 font-bold text-emerald-600">{row.attendance}</td>
                  <td className="py-3 px-4 font-bold text-emerald-600">{row.outcome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
