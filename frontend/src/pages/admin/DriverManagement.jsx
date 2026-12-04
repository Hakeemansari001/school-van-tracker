import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, Search, Edit2, Trash2, Phone, 
  Mail, Award, RefreshCw, Cloud, HardDrive
} from 'lucide-react';
import { toast } from 'sonner';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { DEMO_DRIVERS, DEMO_VANS } from '../../services/mockData';

const LOCAL_DRIVERS_KEY = 'school_van_drivers_v1';

const normalizeDriver = (d) => ({
  ...d,
  id: d._id || d.id,
  name: d.name || '',
  email: d.email || '',
  phone: d.phone || '',
  licenseNumber: d.licenseNumber || 'N/A',
  assignedVanId: typeof d.assignedVanId === 'object' && d.assignedVanId !== null ? d.assignedVanId._id : (d.assignedVanId || ''),
  assignedVan:
    d.assignedVan ||
    (typeof d.assignedVanId === 'object' && d.assignedVanId !== null ? d.assignedVanId.registrationNumber : '') ||
    'Unassigned',
  status: d.status || (d.isActive === false ? 'Inactive' : 'Active'),
  rating: d.rating ?? 4.9,
  avatar:
    d.avatar ||
    d.profileImage ||
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
});

const getStoredLocalDrivers = () => {
  try {
    const raw = localStorage.getItem(LOCAL_DRIVERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(normalizeDriver);
    }
  } catch (err) {
    console.warn('Could not read local drivers cache:', err);
  }
  return DEMO_DRIVERS.map(normalizeDriver);
};

