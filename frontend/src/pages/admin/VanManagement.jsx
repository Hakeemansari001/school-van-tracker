import React, { useState } from 'react';
import { Car, Plus, Search, Edit2, Trash2, Fuel, Shield, AlertCircle } from 'lucide-react';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { DEMO_VANS, DEMO_DRIVERS, DEMO_ROUTES } from '../../services/mockData';

export const VanManagement = () => {
  const [vans, setVans] = useState(DEMO_VANS);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedVan, setSelectedVan] = useState(null);

  const [formData, setFormData] = useState({
    registrationNumber: '',
    model: '',
    capacity: 16,
    driverName: 'Robert M. Jenkins',
    routeName: 'North Suburbs to Central Campus',
    status: 'active',
    fuelLevel: '90%'
  });

  const handleOpenAdd = () => {
    setFormData({
      registrationNumber: `SV-2024-GAMMA`,
      model: 'Nissan Urvan NV350 2023',
      capacity: 16,
      driverName: 'Robert M. Jenkins',
      routeName: 'North Suburbs to Central Campus',
      status: 'active',
      fuelLevel: '95%'
    });
    setIsAddModalOpen(true);
  };

  const handleSaveVan = (e) => {
    e.preventDefault();
    const newVan = {
      ...formData,
      id: `van_${Date.now()}`,
      lastMaintenance: '2026-11-20',
      insuranceExpiry: '2027-08-30'
    };
    setVans([...vans, newVan]);
    setIsAddModalOpen(false);
  };

  const handleDeleteConfirm = () => {
    setVans(vans.filter(v => v.id !== selectedVan.id));
    setIsDeleteDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">School Van Fleet</h2>
          <p className="text-xs text-slate-500">Manage vehicles, seating capacity, maintenance certificates, and route bindings</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Van</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {vans.map((van) => (
          <div key={van.id} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-sm font-black text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                  {van.registrationNumber}
                </span>
                <h4 className="text-base font-bold text-slate-900 mt-2">{van.model}</h4>
              </div>
              <Badge variant="success">IN SERVICE</Badge>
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
                <span className="font-bold text-slate-800">{van.driverName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Active Route:</span>
                <span className="font-medium text-slate-700 truncate block">{van.routeName}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
              <span>Insurance Valid: <strong>{van.insuranceExpiry}</strong></span>
              <button
                onClick={() => { setSelectedVan(van); setIsDeleteDialogOpen(true); }}
                className="text-rose-600 hover:underline font-bold"
              >
                Retire Van
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Fleet Vehicle"
      >
        <form onSubmit={handleSaveVan} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Registration Plate #</label>
            <input
              type="text"
              required
              value={formData.registrationNumber}
              onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Make & Model</label>
              <input
                type="text"
                required
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Max Capacity (Seats)</label>
              <input
                type="number"
                required
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs"
            >
              Save Vehicle
            </button>
          </div>
        </form>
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
