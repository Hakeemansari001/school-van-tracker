import React from 'react';
import { Car, Fuel, Shield, Calendar, Wrench, CheckCircle2 } from 'lucide-react';
import Badge from '../../components/common/Badge';
import { DEMO_VANS } from '../../services/mockData';

export const MyVanPage = () => {
  const van = DEMO_VANS[0];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Assigned Vehicle Details</h2>
        <p className="text-xs text-slate-500">Specifications, safety certificate, and capacity for your assigned van</p>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <span className="font-mono text-sm font-black text-blue-700 bg-blue-50 px-3 py-1 rounded-xl border border-blue-200">
              {van.registrationNumber}
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 mt-2">{van.model}</h3>
            <p className="text-xs text-slate-500">Assigned Driver: Ustad Abdul Rasheed Chachar</p>
          </div>
          <Badge variant="success" size="lg">ROADWORTHY & ACTIVE</Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-slate-400 block mb-1">Seating Capacity</span>
            <span className="text-lg font-bold text-slate-900">{van.capacity} Students</span>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-slate-400 block mb-1">Fuel Level</span>
            <span className="text-lg font-bold text-emerald-600">{van.fuelLevel}</span>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-slate-400 block mb-1">Last Maintenance</span>
            <span className="text-sm font-bold text-slate-800">{van.lastMaintenance}</span>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-slate-400 block mb-1">Insurance Expiry</span>
            <span className="text-sm font-bold text-slate-800">{van.insuranceExpiry}</span>
          </div>
        </div>

        <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-100 text-xs text-blue-900 space-y-1">
          <h4 className="font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-blue-600" />
            <span>Vehicle Pre-Trip Inspection Checklist</span>
          </h4>
          <p className="text-slate-600">
            Tires, brakes, emergency first aid kit, seatbelts, and fire extinguisher certified verified before morning departure.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MyVanPage;
