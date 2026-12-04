import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, Calendar, Download, RefreshCw, Cloud, HardDrive,
  CheckCircle2, XCircle, Clock, Bus, LogOut
} from 'lucide-react';
import { toast } from 'sonner';
import Badge from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { DEMO_STUDENTS } from '../../services/mockData';

const LOCAL_STUDENTS_KEY = 'school_van_students_v1';
const LOCAL_ATTENDANCE_KEY = 'school_van_attendance_v1';
const DEFAULT_STUDENT_PHOTO =
  'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&q=80&w=200';

const getTodayDateString = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const normalizeStudent = (s) => ({
  ...s,
  id: s._id || s.id,
  name: s.name || 'Student',
  studentId: s.studentId || '',
  class: s.class || '',
  section: s.section || '',
  vanId: typeof s.vanId === 'object' && s.vanId !== null ? s.vanId._id : (s.vanId || ''),
  vanPlate: s.vanPlate || s.vanId?.registrationNumber || 'Unassigned',
  status: s.status || 'Waiting for Pickup',
  photo: s.photo || DEFAULT_STUDENT_PHOTO,
});

const mapStudentStatusToAttendance = (studentStatus) => {
  if (studentStatus === 'Present' || studentStatus === 'Arrived at School') return 'Present';
  if (studentStatus === 'Picked Up') return 'Picked Up';
  if (studentStatus === 'Dropped Off') return 'Dropped Off';
  if (studentStatus === 'Absent') return 'Absent';
  return 'Waiting';
};

const getStatusBadgeVariant = (status) => {
  if (status === 'Present' || status === 'Picked Up') return 'success';
  if (status === 'Dropped Off') return 'primary';
  if (status === 'Absent') return 'danger';
  return 'warning';
};

const getStoredLocalStudents = () => {
  try {
    const raw = localStorage.getItem(LOCAL_STUDENTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(normalizeStudent);
    }
  } catch (err) {
    console.warn('Could not read local students cache:', err);
  }
  return DEMO_STUDENTS.map(normalizeStudent);
};

