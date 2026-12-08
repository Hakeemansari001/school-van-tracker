import React, { useState, useEffect, useCallback } from 'react';
import {
  Car,
  Fuel,
  Shield,
  Calendar,
  Wrench,
  CheckCircle2,
  RefreshCw,
  Cloud,
  HardDrive,
  Route as RouteIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import Badge from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { DEMO_ROUTES, DEMO_VANS } from '../../services/mockData';
import {
  LOCAL_DRIVER_INSPECTION_KEY,
  LOCAL_VANS_KEY,
  fetchDriverWorkspaceData,
  getId,
  getTodayLocalStr,
  readLocalJson,
  writeLocalJson,
} from '../../utils/driverHelpers';

const DEFAULT_CHECKLIST = [
  { id: 'tires', label: 'Tires & Wheel Pressure Verified', checked: true },
  { id: 'brakes', label: 'Brakes & Handbrake Tested', checked: true },
  { id: 'firstaid', label: 'First Aid Kit & Fire Extinguisher On Board', checked: true },
  { id: 'seatbelts', label: 'Passenger Seatbelts & Door Locks Checked', checked: true },
  { id: 'lights', label: 'Headlights, Indicators & Horn Operational', checked: true },
];

export const MyVanPage = () => {
  const { user, token, authReady } = useAuth();

  const [loading, setLoading] = useState(true);
  const [savingFuel, setSavingFuel] = useState(false);
  const [isCloudSynced, setIsCloudSynced] = useState(false);

  const [driverProfile, setDriverProfile] = useState(user);
  const [van, setVan] = useState(DEMO_VANS[0]);
  const [route, setRoute] = useState(DEMO_ROUTES[0]);
  const [studentsCount, setStudentsCount] = useState(0);

  const [fuelValue, setFuelValue] = useState(85);
  const [checklist, setChecklist] = useState(() => {
    const saved = readLocalJson(LOCAL_DRIVER_INSPECTION_KEY, null);
    if (saved && saved.date === getTodayLocalStr() && Array.isArray(saved.items)) {
      return saved.items;
    }
    return DEFAULT_CHECKLIST;
  });

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const data = await fetchDriverWorkspaceData(user);
        setIsCloudSynced(data.cloudSynced);
        setDriverProfile(data.driverProfile);
        setVan(data.van);
        setRoute(data.route);
        setStudentsCount(Array.isArray(data.students) ? data.students.length : 0);

        const parsedFuel = parseInt(String(data.van?.fuelLevel || '85'), 10);
        if (!Number.isNaN(parsedFuel)) {
          setFuelValue(Math.min(100, Math.max(0, parsedFuel)));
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

  const handleSaveFuel = async () => {
    const vanId = getId(van);
    const fuelStr = `${fuelValue}%`;
    setSavingFuel(true);

    try {
      if (isCloudSynced && vanId && !String(vanId).startsWith('van_')) {
        const res = await api.put(`/vans/${vanId}/driver-status`, { fuelLevel: fuelStr });
        if (res.data?.data) {
          setVan(res.data.data);
        } else {
          setVan((prev) => ({ ...prev, fuelLevel: fuelStr }));
        }
        toast.success(`Fuel level updated to ${fuelStr}`);
      } else {
        const updatedVan = { ...van, fuelLevel: fuelStr };
        setVan(updatedVan);
        const localVans = readLocalJson(LOCAL_VANS_KEY, DEMO_VANS);
        if (Array.isArray(localVans)) {
          writeLocalJson(
            LOCAL_VANS_KEY,
            localVans.map((v) => (getId(v) === vanId ? updatedVan : v))
          );
        }
        toast.success(`Fuel level updated to ${fuelStr} (Local Mode)`);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not update fuel level.');
    } finally {
      setSavingFuel(false);
    }
  };

  const toggleChecklistItem = (itemId) => {
    const next = checklist.map((item) =>
      item.id === itemId ? { ...item, checked: !item.checked } : item
    );
    setChecklist(next);
    writeLocalJson(LOCAL_DRIVER_INSPECTION_KEY, {
      date: getTodayLocalStr(),
      items: next,
    });
  };

  const allChecked = checklist.every((item) => item.checked);
  const statusVariant =
    van?.status === 'active' ? 'success' : van?.status === 'maintenance' ? 'warning' : 'danger';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">Assigned Vehicle Details</h2>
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
            Specifications, fuel status, safety certificate, and pre-trip inspection checklist
          </p>
        </div>

        <button
          onClick={() => loadData({ silent: true })}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Vehicle</span>
        </button>
      </div>

      {/* Main Vehicle Card */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <span className="font-mono text-sm font-black text-blue-700 bg-blue-50 px-3 py-1 rounded-xl border border-blue-200 inline-block">
              {van?.registrationNumber || 'UNASSIGNED'}
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 mt-2">
              {van?.model || 'School Van'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Assigned Driver: <strong className="text-slate-700">{driverProfile?.name || van?.driverName || 'Driver'}</strong>
              {route?.routeName && (
                <span className="ml-2 inline-flex items-center gap-1 text-blue-700 font-semibold">
                  • <RouteIcon className="w-3 h-3" /> {route.routeName}
                </span>
              )}
            </p>
          </div>
          <Badge variant={statusVariant} size="lg">
            {van?.status === 'maintenance'
              ? 'IN MAINTENANCE'
              : van?.status === 'inactive'
              ? 'INACTIVE'
              : 'ROADWORTHY & ACTIVE'}
          </Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-slate-400 flex items-center gap-1 mb-1">
              <Car className="w-3.5 h-3.5 text-blue-600" />
              Seating Load
            </span>
            <span className="text-lg font-bold text-slate-900">
              {studentsCount} / {van?.capacity || 18} Seats
            </span>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-slate-400 flex items-center gap-1 mb-1">
              <Fuel className="w-3.5 h-3.5 text-emerald-600" />
              Fuel Level
            </span>
            <span
              className={`text-lg font-bold ${
                fuelValue <= 25 ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {van?.fuelLevel || `${fuelValue}%`}
            </span>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-slate-400 flex items-center gap-1 mb-1">
              <Wrench className="w-3.5 h-3.5 text-amber-600" />
              Last Maintenance
            </span>
            <span className="text-sm font-bold text-slate-800">
              {van?.lastMaintenance || 'N/A'}
            </span>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-slate-400 flex items-center gap-1 mb-1">
              <Calendar className="w-3.5 h-3.5 text-indigo-600" />
              Insurance Expiry
            </span>
            <span className="text-sm font-bold text-slate-800">
              {van?.insuranceExpiry || 'N/A'}
            </span>
          </div>
        </div>

        {/* Fuel Update Control */}
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <Fuel className="w-4 h-4 text-emerald-600" />
              Update Current Fuel Gauge
            </span>
            <span className="font-mono font-bold text-slate-900">{fuelValue}%</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={fuelValue}
              onChange={(e) => setFuelValue(Number(e.target.value))}
              className="flex-1 accent-blue-600"
            />
            <button
              onClick={handleSaveFuel}
              disabled={savingFuel}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs disabled:opacity-60 shrink-0"
            >
              {savingFuel ? 'Saving...' : 'Save Fuel Level'}
            </button>
          </div>
        </div>

        {/* Interactive Pre-Trip Inspection Checklist */}
        <div className="p-5 bg-blue-50/50 rounded-2xl border border-blue-100 text-xs space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-blue-950 flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-600" />
              <span>Pre-Trip Safety Inspection ({getTodayLocalStr()})</span>
            </h4>
            <Badge variant={allChecked ? 'success' : 'warning'}>
              {allChecked ? 'ALL PASSED' : 'ITEMS PENDING'}
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {checklist.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleChecklistItem(item.id)}
                className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                  item.checked
                    ? 'bg-white border-emerald-200 text-slate-800'
                    : 'bg-white/70 border-slate-200 text-slate-500'
                }`}
              >
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${
                    item.checked ? 'text-emerald-600' : 'text-slate-300'
                  }`}
                />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyVanPage;
