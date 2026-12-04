import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus, Search, Edit2, Trash2, RefreshCw, Cloud, HardDrive, Upload, RotateCcw
} from 'lucide-react';
import { toast } from 'sonner';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { DEMO_STUDENTS, DEMO_VANS, DEMO_PARENTS } from '../../services/mockData';

const LOCAL_STUDENTS_KEY = 'school_van_students_v1';
const DEFAULT_STUDENT_PHOTO =
  'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&q=80&w=200';

const STATUS_OPTIONS = [
  'Waiting for Pickup',
  'Van Approaching',
  'Picked Up',
  'On The Way',
  'Arrived at School',
  'Dropped Off',
  'Absent',
];

const normalizeStudent = (s) => ({
  ...s,
  id: s._id || s.id,
  vanId: typeof s.vanId === 'object' && s.vanId !== null ? s.vanId._id : (s.vanId || ''),
  vanPlate: s.vanPlate || s.vanId?.registrationNumber || 'GS-2024-GHOTKI',
  routeId: typeof s.routeId === 'object' && s.routeId !== null ? s.routeId._id : (s.routeId || ''),
  parentId: typeof s.parentId === 'object' && s.parentId !== null ? s.parentId._id : (s.parentId || ''),
  parentName: s.parentName || s.parentId?.name || 'Guardian',
  parentPhone: s.parentPhone || s.parentId?.phone || '+92 300 0000000',
  pickupTimeExpected: s.pickupTimeExpected || '07:20 AM',
  status: s.status || 'Waiting for Pickup',
  photo: s.photo || DEFAULT_STUDENT_PHOTO,
});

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