const getStoredLocalAttendanceMap = () => {
  try {
    const raw = localStorage.getItem(LOCAL_ATTENDANCE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch (err) {
    console.warn('Could not read local attendance cache:', err);
  }
  return {};
};

const saveStoredLocalAttendanceMap = (map) => {
  try {
    localStorage.setItem(LOCAL_ATTENDANCE_KEY, JSON.stringify(map));
  } catch (err) {
    console.warn('Could not write local attendance cache:', err);
  }
};

export const AttendanceManagement = () => {
  const { token, authReady } = useAuth();
  const [selectedDate, setSelectedDate] = useState(getTodayDateString);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [vanFilter, setVanFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [students, setStudents] = useState([]);
  const [attendanceDocs, setAttendanceDocs] = useState([]);
  const [localAttendanceByDate, setLocalAttendanceByDate] = useState(getStoredLocalAttendanceMap);
  const [loading, setLoading] = useState(true);
  const [updatingStudentId, setUpdatingStudentId] = useState(null);
  const [isCloudSynced, setIsCloudSynced] = useState(false);

  const loadData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [studentsRes, attendanceRes] = await Promise.allSettled([
        api.get('/students'),
        api.get('/attendance', { params: { date: selectedDate } }),
      ]);

      const studentsOk =
        studentsRes.status === 'fulfilled' && Array.isArray(studentsRes.value.data?.data);
      const attendanceOk =
        attendanceRes.status === 'fulfilled' && Array.isArray(attendanceRes.value.data?.data);

      if (studentsOk && attendanceOk) {
        setStudents(studentsRes.value.data.data.map(normalizeStudent));
        setAttendanceDocs(attendanceRes.value.data.data);
        setIsCloudSynced(true);
      } else {
        setStudents(getStoredLocalStudents());
        setLocalAttendanceByDate(getStoredLocalAttendanceMap());
        setIsCloudSynced(false);
      }
    } catch {
      setStudents(getStoredLocalStudents());
      setLocalAttendanceByDate(getStoredLocalAttendanceMap());
      setIsCloudSynced(false);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    if (!authReady) return;
    loadData();
  }, [loadData, authReady, token]);

  const attendanceRecords = useMemo(() => {
    const todayStr = getTodayDateString();
    const isToday = selectedDate === todayStr;

    if (isCloudSynced) {
      const docByStudentId = new Map();
      for (const rec of attendanceDocs) {
        const sid =
          typeof rec.studentId === 'object' && rec.studentId !== null
            ? rec.studentId._id
            : rec.studentId;
        if (sid && !docByStudentId.has(sid)) {
          docByStudentId.set(sid, rec);
        }
      }

      return students.map((student) => {
        const doc = docByStudentId.get(student.id);
        if (doc) {
          return {
            id: doc._id || `att_${student.id}`,
            student,
            status: doc.status || 'Waiting',
            pickupTime: doc.pickupTime || '--',
            dropoffTime: doc.dropoffTime || '--',
            van: doc.vanId?.registrationNumber || student.vanPlate || 'Unassigned',
          };
        }
        return {
          id: `att_${student.id}`,
          student,
          status: isToday ? mapStudentStatusToAttendance(student.status) : 'Waiting',
          pickupTime: '--',
          dropoffTime: '--',
          van: student.vanPlate || 'Unassigned',
        };
      });
    }

    const dayMap = localAttendanceByDate[selectedDate] || {};
    return students.map((student) => {
      const saved = dayMap[student.id];
      if (saved) {
        return {
          id: `local_att_${student.id}`,
          student,
          status: saved.status || 'Waiting',
          pickupTime: saved.pickupTime || '--',
          dropoffTime: saved.dropoffTime || '--',
          van: saved.van || student.vanPlate || 'Unassigned',
        };
      }
      return {
        id: `local_att_${student.id}`,
        student,
        status: isToday ? mapStudentStatusToAttendance(student.status) : 'Waiting',
        pickupTime: '--',
        dropoffTime: '--',
        van: student.vanPlate || 'Unassigned',
      };
    });
  }, [isCloudSynced, students, attendanceDocs, localAttendanceByDate, selectedDate]);

  const vanOptions = useMemo(() => {
    const set = new Set();
    for (const r of attendanceRecords) {
      if (r.van) set.add(r.van);
    }
    return Array.from(set);
  }, [attendanceRecords]);

  const counts = useMemo(() => {
    const summary = {
      total: attendanceRecords.length,
      Present: 0,
      'Picked Up': 0,
      'Dropped Off': 0,
      Absent: 0,
      Waiting: 0,
    };
    for (const r of attendanceRecords) {
      if (summary[r.status] !== undefined) {
        summary[r.status] += 1;
      } else {
        summary.Waiting += 1;
      }
    }
    return summary;
  }, [attendanceRecords]);

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return attendanceRecords.filter((r) => {
      const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;
      const matchVan = vanFilter === 'ALL' || r.van === vanFilter;
      const matchSearch =
        !q ||
        r.student.name.toLowerCase().includes(q) ||
        r.student.studentId.toLowerCase().includes(q) ||
        r.student.class.toLowerCase().includes(q) ||
        r.van.toLowerCase().includes(q);
      return matchStatus && matchVan && matchSearch;
    });
  }, [attendanceRecords, statusFilter, vanFilter, searchQuery]);

  const handleMarkStatus = async (record, newStatus) => {
    const student = record.student;
    setUpdatingStudentId(student.id);
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    try {
      if (isCloudSynced) {
        const res = await api.post('/attendance', {
          studentId: student.id,
          vanId: student.vanId || undefined,
          status: newStatus,
          date: selectedDate,
        });
        const savedDoc = res.data?.data;
        if (savedDoc) {
          setAttendanceDocs((prev) => {
            const filteredPrev = prev.filter((item) => {
              const sid =
                typeof item.studentId === 'object' && item.studentId !== null
                  ? item.studentId._id
                  : item.studentId;
              return sid !== student.id;
            });
            return [savedDoc, ...filteredPrev];
          });
        }
        if (selectedDate === getTodayDateString()) {
          setStudents((prev) =>
            prev.map((s) =>
              s.id === student.id
                ? { ...s, status: newStatus === 'Waiting' ? 'Waiting for Pickup' : newStatus }
                : s
            )
          );
        }
        toast.success(`${student.name} marked as "${newStatus}"`);
      } else {
        const nextMap = { ...localAttendanceByDate };
        const dayRecords = { ...(nextMap[selectedDate] || {}) };
        const prevEntry = dayRecords[student.id] || {
          pickupTime: record.pickupTime !== '--' ? record.pickupTime : '--',
          dropoffTime: record.dropoffTime !== '--' ? record.dropoffTime : '--',
        };

        let pickupTime = prevEntry.pickupTime || '--';
        let dropoffTime = prevEntry.dropoffTime || '--';
        if (newStatus === 'Present' || newStatus === 'Picked Up') {
          pickupTime = pickupTime !== '--' ? pickupTime : timeStr;
          dropoffTime = '--';
        } else if (newStatus === 'Dropped Off') {
          dropoffTime = timeStr;
        } else if (newStatus === 'Absent' || newStatus === 'Waiting') {
          pickupTime = '--';
          dropoffTime = '--';
        }

        dayRecords[student.id] = {
          status: newStatus,
          pickupTime,
          dropoffTime,
          van: student.vanPlate || 'Unassigned',
        };
        nextMap[selectedDate] = dayRecords;
        setLocalAttendanceByDate(nextMap);
        saveStoredLocalAttendanceMap(nextMap);

        if (selectedDate === getTodayDateString()) {
          const updatedStudents = students.map((s) =>
            s.id === student.id
              ? { ...s, status: newStatus === 'Waiting' ? 'Waiting for Pickup' : newStatus }
              : s
          );
          setStudents(updatedStudents);
          try {
            localStorage.setItem(LOCAL_STUDENTS_KEY, JSON.stringify(updatedStudents));
          } catch {
            // ignore storage errors
          }
        }
        toast.success(`${student.name} marked as "${newStatus}" (Local Mode)`);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update student attendance.');
    } finally {
      setUpdatingStudentId(null);
    }
  };

  const handleExportCSV = () => {
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = 'Student Name,Student ID,Class,Status,Pickup Time,Dropoff Time,Van\n';
    const rows = filtered
      .map((r) =>
        [
          r.student.name,
          r.student.studentId,
          `${r.student.class}${r.student.section ? ` - ${r.student.section}` : ''}`,
          r.status,
          r.pickupTime,
          r.dropoffTime,
          r.van,
        ]
          .map(escapeCell)
          .join(',')
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${selectedDate}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const summaryCards = [
    { key: 'ALL', label: 'Total Students', count: counts.total, color: 'bg-slate-50 text-slate-800 border-slate-200' },
    { key: 'Present', label: 'Present', count: counts.Present, color: 'bg-teal-50 text-teal-800 border-teal-200' },
    { key: 'Picked Up', label: 'Picked Up', count: counts['Picked Up'], color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    { key: 'Dropped Off', label: 'Dropped Off', count: counts['Dropped Off'], color: 'bg-blue-50 text-blue-800 border-blue-200' },
    { key: 'Absent', label: 'Absent', count: counts.Absent, color: 'bg-rose-50 text-rose-800 border-rose-200' },
    { key: 'Waiting', label: 'Waiting', count: counts.Waiting, color: 'bg-amber-50 text-amber-800 border-amber-200' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-xl font-bold text-slate-900">Daily Attendance Registry</h2>
            {isCloudSynced ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <Cloud className="w-3 h-3" />
                Cloud Synced (MongoDB)
              </span>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
                title="Sign in on /login to sync directly with MongoDB Cloud"
              >
                <HardDrive className="w-3 h-3" />
                Local Storage Mode (Sign in for Cloud)
              </Link>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Track & mark daily student Present, Picked Up, Dropped Off, and Absent records
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadData()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl font-bold text-xs text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-xs transition-colors"
            title="Refresh Attendance"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-xs transition-colors"
          >
            <Download className="w-4 h-4 text-blue-600" />
            <span>Export Attendance CSV</span>
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {summaryCards.map((card) => (
          <button
            key={card.key}
            type="button"
            onClick={() => setStatusFilter(card.key)}
            className={`text-left p-3.5 rounded-2xl border transition-all ${card.color} ${
              statusFilter === card.key ? 'ring-2 ring-blue-500 shadow-xs' : 'hover:opacity-90'
            }`}
          >
            <div className="text-[11px] font-bold uppercase tracking-wider opacity-80">{card.label}</div>
            <div className="text-2xl font-extrabold mt-1">{card.count}</div>
          </button>
        ))}
      </div>

      {/* Filter Row */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value || getTodayDateString())}
              className="px-3 py-1.5 rounded-xl border border-slate-200 font-medium"
            />
          </div>

          <select
            value={vanFilter}
            onChange={(e) => setVanFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 font-medium bg-white"
          >
            <option value="ALL">All Vans</option>
            {vanOptions.map((van) => (
              <option key={van} value={van}>{van}</option>
            ))}
          </select>

          <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {['ALL', 'Present', 'Picked Up', 'Dropped Off', 'Absent', 'Waiting'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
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
            placeholder="Search student, ID, or van..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      {/* Attendance Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Class</th>
                <th className="py-3.5 px-4">Van</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Pickup Time</th>
                <th className="py-3.5 px-4">Dropoff Time</th>
                <th className="py-3.5 px-4 text-right">Mark Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Loading student attendance registry...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    No student attendance records match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((rec) => {
                  const isBusy = updatingStudentId === rec.student.id;
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={rec.student.photo || DEFAULT_STUDENT_PHOTO}
                            alt={rec.student.name}
                            onError={(e) => { e.currentTarget.src = DEFAULT_STUDENT_PHOTO; }}
                            className="w-8 h-8 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                          <div>
                            <div className="font-bold text-slate-800">{rec.student.name}</div>
                            <div className="text-[11px] font-mono text-slate-400">{rec.student.studentId}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {rec.student.class}{rec.student.section ? ` - ${rec.student.section}` : ''}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {rec.van}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={getStatusBadgeVariant(rec.status)}>
                          {rec.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-medium text-slate-700">{rec.pickupTime}</td>
                      <td className="py-3.5 px-4 font-mono font-medium text-slate-700">{rec.dropoffTime}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleMarkStatus(rec, 'Present')}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold border transition-all disabled:opacity-50 ${
                              rec.status === 'Present'
                                ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                                : 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100'
                            }`}
                            title="Mark Present"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Present</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleMarkStatus(rec, 'Picked Up')}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold border transition-all disabled:opacity-50 ${
                              rec.status === 'Picked Up'
                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            }`}
                            title="Mark Picked Up"
                          >
                            <Bus className="w-3 h-3" />
                            <span>Pick Up</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleMarkStatus(rec, 'Dropped Off')}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold border transition-all disabled:opacity-50 ${
                              rec.status === 'Dropped Off'
                                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                            }`}
                            title="Mark Dropped Off"
                          >
                            <LogOut className="w-3 h-3" />
                            <span>Drop Off</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleMarkStatus(rec, 'Absent')}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold border transition-all disabled:opacity-50 ${
                              rec.status === 'Absent'
                                ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                            }`}
                            title="Mark Absent"
                          >
                            <XCircle className="w-3 h-3" />
                            <span>Absent</span>
                          </button>

                          {rec.status !== 'Waiting' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleMarkStatus(rec, 'Waiting')}
                              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg font-semibold border border-slate-200 text-slate-600 bg-white hover:bg-slate-100 transition-all disabled:opacity-50"
                              title="Reset to Waiting"
                            >
                              <Clock className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AttendanceManagement;
