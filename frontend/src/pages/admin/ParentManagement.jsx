import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Edit2, Trash2, RefreshCw, Cloud, HardDrive, Users
} from 'lucide-react';
import { toast } from 'sonner';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { DEMO_PARENTS, DEMO_STUDENTS } from '../../services/mockData';

const LOCAL_PARENTS_KEY = 'school_van_parents_v1';

const normalizeParent = (p) => {
  const linked = Array.isArray(p.linkedStudents) ? p.linkedStudents : [];
  const linkedIds = linked.map((c) => (typeof c === 'object' && c !== null ? c._id || c.id : c)).filter(Boolean);
  const childrenLabels = linked.length > 0
    ? linked.map((c) =>
        typeof c === 'object' && c !== null
          ? `${c.name}${c.class ? ` (${c.class}${c.section ? `-${c.section}` : ''})` : ''}`
          : String(c)
      )
    : Array.isArray(p.children)
      ? p.children
      : [];

  return {
    ...p,
    id: p._id || p.id,
    name: p.name || '',
    email: p.email || '',
    phone: p.phone || '',
    address: p.address || 'Ghotki, Sindh',
    linkedStudentIds: linkedIds,
    children: childrenLabels,
    childrenCount: childrenLabels.length || p.childrenCount || 0,
    status: p.status || (p.isActive === false ? 'Inactive' : 'Active'),
  };
};

const getStoredLocalParents = () => {
  try {
    const raw = localStorage.getItem(LOCAL_PARENTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(normalizeParent);
    }
  } catch (err) {
    console.warn('Could not read local parents cache:', err);
  }
  return DEMO_PARENTS.map(normalizeParent);
};