const saveStoredLocalDrivers = (list) => {
  try {
    localStorage.setItem(LOCAL_DRIVERS_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn('Could not write local drivers cache:', err);
  }
};

export const DriverManagement = () => {
  const { token, authReady } = useAuth();
  const [drivers, setDrivers] = useState([]);
  const [vans, setVans] = useState(DEMO_VANS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isCloudSynced, setIsCloudSynced] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    licenseNumber: '',
    assignedVanId: '',
    assignedVan: '',
    status: 'Active',
    rating: 4.9
  });

  const loadData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [driversRes, vansRes] = await Promise.allSettled([
        api.get('/drivers'),
        api.get('/vans'),
      ]);

      if (vansRes.status === 'fulfilled' && Array.isArray(vansRes.value.data?.data)) {
        setVans(vansRes.value.data.data);
      }

      if (driversRes.status === 'fulfilled' && Array.isArray(driversRes.value.data?.data)) {
        setDrivers(driversRes.value.data.data.map(normalizeDriver));
        setIsCloudSynced(true);
      } else {
        setDrivers(getStoredLocalDrivers());
        setIsCloudSynced(false);
      }
    } catch {
      setDrivers(getStoredLocalDrivers());
      setIsCloudSynced(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    loadData();
  }, [loadData, authReady, token]);

  const filteredDrivers = drivers.filter((d) =>
    (d.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (d.licenseNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (d.assignedVan || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenAdd = () => {
    const defaultVan = vans[0] || {};
    setSelectedDriver(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      phone: '',
      licenseNumber: 'DL-GHK-99214',
      assignedVanId: defaultVan._id || defaultVan.id || '',
      assignedVan: defaultVan.registrationNumber || 'Unassigned',
      status: 'Active',
      rating: 5.0
    });
    setIsEditModalOpen(false);
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (driver) => {
    const normalized = normalizeDriver(driver);
    setSelectedDriver(normalized);
    setFormData({
      name: normalized.name,
      email: normalized.email,
      password: '',
      phone: normalized.phone,
      licenseNumber: normalized.licenseNumber,
      assignedVanId: normalized.assignedVanId,
      assignedVan: normalized.assignedVan,
      status: normalized.status,
      rating: normalized.rating,
    });
    setIsAddModalOpen(false);
    setIsEditModalOpen(true);
  };

  const handleOpenDelete = (driver) => {
    setSelectedDriver(normalizeDriver(driver));
    setIsDeleteDialogOpen(true);
  };

  const handleVanSelect = (selectedPlate) => {
    if (selectedPlate === 'Unassigned') {
      setFormData((prev) => ({
        ...prev,
        assignedVan: 'Unassigned',
        assignedVanId: '',
      }));
      return;
    }
    const found = vans.find((v) => v.registrationNumber === selectedPlate);
    setFormData((prev) => ({
      ...prev,
      assignedVan: selectedPlate,
      assignedVanId: found ? (found._id || found.id || '') : '',
    }));
  };

  const handleSaveDriver = async (e) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      licenseNumber: formData.licenseNumber.trim(),
      assignedVan: formData.assignedVan || 'Unassigned',
      assignedVanId: formData.assignedVanId || null,
      status: formData.status || 'Active',
      rating: Number(formData.rating) || 4.9,
    };

    if (!isEditModalOpen && formData.password.trim()) {
      payload.password = formData.password.trim();
    }

    try {
      if (isCloudSynced) {
        if (isEditModalOpen && selectedDriver) {
          const res = await api.put(`/drivers/${selectedDriver.id}`, payload);
          const updated = normalizeDriver(res.data.data);
          setDrivers((prev) => prev.map((d) => (d.id === selectedDriver.id ? updated : d)));
          toast.success(`${updated.name} updated in database!`);
          setIsEditModalOpen(false);
          loadData({ silent: true });
        } else {
          const res = await api.post('/drivers', payload);
          const created = normalizeDriver(res.data.data);
          setDrivers((prev) => [...prev, created]);
          toast.success(`${created.name} registered and saved to database!`);
          setIsAddModalOpen(false);
          loadData({ silent: true });
        }
      } else {
        if (isEditModalOpen && selectedDriver) {
          const updatedList = drivers.map((d) =>
            d.id === selectedDriver.id ? normalizeDriver({ ...d, ...payload }) : d
          );
          setDrivers(updatedList);
          saveStoredLocalDrivers(updatedList);
          toast.success(`${payload.name} updated (Local Mode)`);
          setIsEditModalOpen(false);
        } else {
          const newDriver = normalizeDriver({
            ...payload,
            id: `usr_driver_${Date.now()}`,
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'
          });
          const updatedList = [...drivers, newDriver];
          setDrivers(updatedList);
          saveStoredLocalDrivers(updatedList);
          toast.success(`${payload.name} added (Saved Locally)`);
          setIsAddModalOpen(false);
        }
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || 'Failed to save driver record.';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedDriver) return;
    try {
      if (isCloudSynced) {
        await api.delete(`/drivers/${selectedDriver.id}`);
        setDrivers((prev) => prev.filter((d) => d.id !== selectedDriver.id));
        toast.success(`${selectedDriver.name} deleted from database.`);
      } else {
        const updatedList = drivers.filter((d) => d.id !== selectedDriver.id);
        setDrivers(updatedList);
        saveStoredLocalDrivers(updatedList);
        toast.success(`${selectedDriver.name} removed (Local Mode).`);
      }
      setIsDeleteDialogOpen(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete driver.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-xl font-bold text-slate-900">Van Driver Roster</h2>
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
          <p className="text-xs text-slate-500 mt-0.5">Manage licensed school van drivers, vehicle links, and contact channels</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadData()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl font-bold text-xs text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
            title="Refresh Drivers"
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
            <span>Add New Driver</span>
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by driver name or license..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
          />
        </div>
        <div className="text-xs text-slate-500 font-medium">
          Total Registered: <strong>{drivers.length}</strong> drivers
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-xs text-slate-400 shadow-xs">
          Loading driver records...
        </div>
      ) : filteredDrivers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-xs text-slate-400 shadow-xs">
          No drivers found matching your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDrivers.map((driver) => (
            <div key={driver.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={driver.avatar}
                    alt={driver.name}
                    className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-xs"
                  />
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{driver.name}</h4>
                    <p className="text-[11px] text-slate-500 font-mono">{driver.licenseNumber}</p>
                  </div>
                </div>
                <Badge variant={driver.status === 'Active' ? 'success' : 'warning'}>{driver.status}</Badge>
              </div>

              <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>{driver.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span className="truncate">{driver.email}</span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-slate-500">Assigned Van:</span>
                  <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {driver.assignedVan}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
                  <Award className="w-4 h-4" />
                  <span>{driver.rating} Rating</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(driver)}
                    className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit Driver"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenDelete(driver)}
                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Delete Driver"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={isAddModalOpen || isEditModalOpen}
        onClose={() => { if (!saving) { setIsAddModalOpen(false); setIsEditModalOpen(false); } }}
        title={isEditModalOpen ? "Edit Driver Details" : "Register New Van Driver"}
      >
        <form onSubmit={handleSaveDriver} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Full Driver Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              placeholder="e.g. John Miller"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Commercial License #</label>
              <input
                type="text"
                required
                value={formData.licenseNumber}
                onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Assign Van</label>
              <select
                value={formData.assignedVan || 'Unassigned'}
                onChange={(e) => handleVanSelect(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600 bg-white"
              >
                <option value="Unassigned">Unassigned</option>
                {vans.map((v) => (
                  <option key={v._id || v.id} value={v.registrationNumber}>
                    {v.registrationNumber}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!isEditModalOpen ? (
            <div>
              <label className="block font-bold text-slate-700 mb-1">Account Password (Optional)</label>
              <input
                type="password"
                minLength={6}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                placeholder="Leave blank for default: Driver@123"
              />
            </div>
          ) : (
            <div>
              <label className="block font-bold text-slate-700 mb-1">Driver Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600 bg-white"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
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
              {saving ? 'Saving...' : (isEditModalOpen ? "Save Driver" : "Register Driver")}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Unregister Driver"
        message={`Are you sure you want to remove driver ${selectedDriver?.name}? Their assigned vehicle will become unstaffed.`}
      />
    </div>
  );
};

export default DriverManagement;
