import React, { useState } from 'react';
import { ShieldAlert, AlertTriangle, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { DEMO_ACTIVE_TRIP } from '../../services/mockData';

export const EmergencySosPage = () => {
  const [sosSent, setSosSent] = useState(false);
  const [reason, setReason] = useState('Engine Breakdown / Mechanical Failure');
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);

  const handleTriggerSOS = (e) => {
    e.preventDefault();
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setSosSent(true);
    }, 1200);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-3xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto border-2 border-rose-200 shadow-md">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-rose-700 tracking-tight">Emergency SOS Dispatch</h2>
        <p className="text-xs text-slate-500">
          Immediately alert the school administration desk with your exact GPS telemetry coordinates.
        </p>
      </div>

      {sosSent ? (
        <div className="bg-white p-8 rounded-3xl border border-rose-200 shadow-xl text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">SOS Distress Signal Transmitted!</h3>
          <p className="text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
            Jeejal Aman School Transport Dispatch has been alerted with your coordinates (27.8740° N, 69.2925° E). Stand by for immediate assistance.
          </p>
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-700 font-semibold">
            Emergency Hotline: <a href="tel:03001234567" className="text-blue-600 font-bold underline">+92 300 1234567</a>
          </div>
          <button
            onClick={() => setSosSent(false)}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 underline"
          >
            Reset SOS State
          </button>
        </div>
      ) : (
        <form onSubmit={handleTriggerSOS} className="bg-white p-6 sm:p-8 rounded-3xl border border-rose-100 shadow-xl space-y-5">
          <div className="p-3.5 bg-rose-50 rounded-2xl border border-rose-200 text-xs text-rose-800 space-y-1">
            <div className="flex items-center gap-2 font-bold">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>Critical Action Confirmation:</span>
            </div>
            <p className="text-[11px] text-rose-700">
              Triggering this alert flags your active trip on the admin radar and records an emergency GPS snapshot.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Distress Reason</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-600 bg-white font-medium"
              >
                <option value="Engine Breakdown / Mechanical Failure">Engine Breakdown / Mechanical Failure</option>
                <option value="Flat Tire / Wheel Obstruction">Flat Tire / Wheel Obstruction</option>
                <option value="Severe Traffic Blockade / Road Closure">Severe Traffic Blockade / Road Closure</option>
                <option value="Medical Emergency on Board">Medical Emergency on Board</option>
                <option value="Minor Collision / Road Accident">Minor Collision / Road Accident</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Optional Situation Details</label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Describe current location landmarks or status..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-600"
              />
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
              <span>Attached Van: <strong>GS-2024-GHOTKI</strong></span>
              <span>Telemetry: <strong>27.8740° N, 69.2925° E</strong></span>
            </div>
          </div>

          <button
            type="submit"
            disabled={sending}
            className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-rose-600 hover:bg-rose-700 shadow-md shadow-rose-600/30 transition-all flex items-center justify-center gap-2"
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