const saveStoredLocalParents = (list) => {
  try {
    localStorage.setItem(LOCAL_PARENTS_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn('Could not write local parents cache:', err);
  }
};

export const ParentManagement = () => {
  const { token, authReady } = useAuth();
  const [parents, setParents] = useState([]);
  const [students, setStudents] = useState(DEMO_STUDENTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isCloudSynced, setIsCloudSynced] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedParent, setSelectedParent] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    linkedStudentIds: [],
    status: 'Active',
  });

  const loadData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [parentsRes, studentsRes] = await Promise.allSettled([
        api.get('/parents'),
        api.get('/students'),
      ]);

      if (studentsRes.status === 'fulfilled' && Array.isArray(studentsRes.value.data?.data)) {
        setStudents(
          studentsRes.value.data.data.map((s) => ({
            ...s,
            id: s._id || s.id,
          }))
        );
      }

      if (parentsRes.status === 'fulfilled' && Array.isArray(parentsRes.value.data?.data)) {
        setParents(parentsRes.value.data.data.map(normalizeParent));
        setIsCloudSynced(true);
      } else {
        setParents(getStoredLocalParents());
        setIsCloudSynced(false);
      }
    } catch {
      setParents(getStoredLocalParents());
      setIsCloudSynced(false);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    loadData();
  }, [authReady, token, loadData]);

  const filteredParents = parents.filter((p) => {
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      (p.phone || '').toLowerCase().includes(q) ||
      (p.address || '').toLowerCase().includes(q) ||
      p.children.some((c) => c.toLowerCase().includes(q))
    );
  });

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      phone: '',
      address: '',
      linkedStudentIds: [],
      status: 'Active',
    });
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (parent) => {
    setSelectedParent(parent);
    setFormData({
      name: parent.name,
      email: parent.email,
      password: '',
      phone: parent.phone,
      address: parent.address || '',
      linkedStudentIds: parent.linkedStudentIds || [],
      status: parent.status || 'Active',
    });
    setIsEditModalOpen(true);
  };

  const toggleLinkedStudent = (studentId) => {
    setFormData((prev) => {
      const exists = prev.linkedStudentIds.includes(studentId);
      return {
        ...prev,
        linkedStudentIds: exists
          ? prev.linkedStudentIds.filter((id) => id !== studentId)
          : [...prev.linkedStudentIds, studentId],
      };
    });
  };

  const buildLocalChildrenLabels = (ids) =>
    ids
      .map((id) => {
        const s = students.find((st) => (st._id || st.id) === id);
        return s ? `${s.name} (${s.class}${s.section ? `-${s.section}` : ''})` : null;
      })
      .filter(Boolean);

  const handleSaveNew = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        status: formData.status,
        isActive: formData.status !== 'Inactive',
        linkedStudents: formData.linkedStudentIds,
        ...(formData.password.trim() ? { password: formData.password.trim() } : {}),
      };

      const res = await api.post('/parents', payload);
      const created = normalizeParent(res.data.data);
      setParents((prev) => [created, ...prev]);
      setIsCloudSynced(true);
      toast.success(`Parent "${created.name}" registered in database!`);
      setIsAddModalOpen(false);
      await loadData({ silent: true });
    } catch (err) {
      const apiMsg = err.response?.data?.message;
      const isNetworkOrAuth = !err.response || err.response.status === 401 || err.response.status === 403;

      if (apiMsg && !isNetworkOrAuth) {
        toast.error(apiMsg);
        setSaving(false);
        return;
      }

      const labels = buildLocalChildrenLabels(formData.linkedStudentIds);
      const localParent = normalizeParent({
        id: `usr_parent_${Date.now()}`,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        linkedStudents: formData.linkedStudentIds,
        children: labels,
        status: formData.status,
      });
      const updated = [localParent, ...parents];
      setParents(updated);
      saveStoredLocalParents(updated);
      setIsCloudSynced(false);
      toast.success(`Parent "${localParent.name}" saved locally (offline mode).`);
      setIsAddModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!selectedParent) return;
    setSaving(true);
    const targetId = selectedParent._id || selectedParent.id;

    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        status: formData.status,
        isActive: formData.status !== 'Inactive',
        linkedStudents: formData.linkedStudentIds,
      };

      const res = await api.put(`/parents/${targetId}`, payload);
      const updatedParent = normalizeParent(res.data.data);
      setParents((prev) =>
        prev.map((p) => ((p._id || p.id) === targetId ? updatedParent : p))
      );
      setIsCloudSynced(true);
      toast.success(`Parent "${updatedParent.name}" updated!`);
      setIsEditModalOpen(false);
      await loadData({ silent: true });
    } catch (err) {
      const apiMsg = err.response?.data?.message;
      const isNetworkOrAuth = !err.response || err.response.status === 401 || err.response.status === 403;

      if (apiMsg && !isNetworkOrAuth) {
        toast.error(apiMsg);
        setSaving(false);
        return;
      }

      const labels = buildLocalChildrenLabels(formData.linkedStudentIds);
      const updatedList = parents.map((p) =>
        (p._id || p.id) === targetId
          ? normalizeParent({
              ...p,
              name: formData.name.trim(),
              email: formData.email.trim(),
              phone: formData.phone.trim(),
              address: formData.address.trim(),
              linkedStudents: formData.linkedStudentIds,
              children: labels.length > 0 ? labels : p.children,
              status: formData.status,
            })
          : p
      );
      setParents(updatedList);
      saveStoredLocalParents(updatedList);
      toast.success('Parent record updated locally.');
      setIsEditModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedParent) return;
    const targetId = selectedParent._id || selectedParent.id;

    try {
      await api.delete(`/parents/${targetId}`);
      setParents((prev) => prev.filter((p) => (p._id || p.id) !== targetId));
      toast.success(`Parent "${selectedParent.name}" removed from database.`);
    } catch (err) {
      const isNetworkOrAuth = !err.response || err.response.status === 401 || err.response.status === 403;
      if (!isNetworkOrAuth && err.response?.data?.message) {
        toast.error(err.response.data.message);
        setIsDeleteDialogOpen(false);
        return;
      }
      const updatedList = parents.filter((p) => (p._id || p.id) !== targetId);
      setParents(updatedList);
      saveStoredLocalParents(updatedList);
      toast.success(`Parent "${selectedParent.name}" removed locally.`);
    }
    setIsDeleteDialogOpen(false);
  };

  const renderParentForm = (onSubmit, submitLabel, isCreate) => (
    <form onSubmit={onSubmit} className="space-y-4 text-xs">
      <div>
        <label className="block font-bold text-slate-700 mb-1">Guardian Name(s) *</label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
          placeholder="e.g. Sardar Ali Nawaz Mahar"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block font-bold text-slate-700 mb-1">Email Address *</label>
          <input
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            placeholder="parent@example.com"
          />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Phone Number *</label>
          <input
            type="text"
            required
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            placeholder="+92 303 1122334"
          />
        </div>
      </div>

      {isCreate && (
        <div>
          <label className="block font-bold text-slate-700 mb-1">Account Password</label>
          <input
            type="password"
            minLength={6}
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            placeholder="Leave blank for default: Parent@123"
          />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <label className="block font-bold text-slate-700 mb-1">Residential Address *</label>
          <input
            type="text"
            required
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            placeholder="e.g. Bhittai Abad, Ghotki"
          />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Account Status</label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block font-bold text-slate-700 mb-1.5">
          Link Enrolled Children ({formData.linkedStudentIds.length} selected)
        </label>
        <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1 bg-slate-50/50">
          {students.length === 0 ? (
            <p className="text-[11px] text-slate-400 p-2">No students available to link yet.</p>
          ) : (
            students.map((st) => {
              const sid = st._id || st.id;
              const checked = formData.linkedStudentIds.includes(sid);
              return (
                <label
                  key={sid}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors ${
                    checked ? 'bg-blue-50 border border-blue-200' : 'hover:bg-white'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleLinkedStudent(sid)}
                      className="rounded text-blue-600"
                    />
                    <span className="font-semibold text-slate-800">{st.name}</span>
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {st.class}{st.section ? `-${st.section}` : ''} • {st.studentId}
                  </span>
                </label>
              );
            })
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setIsAddModalOpen(false);
            setIsEditModalOpen(false);
          }}
          className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold shadow-xs"
        >
          {saving ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-xl font-bold text-slate-900">Parent Accounts Directory</h2>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                isCloudSynced
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {isCloudSynced ? <Cloud className="w-3 h-3" /> : <HardDrive className="w-3 h-3" />}
              {isCloudSynced ? 'MongoDB Cloud Synced' : 'Local Storage Mode'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage registered guardians, contact links, and multi-child student bindings
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => loadData()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl font-semibold text-xs text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
            title="Refresh from database"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Parent Account</span>
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by parent name, email, residence or child..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <Users className="w-4 h-4 text-blue-600" />
          <span>
            Showing <strong>{filteredParents.length}</strong> of <strong>{parents.length}</strong> Guardians
          </span>
        </div>
      </div>

      {loading ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200/80 text-center text-xs text-slate-500">
          Loading parent accounts...
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                  <th className="py-3.5 px-4">Guardian Name</th>
                  <th className="py-3.5 px-4">Contact Info</th>
                  <th className="py-3.5 px-4">Home Address</th>
                  <th className="py-3.5 px-4">Linked Children</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredParents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-500">
                      No parent accounts match your search.
                    </td>
                  </tr>
                ) : (
                  filteredParents.map((parent) => (
                    <tr key={parent.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-800">{parent.name}</td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-800">{parent.phone}</div>
                        <div className="text-[11px] text-slate-400">{parent.email}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                        {parent.address || '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1">
                          {parent.children.length > 0 ? (
                            parent.children.map((child, idx) => (
                              <span
                                key={idx}
                                className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[11px] font-semibold border border-blue-200"
                              >
                                {child}
                              </span>
                            ))
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">No children linked</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={parent.status === 'Active' ? 'success' : 'neutral'}>
                          {parent.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEdit(parent)}
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit Parent"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedParent(parent);
                              setIsDeleteDialogOpen(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Parent"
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
      )}

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Register New Parent Account"
      >
        {renderParentForm(handleSaveNew, 'Create Account', true)}
      </Modal>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Edit Parent: ${selectedParent?.name || ''}`}
      >
        {renderParentForm(handleSaveEdit, 'Update Parent', false)}
      </Modal>

      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Remove Parent Account"
        message={`Are you sure you want to remove ${selectedParent?.name}? Their linked children will lose family tracking access.`}
      />
    </div>
  );
};

export default ParentManagement;
