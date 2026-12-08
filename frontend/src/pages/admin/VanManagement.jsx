import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, Edit2, Trash2, RefreshCw, Cloud, HardDrive, Car
} from 'lucide-react';
import { toast } from 'sonner';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { DEMO_VANS, DEMO_DRIVERS, DEMO_ROUTES } from '../../services/mockData';

const LOCAL_VANS_KEY = 'school_van_vans_v1';

const normalizeVan = (v) => {
  const driverId = typeof v.driverId === 'object' && v.driverId !== null ? v.driverId._id : (v.driverId || '');
  const driverName =
    (typeof v.driverId === 'object' && v.driverId !== null ? v.driverId.name : '') ||
    v.driverName ||
    'Unassigned';
  const routeId = typeof v.routeId === 'object' && v.routeId !== null ? v.routeId._id : (v.routeId || '');
  const routeName =
    (typeof v.routeId === 'object' && v.routeId !== null ? v.routeId.routeName : '') ||
    v.routeName ||
    'Unassigned';

  return {
    ...v,
    id: v._id || v.id,
    registrationNumber: (v.registrationNumber || '').toUpperCase(),
    model: v.model || '',
    capacity: Number(v.capacity || 16),
    driverId,
    driverName,
    routeId,
    routeName,
    status: v.status || 'active',
    fuelLevel: v.fuelLevel || '85%',
    lastMaintenance: v.lastMaintenance || '2026-11-15',
    insuranceExpiry: v.insuranceExpiry || '2027-06-30',
  };
};

const getStoredLocalVans = () => {
  try {
    const raw = localStorage.getItem(LOCAL_VANS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(normalizeVan);
    }
  } catch (err) {
    console.warn('Could not read local vans cache:', err);
  }
  return DEMO_VANS.map(normalizeVan);
};

