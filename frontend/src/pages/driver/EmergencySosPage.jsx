import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  Phone,
  MapPin,
  CheckCircle2,
  Cloud,
  HardDrive,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import { DEMO_ACTIVE_TRIP, DEMO_VANS } from '../../services/mockData';
import {
  LOCAL_DRIVER_SOS_KEY,
  LOCAL_DRIVER_TRIP_KEY,
  fetchDriverWorkspaceData,
  getId,
  readLocalJson,
  writeLocalJson,
} from '../../utils/driverHelpers';

export const EmergencySosPage = () => {
  const { user, token, authReady } = useAuth();

  const [loading, setLoading] = useState(true);
  const [isCloudSynced, setIsCloudSynced] = useState(false);
  const [sending, setSending] = useState(false);
  const [resolving, setResolving] = useState(false);

  const [driverProfile, setDriverProfile] = useState(user);
  const [van, setVan] = useState(DEMO_VANS[0]);
  const [trip, setTrip] = useState(DEMO_ACTIVE_TRIP);

  const [coords, setCoords] = useState({
    lat: DEMO_ACTIVE_TRIP.currentLocation.lat,
    lng: DEMO_ACTIVE_TRIP.currentLocation.lng,
  });
  const [reason, setReason] = useState('Engine Breakdown / Mechanical Failure');
  const [note, setNote] = useState('');
  const [sosState, setSosState] = useState(() => readLocalJson(LOCAL_DRIVER_SOS_KEY, null));

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const data = await fetchDriverWorkspaceData(user);
        setIsCloudSynced(data.cloudSynced);
        setDriverProfile(data.driverProfile);
        setVan(data.van);
        setTrip(data.trip);

        if (data.trip?.currentLocation?.lat && data.trip?.currentLocation?.lng) {
          setCoords({
            lat: data.trip.currentLocation.lat,
            lng: data.trip.currentLocation.lng,
          });
        }

        if (data.trip?.emergencyAlert?.isTriggered) {
          setSosState({
            active: true,
            reason: data.trip.emergencyAlert.reason,
            coords: data.trip.emergencyAlert.coords || {
              lat: data.trip.currentLocation?.lat || 27.874,
              lng: data.trip.currentLocation?.lng || 69.2925,
            },
            timestamp: data.trip.emergencyAlert.timestamp,
          });
        } else if (data.cloudSynced) {
          setSosState(null);
          writeLocalJson(LOCAL_DRIVER_SOS_KEY, null);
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

  // Grab fresh device GPS coordinates if available
  const refreshGpsCoords = useCallback(() => {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
      },
      () => {
        // Keep fallback trip coordinates if geolocation is blocked
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }, []);

  useEffect(() => {
    refreshGpsCoords();
  }, [refreshGpsCoords]);

  const handleTriggerSOS = async (e) => {
    e.preventDefault();
    setSending(true);

    const tripId = getId(trip);
    const vanPlate = van?.registrationNumber || 'Assigned Van';
    const driverName = driverProfile?.name || 'Driver';
    const combinedReason = note.trim() ? `${reason} — ${note.trim()}` : reason;

    try {
      const socket = getSocket();
      if (socket && socket.connected) {
        socket.emit('driver_emergency_sos', {
          tripId: tripId || 'no_active_trip',
          vanPlate,
          driverName,
          reason: combinedReason,
          coords,
        });
      }

      if (isCloudSynced && tripId && !String(tripId).startsWith('trip_')) {
        const res = await api.post(`/trips/${tripId}/sos`, {
          reason,
          note,
          coords,
        });
        if (res.data?.data) {
          setTrip(res.data.data);
        }
      } else if (isCloudSynced) {
        await api.post('/notifications/sos', {
          reason,
          note,
          vanPlate,
          coords,
        });
      } else {
        const localTrip = {
          ...(trip || DEMO_ACTIVE_TRIP),
          emergencyAlert: {
            isTriggered: true,
            reason: combinedReason,
            timestamp: new Date().toISOString(),
            coords,
          },
        };
        setTrip(localTrip);
        writeLocalJson(LOCAL_DRIVER_TRIP_KEY, localTrip);
      }

      const activeAlert = {
        active: true,
        reason: combinedReason,
        coords,
        timestamp: new Date().toISOString(),
      };
      setSosState(activeAlert);
      writeLocalJson(LOCAL_DRIVER_SOS_KEY, activeAlert);
      toast.error('Emergency SOS alert transmitted to Admin Dispatch!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to transmit SOS alert.');
    } finally {
      setSending(false);
    }
  };

  const handleResolveSOS = async () => {
    setResolving(true);
    const tripId = getId(trip);

    try {
      if (isCloudSynced && tripId && !String(tripId).startsWith('trip_')) {
        const res = await api.put(`/trips/${tripId}/sos/resolve`);
        if (res.data?.data) {
          setTrip(res.data.data);
        }
      } else if (!isCloudSynced && trip) {
        const clearedTrip = {
          ...trip,
          emergencyAlert: { ...(trip.emergencyAlert || {}), isTriggered: false },
        };
        setTrip(clearedTrip);
        writeLocalJson(LOCAL_DRIVER_TRIP_KEY, clearedTrip);
      }

      setSosState(null);
      writeLocalJson(LOCAL_DRIVER_SOS_KEY, null);
      setNote('');
      toast.success('Emergency SOS status cleared.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not clear SOS state.');
    } finally {
      setResolving(false);
    }
  };

  const isSosActive = Boolean(sosState?.active || trip?.emergencyAlert?.isTriggered);
  const displayCoords = sosState?.coords || coords;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-3xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto border-2 border-rose-200 shadow-md">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="flex items-center justify-center gap-2">
          <h2 className="text-2xl font-black text-rose-700 tracking-tight">Emergency SOS Dispatch</h2>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
              isCloudSynced
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            {isCloudSynced ? <Cloud className="w-3 h-3" /> : <HardDrive className="w-3 h-3" />}
            {isCloudSynced ? 'Live Dispatch' : 'Local Mode'}
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Immediately alert school administration & live radar with your exact GPS telemetry coordinates.
        </p>
      </div>

      {isSosActive ? (
        <div className="bg-white p-8 rounded-3xl border border-rose-200 shadow-xl text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">SOS Distress Signal Active!</h3>
          <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto">
            Jeejal Aman School Transport Dispatch has been alerted for{' '}
            <strong>{van?.registrationNumber || 'Assigned Van'}</strong> at coordinates{' '}
            <strong className="font-mono">
              ({Number(displayCoords.lat).toFixed(4)}° N, {Number(displayCoords.lng).toFixed(4)}° E)
            </strong>
            .
          </p>
          {(sosState?.reason || trip?.emergencyAlert?.reason) && (
            <div className="p-3 bg-rose-50 rounded-2xl border border-rose-200 text-xs text-rose-800 font-semibold">
              Reported: {sosState?.reason || trip?.emergencyAlert?.reason}
            </div>
          )}
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-700 font-semibold flex items-center justify-center gap-2">
            <Phone className="w-4 h-4 text-blue-600" />
            <span>
              Emergency Hotline:{' '}
              <a href="tel:+923001234567" className="text-blue-600 font-bold underline">
                +92 300 1234567
              </a>
            </span>
          </div>
          <button
            onClick={handleResolveSOS}
            disabled={resolving}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {resolving ? 'Clearing...' : 'Mark Incident Resolved / Clear SOS'}
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleTriggerSOS}
          className="bg-white p-6 sm:p-8 rounded-3xl border border-rose-100 shadow-xl space-y-5"
        >
          <div className="p-3.5 bg-rose-50 rounded-2xl border border-rose-200 text-xs text-rose-800 space-y-1">
            <div className="flex items-center gap-2 font-bold">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>Critical Action Confirmation</span>
            </div>
            <p className="text-[11px] text-rose-700">
              Triggering this alert immediately notifies the Admin Dashboard, broadcasts via Socket.IO radar, and records an emergency GPS snapshot.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Distress Reason</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-600 bg-white font-medium"
              >
                <option value="Engine Breakdown / Mechanical Failure">
                  Engine Breakdown / Mechanical Failure
                </option>
                <option value="Flat Tire / Wheel Obstruction">Flat Tire / Wheel Obstruction</option>
                <option value="Severe Traffic Blockade / Road Closure">
                  Severe Traffic Blockade / Road Closure
                </option>
                <option value="Medical Emergency on Board">Medical Emergency on Board</option>
                <option value="Minor Collision / Road Accident">Minor Collision / Road Accident</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Optional Situation Details
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Describe nearest landmark, number of students onboard, or assistance needed..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-600"
              />
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-600">
              <span>
                Vehicle: <strong>{van?.registrationNumber || 'Assigned Van'}</strong> ({driverProfile?.name || 'Driver'})
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono">
                <MapPin className="w-3.5 h-3.5 text-rose-600" />
                <strong>
                  {Number(coords.lat).toFixed(4)}° N, {Number(coords.lng).toFixed(4)}° E
                </strong>
                <button
                  type="button"
                  onClick={refreshGpsCoords}
                  disabled={loading}
                  title="Refresh GPS"
                  className="ml-1 text-blue-600 hover:text-blue-700"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={sending}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-white bg-rose-600 hover:bg-rose-700 shadow-md shadow-rose-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <ShieldAlert className="w-5 h-5" />
            <span>{sending ? 'Transmitting Distress Signal...' : 'TRIGGER EMERGENCY SOS NOW'}</span>
          </button>
        </form>
      )}
    </div>
  );
};

export default EmergencySosPage;
