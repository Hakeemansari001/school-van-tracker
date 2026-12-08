import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, MapPin, Navigation, Edit2, Trash2, RefreshCw, Cloud, HardDrive, X
} from 'lucide-react';
import { toast } from 'sonner';
import { DEMO_ROUTES, DEMO_VANS, DEMO_DRIVERS } from '../../services/mockData';
import LiveMap from '../../components/maps/LiveMap';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const LOCAL_ROUTES_KEY = 'school_van_routes_v1';
const DEFAULT_SCHOOL = {
  name: 'Jeejal Aman Public Higher Secondary School (Bhittai Abad Ghotki)',
  lat: 27.84176,
  lng: 69.268575,
};

const normalizeRoute = (r) => {
  const schoolLoc = r.schoolLocation || DEFAULT_SCHOOL;
  const stops = Array.isArray(r.pickupPoints) ? r.pickupPoints : [];
  const pathCoords =
    Array.isArray(r.pathCoordinates) && r.pathCoordinates.length > 0
      ? r.pathCoordinates
      : [
          ...stops.map((pt) => [Number(pt.lat), Number(pt.lng)]),
          [Number(schoolLoc.lat), Number(schoolLoc.lng)],
        ];

  const assignedVanId =
    typeof r.assignedVan === 'object' && r.assignedVan !== null
      ? r.assignedVan._id
      : r.assignedVan || r.vanId || '';
  const assignedVanPlate =
    (typeof r.assignedVan === 'object' && r.assignedVan !== null
      ? r.assignedVan.registrationNumber
      : '') || 'Unassigned';

  const assignedDriverId =
    typeof r.assignedDriver === 'object' && r.assignedDriver !== null
      ? r.assignedDriver._id
      : r.assignedDriver || r.driverId || '';
  const assignedDriverName =
    (typeof r.assignedDriver === 'object' && r.assignedDriver !== null
      ? r.assignedDriver.name
      : '') || 'Unassigned';

  return {
    ...r,
    id: r._id || r.id,
    routeName: r.routeName || '',
    totalDistance: r.totalDistance || '8.4 km',
    estimatedDuration: r.estimatedDuration || '25 mins',
    schoolLocation: {
      name: schoolLoc.name || DEFAULT_SCHOOL.name,
      lat: Number(schoolLoc.lat ?? DEFAULT_SCHOOL.lat),
      lng: Number(schoolLoc.lng ?? DEFAULT_SCHOOL.lng),
    },
    pickupPoints: stops.map((pt) => ({
      name: pt.name || '',
      lat: Number(pt.lat ?? 27.8485),
      lng: Number(pt.lng ?? 69.2735),
      time: pt.time || '07:15 AM',
      students: Array.isArray(pt.students) ? pt.students : [],
      completed: Boolean(pt.completed),
    })),
    pathCoordinates: pathCoords,
    assignedVanId,
    assignedVanPlate,
    assignedDriverId,
    assignedDriverName,
  };
};

const getStoredLocalRoutes = () => {
  try {
    const raw = localStorage.getItem(LOCAL_ROUTES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed.map(normalizeRoute);
    }
  } catch (err) {
    console.warn('Could not read local routes cache:', err);
  }
  return DEMO_ROUTES.map(normalizeRoute);
};

