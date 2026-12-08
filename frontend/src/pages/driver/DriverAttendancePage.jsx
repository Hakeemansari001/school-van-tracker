import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  UserCheck,
  Search,
  RefreshCw,
  Cloud,
  HardDrive,
  Phone,
  MapPin,
  Clock,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { toast } from 'sonner';
import Badge from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { DEMO_STUDENTS, DEMO_VANS } from '../../services/mockData';
import {
  DEFAULT_STUDENT_PHOTO,
  LOCAL_ATTENDANCE_KEY,
  LOCAL_STUDENTS_KEY,
  fetchDriverWorkspaceData,
  getId,
  getStatusBadgeVariant,
  getTodayLocalStr,
  mergeStudentsWithAttendance,
  readLocalJson,
  writeLocalJson,
} from '../../utils/driverHelpers';

const STATUS_FILTERS = ['ALL', 'Waiting', 'Present', 'Picked Up', 'Dropped Off', 'Absent'];

export const DriverAttendancePage = () => {
  const { user, token, authReady } = useAuth();

  const [loading, setLoading] = useState(true);
  const [isCloudSynced, setIsCloudSynced] = useState(false);
  const [markingId, setMarkingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [van, setVan] = useState(DEMO_VANS[0]);
  const [trip, setTrip] = useState(null);
  const [students, setStudents] = useState(DEMO_STUDENTS);
  const [attendanceDocs, setAttendanceDocs] = useState([]);
  const [localAttendanceMap, setLocalAttendanceMap] = useState(() =>
    readLocalJson(LOCAL_ATTENDANCE_KEY, {})
  );

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const data = await fetchDriverWorkspaceData(user);
        setIsCloudSynced(data.cloudSynced);
        setVan(data.van);
        setTrip(data.trip);
        setStudents(data.students);
        setAttendanceDocs(data.attendanceDocs);
        if (!data.cloudSynced) {
          setLocalAttendanceMap(readLocalJson(LOCAL_ATTENDANCE_KEY, {}));
        }
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  useEffect(() => {
    if (!authReady) return;
    loadData();
  }, [authReady, token, loadData]);

  const enrichedStudents = useMemo(
    () =>
      mergeStudentsWithAttendance(
        students,
        attendanceDocs,
        localAttendanceMap,
        isCloudSynced
      ),
    [students, attendanceDocs, localAttendanceMap, isCloudSynced]
  );

  const stats = useMemo(() => {
    const picked = enrichedStudents.filter((s) =>
      ['Picked Up', 'Present', 'Arrived at School', 'On The Way', 'Dropped Off'].includes(
        s.effectiveStatus
      )
    ).length;
    const dropped = enrichedStudents.filter((s) => s.effectiveStatus === 'Dropped Off').length;
    const absent = enrichedStudents.filter((s) => s.effectiveStatus === 'Absent').length;
    const waiting = Math.max(enrichedStudents.length - picked - absent, 0);
    return { total: enrichedStudents.length, picked, dropped, absent, waiting };
  }, [enrichedStudents]);

  const filteredStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return enrichedStudents.filter((s) => {
      const matchesStatus =
        statusFilter === 'ALL' || s.effectiveStatus === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        String(s.name || '').toLowerCase().includes(q) ||
        String(s.studentId || '').toLowerCase().includes(q) ||
        String(s.pickupAddress || '').toLowerCase().includes(q) ||
        String(s.parentName || '').toLowerCase().includes(q)
      );
    });
  }, [enrichedStudents, searchTerm, statusFilter]);

  const markStatus = async (student, newStatus) => {
    const sid = getId(student);
    const today = getTodayLocalStr();
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMarkingId(sid);

    try {
      if (isCloudSynced) {
        const res = await api.post('/attendance', {
          studentId: sid,
          tripId: getId(trip) || undefined,
          vanId: getId(van) || undefined,
          status: newStatus,
          date: today,
        });
        const savedDoc = res.data?.data;
        if (savedDoc) {
          setAttendanceDocs((prev) => [
            savedDoc,
            ...prev.filter((item) => getId(item.studentId) !== sid),
          ]);
        }
        setStudents((prev) =>
          prev.map((s) =>
            getId(s) === sid
              ? { ...s, status: newStatus === 'Waiting' ? 'Waiting for Pickup' : newStatus }
              : s
          )
        );
        toast.success(`${student.name} marked as "${newStatus}"`);
      } else {
        const nextMap = { ...localAttendanceMap };
        const dayRecords = { ...(nextMap[today] || {}) };
        dayRecords[sid] = {
          status: newStatus,
          pickupTime:
            newStatus === 'Picked Up' || newStatus === 'Present'
              ? timeStr
              : newStatus === 'Waiting' || newStatus === 'Absent'
              ? null
              : dayRecords[sid]?.pickupTime || timeStr,
          dropoffTime: newStatus === 'Dropped Off' ? timeStr : null,
          van: van?.registrationNumber || student.vanPlate || 'Assigned Van',
        };
        nextMap[today] = dayRecords;
        setLocalAttendanceMap(nextMap);
        writeLocalJson(LOCAL_ATTENDANCE_KEY, nextMap);

        const updatedStudents = students.map((s) =>
          getId(s) === sid
            ? { ...s, status: newStatus === 'Waiting' ? 'Waiting for Pickup' : newStatus }
            : s
        );
        setStudents(updatedStudents);
        writeLocalJson(LOCAL_STUDENTS_KEY, updatedStudents);
        toast.success(`${student.name} marked as "${newStatus}" (Local Mode)`);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not update attendance.');
    } finally {
      setMarkingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">Student Pickup & Dropoff Attendance</h2>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                isCloudSynced
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {isCloudSynced ? <Cloud className="w-3 h-3" /> : <HardDrive className="w-3 h-3" />}
              {isCloudSynced ? 'MongoDB Synced' : 'Local Mode'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Date: <strong className="text-slate-700">{getTodayLocalStr()}</strong> • Van{' '}
            <strong className="font-mono text-slate-700">{van?.registrationNumber || 'Assigned Van'}</strong>
          </p>
        </div>

        <button
          onClick={() => loadData({ silent: true })}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Roster</span>
        </button>
      </div>

      {/* Quick Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-slate-400 font-semibold block">Total Assigned</span>
          <span className="text-xl font-black text-slate-900">{stats.total}</span>
        </div>
        <div className="bg-emerald-50/70 p-3.5 rounded-2xl border border-emerald-200">
          <span className="text-emerald-700 font-semibold block">Picked / Present</span>
          <span className="text-xl font-black text-emerald-700">{stats.picked}</span>
        </div>
        <div className="bg-blue-50/70 p-3.5 rounded-2xl border border-blue-200">
          <span className="text-blue-700 font-semibold block">Dropped Off</span>
          <span className="text-xl font-black text-blue-700">{stats.dropped}</span>
        </div>
        <div className="bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200">
          <span className="text-amber-700 font-semibold block">Waiting / Absent</span>
          <span className="text-xl font-black text-amber-700">
            {stats.waiting} / {stats.absent}
          </span>
        </div>
      </div>

      {/* Search + Status Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by student name, ID, stop, or parent..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-blue-600"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-colors ${
                statusFilter === status
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {status === 'ALL' ? `All (${enrichedStudents.length})` : status}
            </button>
          ))}
        </div>
      </div>

      {/* Student Attendance Cards */}
      {filteredStudents.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
          <UserCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="font-semibold text-slate-700">No students match your current filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredStudents.map((student, idx) => {
            const isBusy = markingId === student.id;
            return (
              <div
                key={student.id}
                className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={student.photo || DEFAULT_STUDENT_PHOTO}
                      alt={student.name}
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_STUDENT_PHOTO;
                      }}
                      className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          #{idx + 1}
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm">
                          {student.name}{' '}
                          <span className="text-xs text-slate-400 font-normal">
                            ({student.class}-{student.section})
                          </span>
                        </h4>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 mt-1">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-blue-600" />
                          {student.pickupAddress || 'Assigned Stop'}
                        </span>
                        {student.pickupTimeExpected && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {student.pickupTimeExpected}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={getStatusBadgeVariant(student.effectiveStatus)}>
                      {student.effectiveStatus}
                    </Badge>
                    {student.pickupTime && (
                      <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                        In: {student.pickupTime}
                      </span>
                    )}
                    {student.dropoffTime && (
                      <span className="text-[11px] font-mono text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                        Out: {student.dropoffTime}
                      </span>
                    )}
                    {student.parentPhone && (
                      <a
                        href={`tel:${student.parentPhone}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold"
                      >
                        <Phone className="w-3 h-3 text-blue-600" />
                        <span>Call Parent</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Quick Boarding Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2 border-t border-slate-100 text-xs font-bold">
                  <button
                    disabled={isBusy}
                    onClick={() => markStatus(student, 'Present')}
                    className={`py-2 px-2.5 rounded-xl border transition-all disabled:opacity-60 ${
                      student.effectiveStatus === 'Present'
                        ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                        : 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100'
                    }`}
                  >
                    Present
                  </button>

                  <button
                    disabled={isBusy}
                    onClick={() => markStatus(student, 'Picked Up')}
                    className={`py-2 px-2.5 rounded-xl border transition-all disabled:opacity-60 ${
                      student.effectiveStatus === 'Picked Up'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                    }`}
                  >
                    Picked Up
                  </button>

                  <button
                    disabled={isBusy}
                    onClick={() => markStatus(student, 'Dropped Off')}
                    className={`py-2 px-2.5 rounded-xl border transition-all disabled:opacity-60 ${
                      student.effectiveStatus === 'Dropped Off'
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                        : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                    }`}
                  >
                    Dropped Off
                  </button>

                  <button
                    disabled={isBusy}
                    onClick={() => markStatus(student, 'Absent')}
                    className={`py-2 px-2.5 rounded-xl border transition-all disabled:opacity-60 ${
                      student.effectiveStatus === 'Absent'
                        ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                        : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                    }`}
                  >
                    Absent
                  </button>

                  <button
                    disabled={isBusy}
                    onClick={() => markStatus(student, 'Waiting')}
                    className="col-span-2 sm:col-span-1 py-2 px-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 inline-flex items-center justify-center gap-1 disabled:opacity-60"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DriverAttendancePage;