const saveStoredLocalVans = (list) => {
  try {
    localStorage.setItem(LOCAL_VANS_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn('Could not write local vans cache:', err);
  }
};

const STATUS_BADGE = {
  active: { variant: 'success', label: 'IN SERVICE' },
  maintenance: { variant: 'warning', label: 'MAINTENANCE' },
  inactive: { variant: 'neutral', label: 'INACTIVE' },
};

export const VanManagement = () => {
  const { token, authReady } = useAuth();
  const [vans, setVans] = useState([]);
  const [drivers, setDrivers] = useState(DEMO_DRIVERS);
  const [routes, setRoutes] = useState(DEMO_ROUTES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isCloudSynced, setIsCloudSynced] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedVan, setSelectedVan] = useState(null);

  const [formData, setFormData] = useState({
    registrationNumber: '',
    model: '',
    capacity: 22,
    driverId: '',
    driverName: 'Unassigned',
    routeId: '',
    routeName: 'Unassigned',
    status: 'active',
    fuelLevel: '90%',
    lastMaintenance: '2026-11-20',
    insuranceExpiry: '2027-08-30',
  });

  const loadData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [vansRes, driversRes, routesRes] = await Promise.allSettled([
        api.get('/vans'),
        api.get('/drivers'),
        api.get('/routes'),
      ]);

      if (driversRes.status === 'fulfilled' && Array.isArray(driversRes.value.data?.data)) {
        setDrivers(
          driversRes.value.data.data.map((d) => ({ ...d, id: d._id || d.id }))
        );
      }

      if (routesRes.status === 'fulfilled' && Array.isArray(routesRes.value.data?.data)) {
        setRoutes(
          routesRes.value.data.data.map((r) => ({ ...r, id: r._id || r.id }))
        );
      }

      if (vansRes.status === 'fulfilled' && Array.isArray(vansRes.value.data?.data)) {
        setVans(vansRes.value.data.data.map(normalizeVan));
        setIsCloudSynced(true);
      } else {
        setVans(getStoredLocalVans());
        setIsCloudSynced(false);
      }
    } catch {
      setVans(getStoredLocalVans());
      setIsCloudSynced(false);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    loadData();
  }, [authReady, token, loadData]);

  const filteredVans = vans.filter((v) => {
    const q = searchQuery.toLowerCase();
    return (
      v.registrationNumber.toLowerCase().includes(q) ||
      v.model.toLowerCase().includes(q) ||
      (v.driverName || '').toLowerCase().includes(q) ||
      (v.routeName || '').toLowerCase().includes(q)
    );
  });

  const handleOpenAdd = () => {
    setFormData({
      registrationNumber: '',
      model: 'Toyota HiAce Commuter (22 Seater)',
      capacity: 22,
      driverId: '',
      driverName: 'Unassigned',
      routeId: '',
      routeName: 'Unassigned',
      status: 'active',
      fuelLevel: '95%',
      lastMaintenance: new Date().toISOString().split('T')[0],
      insuranceExpiry: '2027-08-30',
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (van) => {
    setSelectedVan(van);
    setFormData({
      registrationNumber: van.registrationNumber,
      model: van.model,
      capacity: van.capacity,
      driverId: van.driverId || '',
      driverName: van.driverName || 'Unassigned',
      routeId: van.routeId || '',
      routeName: van.routeName || 'Unassigned',
      status: van.status || 'active',
      fuelLevel: van.fuelLevel || '85%',
      lastMaintenance: van.lastMaintenance || '2026-11-15',
      insuranceExpiry: van.insuranceExpiry || '2027-06-30',
    });
    setIsEditModalOpen(true);
  };

  const handleDriverChange = (driverId) => {
    const found = drivers.find((d) => (d._id || d.id) === driverId);
    setFormData((prev) => ({
      ...prev,
      driverId,
      driverName: found ? found.name : 'Unassigned',
    }));
  };

  const handleRouteChange = (routeId) => {
    const found = routes.find((r) => (r._id || r.id) === routeId);
    setFormData((prev) => ({
      ...prev,
      routeId,
      routeName: found ? found.routeName : 'Unassigned',
    }));
  };

  const buildPayload = () => ({
    registrationNumber: formData.registrationNumber.trim().toUpperCase(),
    model: formData.model.trim(),
    capacity: Number(formData.capacity) || 16,
    driverId: formData.driverId || '',
    driverName: formData.driverName || 'Unassigned',
    routeId: formData.routeId || '',
    routeName: formData.routeName || 'Unassigned',
    status: formData.status,
    fuelLevel: formData.fuelLevel.trim() || '85%',
    lastMaintenance: formData.lastMaintenance,
    insuranceExpiry: formData.insuranceExpiry,
  });

  const handleSaveNew = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = buildPayload();

    try {
      const res = await api.post('/vans', payload);
      const created = normalizeVan(res.data.data);
      setVans((prev) => [created, ...prev]);
      setIsCloudSynced(true);
      toast.success(`Van "${created.registrationNumber}" added to fleet!`);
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

      const localVan = normalizeVan({
        ...payload,
        id: `van_${Date.now()}`,
      });
      const updated = [localVan, ...vans];
      setVans(updated);
      saveStoredLocalVans(updated);
      setIsCloudSynced(false);
      toast.success(`Van "${localVan.registrationNumber}" saved locally (offline mode).`);
      setIsAddModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!selectedVan) return;
    setSaving(true);
    const targetId = selectedVan._id || selectedVan.id;
    const payload = buildPayload();

    try {
      const res = await api.put(`/vans/${targetId}`, payload);
      const updatedVan = normalizeVan(res.data.data);
      setVans((prev) =>
        prev.map((v) => ((v._id || v.id) === targetId ? updatedVan : v))
      );
      setIsCloudSynced(true);
      toast.success(`Van "${updatedVan.registrationNumber}" updated!`);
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

      const updatedList = vans.map((v) =>
        (v._id || v.id) === targetId ? normalizeVan({ ...v, ...payload }) : v
      );
      setVans(updatedList);
      saveStoredLocalVans(updatedList);
      toast.success('Van updated locally.');
      setIsEditModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedVan) return;
    const targetId = selectedVan._id || selectedVan.id;

    try {
      await api.delete(`/vans/${targetId}`);
      setVans((prev) => prev.filter((v) => (v._id || v.id) !== targetId));
      toast.success(`Van "${selectedVan.registrationNumber}" retired from database.`);
    } catch (err) {
      const isNetworkOrAuth = !err.response || err.response.status === 401 || err.response.status === 403;
      if (!isNetworkOrAuth && err.response?.data?.message) {
        toast.error(err.response.data.message);
        setIsDeleteDialogOpen(false);
        return;
      }
      const updatedList = vans.filter((v) => (v._id || v.id) !== targetId);
      setVans(updatedList);
      saveStoredLocalVans(updatedList);
      toast.success(`Van "${selectedVan.registrationNumber}" retired locally.`);
    }
    setIsDeleteDialogOpen(false);
  };

  const renderVanForm = (onSubmit, submitLabel) => (
    <form onSubmit={onSubmit} className="space-y-4 text-xs">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block font-bold text-slate-700 mb-1">Registration Plate # *</label>
          <input
            type="text"
            required
            placeholder="e.g. GS-2024-GHOTKI"
            value={formData.registrationNumber}
            onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 uppercase focus:outline-none focus:border-blue-600"
          />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Service Status</label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
          >
            <option value="active">In Service (Active)</option>
            <option value="maintenance">Maintenance</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <label className="block font-bold text-slate-700 mb-1">Make & Model *</label>
          <input
            type="text"
            required
            value={formData.model}
            onChange={(e) => setFormData({ ...formData, model: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
          />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Capacity (Seats) *</label>
          <input
            type="number"
            min={4}
            max={60}
            required
            value={formData.capacity}
            onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value, 10) || 16 })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block font-bold text-slate-700 mb-1">Assigned Driver</label>
          <select
            value={formData.driverId}
            onChange={(e) => handleDriverChange(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
          >
            <option value="">Unassigned</option>
            {drivers.map((d) => {
              const did = d._id || d.id;
              return (
                <option key={did} value={did}>
                  {d.name}
                </option>
              );
            })}
          </select>
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Assigned Route</label>
          <select
            value={formData.routeId}
            onChange={(e) => handleRouteChange(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
          >
            <option value="">Unassigned</option>
            {routes.map((r) => {
              const rid = r._id || r.id;
              return (
                <option key={rid} value={rid}>
                  {r.routeName}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block font-bold text-slate-700 mb-1">Fuel Level</label>
          <input
            type="text"
            value={formData.fuelLevel}
            onChange={(e) => setFormData({ ...formData, fuelLevel: e.target.value })}
            placeholder="e.g. 90%"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
          />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Last Maintenance</label>
          <input
            type="date"
            value={formData.lastMaintenance}
            onChange={(e) => setFormData({ ...formData, lastMaintenance: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
          />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Insurance Expiry</label>
          <input
            type="date"
            value={formData.insuranceExpiry}
            onChange={(e) => setFormData({ ...formData, insuranceExpiry: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
          />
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
            <h2 className="text-xl font-bold text-slate-900">School Van Fleet</h2>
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
            Manage vehicles, seating capacity, maintenance certificates, and driver/route bindings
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
            <span>Add New Van</span>
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by plate, model, driver, or route..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <Car className="w-4 h-4 text-blue-600" />
          <span>
            Showing <strong>{filteredVans.length}</strong> of <strong>{vans.length}</strong> Fleet Vehicles
          </span>
        </div>
      </div>

      {loading ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200/80 text-center text-xs text-slate-500">
          Loading school van fleet...
        </div>
      ) : filteredVans.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200/80 text-center text-xs text-slate-500">
          No fleet vehicles match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredVans.map((van) => {
            const badgeCfg = STATUS_BADGE[van.status] || STATUS_BADGE.active;
            return (
              <div
                key={van.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-sm font-black text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                      {van.registrationNumber}
                    </span>
                    <h4 className="text-base font-bold text-slate-900 mt-2">{van.model}</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={badgeCfg.variant}>{badgeCfg.label}</Badge>
                    <button
                      onClick={() => handleOpenEdit(van)}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit Van"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 py-2 text-xs border-y border-slate-100">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Passenger Capacity:</span>
                    <span className="font-bold text-slate-800">{van.capacity} Seats</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Fuel Status:</span>
                    <span className="font-bold text-emerald-600">{van.fuelLevel}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Assigned Driver:</span>
                    <span className="font-bold text-slate-800">{van.driverName || 'Unassigned'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Active Route:</span>
                    <span className="font-medium text-slate-700 truncate block">
                      {van.routeName || 'Unassigned'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <div className="flex items-center gap-4">
                    <span>
                      Maint: <strong>{van.lastMaintenance}</strong>
                    </span>
                    <span>
                      Insurance: <strong>{van.insuranceExpiry}</strong>
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedVan(van);
                      setIsDeleteDialogOpen(true);
                    }}
                    className="inline-flex items-center gap-1 text-rose-600 hover:underline font-bold"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Retire Van</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Fleet Vehicle"
      >
        {renderVanForm(handleSaveNew, 'Save Vehicle')}
      </Modal>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Edit Van: ${selectedVan?.registrationNumber || ''}`}
      >
        {renderVanForm(handleSaveEdit, 'Update Vehicle')}
      </Modal>

      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Retire School Van"
        message={`Are you sure you want to decommission ${selectedVan?.registrationNumber}?`}
      />
    </div>
  );
};

export default VanManagement;