const saveStoredLocalRoutes = (list) => {
  try {
    localStorage.setItem(LOCAL_ROUTES_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn('Could not write local routes cache:', err);
  }
};

const emptyStop = () => ({
  name: '',
  lat: 27.855,
  lng: 69.278,
  time: '07:20 AM',
  studentsText: '',
});

export const RouteManagement = () => {
  const { token, authReady } = useAuth();
  const [routes, setRoutes] = useState([]);
  const [vans, setVans] = useState(DEMO_VANS);
  const [drivers, setDrivers] = useState(DEMO_DRIVERS);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isCloudSynced, setIsCloudSynced] = useState(false);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState(null);

  const [formData, setFormData] = useState({
    routeName: '',
    totalDistance: '8.4 km',
    estimatedDuration: '25 mins',
    assignedVan: '',
    assignedDriver: '',
    schoolName: DEFAULT_SCHOOL.name,
    schoolLat: DEFAULT_SCHOOL.lat,
    schoolLng: DEFAULT_SCHOOL.lng,
    stops: [emptyStop()],
  });

  const loadData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [routesRes, vansRes, driversRes] = await Promise.allSettled([
        api.get('/routes'),
        api.get('/vans'),
        api.get('/drivers'),
      ]);

      if (vansRes.status === 'fulfilled' && Array.isArray(vansRes.value.data?.data)) {
        setVans(vansRes.value.data.data.map((v) => ({ ...v, id: v._id || v.id })));
      }
      if (driversRes.status === 'fulfilled' && Array.isArray(driversRes.value.data?.data)) {
        setDrivers(driversRes.value.data.data.map((d) => ({ ...d, id: d._id || d.id })));
      }

      if (routesRes.status === 'fulfilled' && Array.isArray(routesRes.value.data?.data)) {
        const normalized = routesRes.value.data.data.map(normalizeRoute);
        setRoutes(normalized);
        setSelectedRouteId((prev) =>
          normalized.some((r) => r.id === prev) ? prev : normalized[0]?.id || null
        );
        setIsCloudSynced(true);
      } else {
        const local = getStoredLocalRoutes();
        setRoutes(local);
        setSelectedRouteId((prev) =>
          local.some((r) => r.id === prev) ? prev : local[0]?.id || null
        );
        setIsCloudSynced(false);
      }
    } catch {
      const local = getStoredLocalRoutes();
      setRoutes(local);
      setSelectedRouteId(local[0]?.id || null);
      setIsCloudSynced(false);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    loadData();
  }, [authReady, token, loadData]);

  const selectedRoute = routes.find((r) => r.id === selectedRouteId) || routes[0] || null;

  const handleOpenAdd = () => {
    setFormData({
      routeName: '',
      totalDistance: '10.5 km',
      estimatedDuration: '30 mins',
      assignedVan: '',
      assignedDriver: '',
      schoolName: DEFAULT_SCHOOL.name,
      schoolLat: DEFAULT_SCHOOL.lat,
      schoolLng: DEFAULT_SCHOOL.lng,
      stops: [
        {
          name: 'Stop 1: Bhittai Abad Chowk',
          lat: 27.8485,
          lng: 69.2735,
          time: '07:15 AM',
          studentsText: '',
        },
      ],
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (route, e) => {
    e?.stopPropagation();
    setEditingRoute(route);
    setFormData({
      routeName: route.routeName,
      totalDistance: route.totalDistance,
      estimatedDuration: route.estimatedDuration,
      assignedVan: route.assignedVanId || '',
      assignedDriver: route.assignedDriverId || '',
      schoolName: route.schoolLocation.name,
      schoolLat: route.schoolLocation.lat,
      schoolLng: route.schoolLocation.lng,
      stops:
        route.pickupPoints.length > 0
          ? route.pickupPoints.map((pt) => ({
              name: pt.name,
              lat: pt.lat,
              lng: pt.lng,
              time: pt.time,
              studentsText: (pt.students || []).join(', '),
            }))
          : [emptyStop()],
    });
    setIsEditModalOpen(true);
  };

  const updateStop = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      stops: prev.stops.map((st, idx) => (idx === index ? { ...st, [field]: value } : st)),
    }));
  };

  const addStopRow = () => {
    setFormData((prev) => ({
      ...prev,
      stops: [...prev.stops, emptyStop()],
    }));
  };

  const removeStopRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      stops: prev.stops.filter((_, idx) => idx !== index),
    }));
  };

  const buildRoutePayload = () => {
    const cleanStops = formData.stops
      .filter((s) => s.name.trim())
      .map((s) => ({
        name: s.name.trim(),
        lat: Number(s.lat) || DEFAULT_SCHOOL.lat,
        lng: Number(s.lng) || DEFAULT_SCHOOL.lng,
        time: s.time.trim() || '07:15 AM',
        students: s.studentsText
          .split(',')
          .map((n) => n.trim())
          .filter(Boolean),
      }));

    const schoolLocation = {
      name: formData.schoolName.trim() || DEFAULT_SCHOOL.name,
      lat: Number(formData.schoolLat) || DEFAULT_SCHOOL.lat,
      lng: Number(formData.schoolLng) || DEFAULT_SCHOOL.lng,
    };

    const pathCoordinates = [
      ...cleanStops.map((s) => [s.lat, s.lng]),
      [schoolLocation.lat, schoolLocation.lng],
    ];

    return {
      routeName: formData.routeName.trim(),
      totalDistance: formData.totalDistance.trim() || '8.4 km',
      estimatedDuration: formData.estimatedDuration.trim() || '25 mins',
      assignedVan: formData.assignedVan || '',
      assignedDriver: formData.assignedDriver || '',
      schoolLocation,
      pickupPoints: cleanStops,
      pathCoordinates,
    };
  };

  const handleSaveNew = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = buildRoutePayload();

    try {
      const res = await api.post('/routes', payload);
      const created = normalizeRoute(res.data.data);
      setRoutes((prev) => [created, ...prev]);
      setSelectedRouteId(created.id);
      setIsCloudSynced(true);
      toast.success(`Route "${created.routeName}" created in database!`);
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

      const vanObj = vans.find((v) => (v._id || v.id) === payload.assignedVan);
      const drvObj = drivers.find((d) => (d._id || d.id) === payload.assignedDriver);
      const localRoute = normalizeRoute({
        ...payload,
        id: `route_${Date.now()}`,
        assignedVan: vanObj ? { _id: vanObj.id, registrationNumber: vanObj.registrationNumber } : '',
        assignedDriver: drvObj ? { _id: drvObj.id, name: drvObj.name } : '',
      });
      const updated = [localRoute, ...routes];
      setRoutes(updated);
      setSelectedRouteId(localRoute.id);
      saveStoredLocalRoutes(updated);
      setIsCloudSynced(false);
      toast.success(`Route "${localRoute.routeName}" saved locally (offline mode).`);
      setIsAddModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingRoute) return;
    setSaving(true);
    const targetId = editingRoute._id || editingRoute.id;
    const payload = buildRoutePayload();

    try {
      const res = await api.put(`/routes/${targetId}`, payload);
      const updatedRoute = normalizeRoute(res.data.data);
      setRoutes((prev) =>
        prev.map((r) => ((r._id || r.id) === targetId ? updatedRoute : r))
      );
      setSelectedRouteId(updatedRoute.id);
      setIsCloudSynced(true);
      toast.success(`Route "${updatedRoute.routeName}" updated!`);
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

      const vanObj = vans.find((v) => (v._id || v.id) === payload.assignedVan);
      const drvObj = drivers.find((d) => (d._id || d.id) === payload.assignedDriver);
      const updatedList = routes.map((r) =>
        (r._id || r.id) === targetId
          ? normalizeRoute({
              ...r,
              ...payload,
              assignedVan: vanObj ? { _id: vanObj.id, registrationNumber: vanObj.registrationNumber } : '',
              assignedDriver: drvObj ? { _id: drvObj.id, name: drvObj.name } : '',
            })
          : r
      );
      setRoutes(updatedList);
      saveStoredLocalRoutes(updatedList);
      toast.success('Route updated locally.');
      setIsEditModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!editingRoute) return;
    const targetId = editingRoute._id || editingRoute.id;

    try {
      await api.delete(`/routes/${targetId}`);
      const remaining = routes.filter((r) => (r._id || r.id) !== targetId);
      setRoutes(remaining);
      if (selectedRouteId === targetId) setSelectedRouteId(remaining[0]?.id || null);
      toast.success(`Route "${editingRoute.routeName}" deleted.`);
    } catch (err) {
      const isNetworkOrAuth = !err.response || err.response.status === 401 || err.response.status === 403;
      if (!isNetworkOrAuth && err.response?.data?.message) {
        toast.error(err.response.data.message);
        setIsDeleteDialogOpen(false);
        return;
      }
      const remaining = routes.filter((r) => (r._id || r.id) !== targetId);
      setRoutes(remaining);
      saveStoredLocalRoutes(remaining);
      if (selectedRouteId === targetId) setSelectedRouteId(remaining[0]?.id || null);
      toast.success(`Route "${editingRoute.routeName}" deleted locally.`);
    }
    setIsDeleteDialogOpen(false);
  };

  const renderRouteForm = (onSubmit, submitLabel) => (
    <form onSubmit={onSubmit} className="space-y-4 text-xs">
      <div>
        <label className="block font-bold text-slate-700 mb-1">Route Name *</label>
        <input
          type="text"
          required
          value={formData.routeName}
          onChange={(e) => setFormData({ ...formData, routeName: e.target.value })}
          placeholder="e.g. Ghotki to Adilpur Morning Route"
          className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-bold text-slate-700 mb-1">Total Distance</label>
          <input
            type="text"
            value={formData.totalDistance}
            onChange={(e) => setFormData({ ...formData, totalDistance: e.target.value })}
            placeholder="e.g. 14.5 km"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
          />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Estimated Duration</label>
          <input
            type="text"
            value={formData.estimatedDuration}
            onChange={(e) => setFormData({ ...formData, estimatedDuration: e.target.value })}
            placeholder="e.g. 35 mins"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-bold text-slate-700 mb-1">Assigned Van</label>
          <select
            value={formData.assignedVan}
            onChange={(e) => setFormData({ ...formData, assignedVan: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
          >
            <option value="">Unassigned</option>
            {vans.map((v) => {
              const vid = v._id || v.id;
              return (
                <option key={vid} value={vid}>
                  {v.registrationNumber} — {v.model}
                </option>
              );
            })}
          </select>
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Assigned Driver</label>
          <select
            value={formData.assignedDriver}
            onChange={(e) => setFormData({ ...formData, assignedDriver: e.target.value })}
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
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="font-bold text-slate-700">Pickup Stops ({formData.stops.length})</label>
          <button
            type="button"
            onClick={addStopRow}
            className="text-blue-600 hover:underline font-bold text-[11px] inline-flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> Add Stop
          </button>
        </div>
        <div className="max-h-52 overflow-y-auto space-y-2.5 pr-1">
          {formData.stops.map((st, idx) => (
            <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-600 text-[11px]">Stop #{idx + 1}</span>
                {formData.stops.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeStopRow(idx)}
                    className="text-slate-400 hover:text-rose-600"
                    title="Remove stop"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={st.name}
                  onChange={(e) => updateStop(idx, 'name', e.target.value)}
                  placeholder="Stop Name"
                  className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                />
                <input
                  type="text"
                  value={st.time}
                  onChange={(e) => updateStop(idx, 'time', e.target.value)}
                  placeholder="07:20 AM"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="number"
                  step="any"
                  value={st.lat}
                  onChange={(e) => updateStop(idx, 'lat', e.target.value)}
                  placeholder="Lat"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                />
                <input
                  type="number"
                  step="any"
                  value={st.lng}
                  onChange={(e) => updateStop(idx, 'lng', e.target.value)}
                  placeholder="Lng"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                />
                <input
                  type="text"
                  value={st.studentsText}
                  onChange={(e) => updateStop(idx, 'studentsText', e.target.value)}
                  placeholder="Students (comma separated)"
                  className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          ))}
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
            <h2 className="text-xl font-bold text-slate-900">Transit Routes & Waypoint Stops</h2>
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
            Configure morning and afternoon pickup sequences, distance metrics, and van assignments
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
            <span>Create New Route</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200/80 text-center text-xs text-slate-500">
          Loading transit routes...
        </div>
      ) : routes.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200/80 text-center text-xs text-slate-500">
          No routes configured yet. Click "Create New Route" to add one.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Route List */}
          <div className="lg:col-span-5 space-y-4">
            {routes.map((r) => {
              const isSelected = selectedRoute?.id === r.id;
              return (
                <div
                  key={r.id}
                  onClick={() => setSelectedRouteId(r.id)}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/40 shadow-sm'
                      : 'border-slate-200/80 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-slate-900 text-sm">{r.routeName}</h4>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-[11px] font-bold text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded-md">
                        {r.estimatedDuration}
                      </span>
                      <button
                        onClick={(e) => handleOpenEdit(r, e)}
                        className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="Edit Route"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingRoute(r);
                          setIsDeleteDialogOpen(true);
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                        title="Delete Route"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-blue-600" />
                      <span>
                        <strong>{r.pickupPoints.length}</strong> Pickup Stops
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Navigation className="w-3.5 h-3.5 text-blue-600" />
                      <span>
                        Distance: <strong>{r.totalDistance}</strong> • Van:{' '}
                        <strong>{r.assignedVanPlate}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Driver: {r.assignedDriverName}</span>
                    <span className="font-semibold text-slate-800 truncate max-w-[180px]">
                      {r.schoolLocation.name}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Route Stops Preview & Map */}
          {selectedRoute && (
            <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm">Route Waypoint Visualizer</h3>
                <span className="text-xs font-semibold text-slate-500">{selectedRoute.routeName}</span>
              </div>

              <LiveMap
                vanPosition={
                  selectedRoute.pathCoordinates[0] || [
                    selectedRoute.schoolLocation.lat,
                    selectedRoute.schoolLocation.lng,
                  ]
                }
                schoolPosition={[selectedRoute.schoolLocation.lat, selectedRoute.schoolLocation.lng]}
                schoolName={selectedRoute.schoolLocation.name}
                pickupPoints={selectedRoute.pickupPoints}
                pathCoordinates={selectedRoute.pathCoordinates}
                vanPlate={selectedRoute.assignedVanPlate || 'GS-2024-GHOTKI'}
                driverName={selectedRoute.assignedDriverName || 'Assigned Driver'}
                height="380px"
              />

              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Pickup Stop Schedule
                </h4>
                <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
                  {selectedRoute.pickupPoints.length === 0 ? (
                    <div className="p-4 text-xs text-slate-500 text-center">
                      No pickup stops added to this route yet.
                    </div>
                  ) : (
                    selectedRoute.pickupPoints.map((pt, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <div>
                            <p className="font-bold text-slate-800">{pt.name}</p>
                            <p className="text-[11px] text-slate-500">
                              Students: {pt.students?.length ? pt.students.join(', ') : 'None listed'}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                          {pt.time}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create New Bus Route"
      >
        {renderRouteForm(handleSaveNew, 'Save Route Plan')}
      </Modal>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Edit Route: ${editingRoute?.routeName || ''}`}
      >
        {renderRouteForm(handleSaveEdit, 'Update Route')}
      </Modal>

      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Route"
        message={`Are you sure you want to delete "${editingRoute?.routeName}"?`}
      />
    </div>
  );
};

export default RouteManagement;
