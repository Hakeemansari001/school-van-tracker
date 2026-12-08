import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Phone,
  MapPin,
  Clock,
  Search,
  RefreshCw,
  Cloud,
  HardDrive,
  UserCheck,
} from 'lucide-react';
import Badge from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import { DEMO_ROUTES, DEMO_STUDENTS, DEMO_VANS } from '../../services/mockData';
import {
  DEFAULT_STUDENT_PHOTO,
  LOCAL_ATTENDANCE_KEY,
  fetchDriverWorkspaceData,
  getStatusBadgeVariant,
  mergeStudentsWithAttendance,
  readLocalJson,
} from '../../utils/driverHelpers';

const STATUS_FILTERS = ['ALL', 'Waiting', 'Present', 'Picked Up', 'Dropped Off', 'Absent'];

export const MyStudentsPage = () => {
  const { user, token, authReady } = useAuth();

  const [loading, setLoading] = useState(true);
  const [isCloudSynced, setIsCloudSynced] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [van, setVan] = useState(DEMO_VANS[0]);
  const [route, setRoute] = useState(DEMO_ROUTES[0]);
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
        setRoute(data.route);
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

  const filteredStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return enrichedStudents.filter((s) => {
      if (statusFilter !== 'ALL' && s.effectiveStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        String(s.name || '').toLowerCase().includes(q) ||
        String(s.studentId || '').toLowerCase().includes(q) ||
        String(s.pickupAddress || '').toLowerCase().includes(q) ||
        String(s.parentName || '').toLowerCase().includes(q) ||
        String(s.parentPhone || '').toLowerCase().includes(q)
      );
    });
  }, [enrichedStudents, searchTerm, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">My Assigned Students</h2>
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
            Route: <strong className="text-slate-700">{route?.routeName || 'Assigned Route'}</strong> • Van{' '}
            <strong className="font-mono text-slate-700">{van?.registrationNumber || 'Assigned Van'}</strong> (
            {enrichedStudents.length} Students)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => loadData({ silent: true })}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <Link
            to="/driver/attendance"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-xs"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Mark Attendance</span>
          </Link>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search student name, ID, pickup stop, or guardian..."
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

      {/* Students Grid */}
      {filteredStudents.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
          <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="font-semibold text-slate-700">No students found for this filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredStudents.map((student, idx) => (
            <div
              key={student.id}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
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
                      <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                        #{idx + 1}
                      </span>
                      <h4 className="font-bold text-slate-900 text-sm">{student.name}</h4>
                    </div>
                    <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                      {student.studentId || 'STU'} • {student.class}-{student.section}
                    </p>
                  </div>
                </div>
                <Badge variant={getStatusBadgeVariant(student.effectiveStatus)}>
                  {student.effectiveStatus}
                </Badge>
              </div>

              <div className="space-y-2 text-xs pt-3 border-t border-slate-100">
                <div className="flex items-start gap-2 text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                  <span>
                    Pickup: <strong>{student.pickupAddress || 'Assigned Stop'}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>
                    Scheduled: <strong>{student.pickupTimeExpected || '07:15 AM'}</strong>
                    {student.pickupTime && (
                      <span className="ml-2 text-emerald-700 font-semibold">
                        (Picked: {student.pickupTime})
                      </span>
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-slate-600 pt-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <Phone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="truncate">
                      Parent: <strong>{student.parentName || 'Guardian'}</strong>
                    </span>
                  </div>
                  {student.parentPhone && (
                    <a
                      href={`tel:${student.parentPhone}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold text-[11px] hover:bg-blue-100 shrink-0"
                    >
                      <Phone className="w-3 h-3" />
                      <span>{student.parentPhone}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyStudentsPage;