const saveStoredLocalStudents = (list) => {
  try {
    localStorage.setItem(LOCAL_STUDENTS_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn('Could not write local students cache:', err);
  }
};

export const StudentManagement = () => {
  const { token, authReady } = useAuth();
  const [students, setStudents] = useState([]);
  const [vans, setVans] = useState(DEMO_VANS);
  const [parents, setParents] = useState(DEMO_PARENTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isCloudSynced, setIsCloudSynced] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    studentId: '',
    class: 'Grade 5',
    section: 'A',
    parentId: '',
    parentName: '',
    parentPhone: '',
    vanId: '',
    vanPlate: 'GS-2024-GHOTKI',
    routeId: '',
    pickupAddress: '',
    pickupTimeExpected: '07:20 AM',
    status: 'Waiting for Pickup',
    photo: DEFAULT_STUDENT_PHOTO,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [studentsRes, vansRes, parentsRes] = await Promise.allSettled([
        api.get('/students'),
        api.get('/vans'),
        api.get('/parents'),
      ]);

      if (vansRes.status === 'fulfilled' && Array.isArray(vansRes.value.data?.data)) {
        setVans(vansRes.value.data.data);
      }
      if (parentsRes.status === 'fulfilled' && Array.isArray(parentsRes.value.data?.data)) {
        setParents(parentsRes.value.data.data);
      }

      if (studentsRes.status === 'fulfilled' && Array.isArray(studentsRes.value.data?.data)) {
        const fetched = studentsRes.value.data.data.map(normalizeStudent);
        setStudents(fetched);
        setIsCloudSynced(true);
      } else {
        // Fallback to persistent localStorage if offline or using demo token
        setStudents(getStoredLocalStudents());
        setIsCloudSynced(false);
      }
    } catch {
      setStudents(getStoredLocalStudents());
      setIsCloudSynced(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    loadData();
  }, [loadData, authReady, token]);

  const filteredStudents = students.filter((s) =>
    (s.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.studentId || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.parentName || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const generateNextStudentCode = () => {
    let idx = students.length + 1;
    let candidate = `STU-JAP-${String(idx).padStart(3, '0')}`;
    const existingCodes = new Set(students.map((s) => s.studentId));
    while (existingCodes.has(candidate)) {
      idx += 1;
      candidate = `STU-JAP-${String(idx).padStart(3, '0')}`;
    }
    return candidate;
  };

  const handleOpenAdd = () => {
    const defaultVan = vans[0] || {};
    const defaultParent = parents[0] || {};
    setSelectedStudent(null);
    setFormData({
      name: '',
      studentId: generateNextStudentCode(),
      class: 'Grade 5',
      section: 'A',
      parentId: defaultParent._id || defaultParent.id || '',
      parentName: defaultParent.name || 'Sardar Ali Nawaz Mahar',
      parentPhone: defaultParent.phone || '+92 303 1122334',
      vanId: defaultVan._id || defaultVan.id || '',
      vanPlate: defaultVan.registrationNumber || 'GS-2024-GHOTKI',
      routeId: typeof defaultVan.routeId === 'object' ? defaultVan.routeId?._id : (defaultVan.routeId || ''),
      pickupAddress: 'Stop 1: Bhittai Abad Chowk, Ghotki',
      pickupTimeExpected: '07:20 AM',
      status: 'Waiting for Pickup',
      photo: DEFAULT_STUDENT_PHOTO,
    });
    setIsEditModalOpen(false);
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (student) => {
    const normalized = normalizeStudent(student);
    setSelectedStudent(normalized);
    setFormData({
      name: normalized.name || '',
      studentId: normalized.studentId || '',
      class: normalized.class || 'Grade 5',
      section: normalized.section || 'A',
      parentId: normalized.parentId || '',
      parentName: normalized.parentName || '',
      parentPhone: normalized.parentPhone || '',
      vanId: normalized.vanId || '',
      vanPlate: normalized.vanPlate || 'GS-2024-GHOTKI',
      routeId: normalized.routeId || '',
      pickupAddress: normalized.pickupAddress || '',
      pickupTimeExpected: normalized.pickupTimeExpected || '07:20 AM',
      status: normalized.status || 'Waiting for Pickup',
      photo: normalized.photo || DEFAULT_STUDENT_PHOTO,
    });
    setIsAddModalOpen(false);
    setIsEditModalOpen(true);
  };

  const handleOpenDelete = (student) => {
    setSelectedStudent(normalizeStudent(student));
    setIsDeleteDialogOpen(true);
  };

  const handleParentSelect = (selectedParentId) => {
    if (selectedParentId === 'custom') {
      setFormData((prev) => ({
        ...prev,
        parentId: '',
        parentName: '',
        parentPhone: '',
      }));
      return;
    }
    const found = parents.find((p) => (p._id || p.id) === selectedParentId);
    if (found) {
      setFormData((prev) => ({
        ...prev,
        parentId: found._id || found.id,
        parentName: found.name,
        parentPhone: found.phone,
      }));
    }
  };

  const handleVanSelect = (selectedPlate) => {
    const found = vans.find((v) => v.registrationNumber === selectedPlate);
    setFormData((prev) => ({
      ...prev,
      vanPlate: selectedPlate,
      vanId: found ? (found._id || found.id) : '',
      routeId: found ? (typeof found.routeId === 'object' ? found.routeId?._id : found.routeId || '') : '',
    }));
  };

  const handlePhotoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (JPG, PNG, WEBP).');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image is too large. Please choose an image under 5 MB.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== 'string') return;
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 320;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const compressed = canvas.toDataURL('image/jpeg', 0.82);
            setFormData((prev) => ({ ...prev, photo: compressed }));
            return;
          }
        } catch {
          // Fall back to original data URL if canvas fails
        }
        setFormData((prev) => ({ ...prev, photo: dataUrl }));
      };
      img.onerror = () => {
        setFormData((prev) => ({ ...prev, photo: dataUrl }));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      name: formData.name.trim(),
      studentId: formData.studentId.trim(),
      class: formData.class.trim(),
      section: formData.section.trim(),
      parentId: formData.parentId || undefined,
      parentName: formData.parentName.trim(),
      parentPhone: formData.parentPhone.trim(),
      vanId: formData.vanId || undefined,
      vanPlate: formData.vanPlate,
      routeId: formData.routeId || undefined,
      pickupAddress: formData.pickupAddress.trim(),
      pickupTimeExpected: formData.pickupTimeExpected.trim() || '07:20 AM',
      status: formData.status || 'Waiting for Pickup',
      photo: formData.photo?.trim() || DEFAULT_STUDENT_PHOTO,
    };

    try {
      if (isCloudSynced) {
        if (isEditModalOpen && selectedStudent) {
          const res = await api.put(`/students/${selectedStudent.id}`, payload);
          const updated = normalizeStudent(res.data.data);
          setStudents((prev) => prev.map((s) => (s.id === selectedStudent.id ? updated : s)));
          toast.success(`${updated.name} updated in database!`);
          setIsEditModalOpen(false);
        } else {
          const res = await api.post('/students', payload);
          const created = normalizeStudent(res.data.data);
          setStudents((prev) => [...prev, created]);
          toast.success(`${created.name} added and saved to database!`);
          setIsAddModalOpen(false);
          // Refresh parent list in case a new parent record was auto-created
          api.get('/parents').then((r) => {
            if (Array.isArray(r.data?.data)) setParents(r.data.data);
          }).catch(() => {});
        }
      } else {
        // Persistent LocalStorage fallback when offline / unauthenticated demo
        if (isEditModalOpen && selectedStudent) {
          const updatedList = students.map((s) =>
            s.id === selectedStudent.id ? normalizeStudent({ ...s, ...payload }) : s
          );
          setStudents(updatedList);
          saveStoredLocalStudents(updatedList);
          toast.success(`${payload.name} updated (Local Mode)`);
          setIsEditModalOpen(false);
        } else {
          const newStudent = normalizeStudent({
            ...payload,
            id: `std_${Date.now()}`,
            photo: payload.photo || DEFAULT_STUDENT_PHOTO,
            pickupCoords: { lat: 27.8485, lng: 69.2735 },
          });
          const updatedList = [...students, newStudent];
          setStudents(updatedList);
          saveStoredLocalStudents(updatedList);
          toast.success(`${payload.name} added (Saved Locally)`);
          setIsAddModalOpen(false);
        }
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || 'Failed to save student record.';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedStudent) return;
    try {
      if (isCloudSynced) {
        await api.delete(`/students/${selectedStudent.id}`);
        setStudents((prev) => prev.filter((s) => s.id !== selectedStudent.id));
        toast.success(`${selectedStudent.name} deleted from database.`);
      } else {
        const updatedList = students.filter((s) => s.id !== selectedStudent.id);
        setStudents(updatedList);
        saveStoredLocalStudents(updatedList);
        toast.success(`${selectedStudent.name} removed (Local Mode).`);
      }
      setIsDeleteDialogOpen(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete student.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Add Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-xl font-bold text-slate-900">Student Directory</h2>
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
          <p className="text-xs text-slate-500 mt-0.5">Manage enrolled students, stop locations, and van assignments</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl font-bold text-xs text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
            title="Refresh Students"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Student</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by student name, ID or parent..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
          />
        </div>
        <div className="text-xs text-slate-500 font-medium">
          Showing <strong>{filteredStudents.length}</strong> of <strong>{students.length}</strong> students
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                <th className="py-3.5 px-4">Student Profile</th>
                <th className="py-3.5 px-4">Student ID</th>
                <th className="py-3.5 px-4">Class</th>
                <th className="py-3.5 px-4">Parent Info</th>
                <th className="py-3.5 px-4">Assigned Van</th>
                <th className="py-3.5 px-4">Pickup Stop</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    Loading student records...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    No students found matching your search.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={student.photo || DEFAULT_STUDENT_PHOTO}
                          alt={student.name}
                          onError={(e) => { e.currentTarget.src = DEFAULT_STUDENT_PHOTO; }}
                          className="w-8 h-8 rounded-xl object-cover border border-slate-200"
                        />
                        <span className="font-bold text-slate-800">{student.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-medium text-slate-600">{student.studentId}</td>
                    <td className="py-3.5 px-4 text-slate-700">{student.class} - {student.section}</td>
                    <td className="py-3.5 px-4">
                      <div className="text-slate-800 font-semibold">{student.parentName}</div>
                      <div className="text-[11px] text-slate-400">{student.parentPhone}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        {student.vanPlate}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs truncate text-slate-600" title={student.pickupAddress}>
                      {student.pickupAddress}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={student.status === 'Picked Up' || student.status === 'Arrived at School' ? 'success' : 'warning'}>
                        {student.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(student)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit Student"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenDelete(student)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Student"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={isAddModalOpen || isEditModalOpen}
        onClose={() => { if (!saving) { setIsAddModalOpen(false); setIsEditModalOpen(false); } }}
        title={isEditModalOpen ? 'Edit Student Record' : 'Enroll New Student'}
      >
        <form onSubmit={handleSaveStudent} className="space-y-4 text-xs">
          {/* Student Profile Photo Upload / URL */}
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3.5">
            <img
              src={formData.photo || DEFAULT_STUDENT_PHOTO}
              alt="Student preview"
              onError={(e) => { e.currentTarget.src = DEFAULT_STUDENT_PHOTO; }}
              className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shadow-xs shrink-0 bg-white"
            />
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label className="font-bold text-slate-700">Student Profile Photo</label>
                <div className="flex items-center gap-1.5">
                  <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer transition-colors">
                    <Upload className="w-3 h-3" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoFileChange}
                      className="hidden"
                    />
                  </label>
                  {formData.photo && formData.photo !== DEFAULT_STUDENT_PHOTO && (
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, photo: DEFAULT_STUDENT_PHOTO }))}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold"
                      title="Reset to default avatar"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>
              <input
                type="text"
                value={formData.photo?.startsWith('data:image/') ? '' : (formData.photo || '')}
                onChange={(e) => setFormData((prev) => ({ ...prev, photo: e.target.value }))}
                className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600 text-[11px]"
                placeholder={
                  formData.photo?.startsWith('data:image/')
                    ? 'Uploaded image ready (or paste image URL to replace)'
                    : 'Paste image URL or click Upload Photo'
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Student Full Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                placeholder="e.g. Ali Raza Mahar"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Student ID Code</label>
              <input
                type="text"
                required
                value={formData.studentId}
                onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                placeholder="e.g. STU-JAP-011"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Grade / Class</label>
              <input
                type="text"
                required
                value={formData.class}
                onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Section</label>
              <input
                type="text"
                required
                value={formData.section}
                onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Select Registered Parent (or Custom)</label>
            <select
              value={formData.parentId || 'custom'}
              onChange={(e) => handleParentSelect(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600 bg-white"
            >
              {parents.map((p) => (
                <option key={p._id || p.id} value={p._id || p.id}>
                  {p.name} ({p.phone})
                </option>
              ))}
              <option value="custom">+ Enter Custom / New Parent</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Parent Name</label>
              <input
                type="text"
                required
                value={formData.parentName}
                onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                placeholder="Parent full name"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Parent Contact</label>
              <input
                type="text"
                required
                value={formData.parentPhone}
                onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                placeholder="+92 300 0000000"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Assigned School Van</label>
              <select
                value={formData.vanPlate}
                onChange={(e) => handleVanSelect(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600 bg-white"
              >
                {vans.map((v) => (
                  <option key={v._id || v.id} value={v.registrationNumber}>
                    {v.registrationNumber} ({v.model})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Expected Pickup Time</label>
              <input
                type="text"
                value={formData.pickupTimeExpected}
                onChange={(e) => setFormData({ ...formData, pickupTimeExpected: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                placeholder="07:20 AM"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Pickup Stop Address</label>
            <input
              type="text"
              required
              value={formData.pickupAddress}
              onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              placeholder="e.g. Stop 1: Bhittai Abad Chowk, Ghotki"
            />
          </div>

          {isEditModalOpen && (
            <div>
              <label className="block font-bold text-slate-700 mb-1">Boarding Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600 bg-white"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); }}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs disabled:opacity-60"
            >
              {saving ? 'Saving...' : (isEditModalOpen ? 'Save Changes' : 'Create Student')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Student Record"
        message={`Are you sure you want to remove ${selectedStudent?.name} (${selectedStudent?.studentId})? This student will be unassigned from van ${selectedStudent?.vanPlate}.`}
      />
    </div>
  );
};

export default StudentManagement;
