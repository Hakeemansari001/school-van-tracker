import React from 'react';
import { Users, Phone, MapPin, School, Car, CheckCircle2 } from 'lucide-react';
import Badge from '../../components/common/Badge';
import { DEMO_STUDENTS } from '../../services/mockData';

export const MyChildrenPage = () => {
  // Parent Sardar Ali Nawaz Mahar linked children along Ghotki stops
  const children = [DEMO_STUDENTS[0], DEMO_STUDENTS[1], DEMO_STUDENTS[5]];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">My Children Enrolled in Van Service</h2>
        <p className="text-xs text-slate-500">Student transit profiles for Jeejal Aman Public Higher Secondary School</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {children.map((child) => (
          <div key={child.id} className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={child.photo}
                  alt={child.name}
                  className="w-14 h-14 rounded-2xl object-cover border border-slate-200"
                />
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">{child.name}</h3>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">{child.studentId}</p>
                  <p className="text-xs text-blue-700 font-semibold mt-0.5">{child.class} - Section {child.section}</p>
                </div>
              </div>
              <Badge variant={child.status === 'Picked Up' ? 'success' : 'warning'}>
                {child.status}
              </Badge>
            </div>

            <div className="space-y-2.5 text-xs pt-3 border-t border-slate-100">
              <div className="flex items-start gap-2 text-slate-600">
                <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>Pickup Stop: <strong>{child.pickupAddress}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Car className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Assigned Van: <strong>{child.vanPlate} (Toyota HiAce)</strong></span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Phone className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Driver Contact: <strong>Ustad Abdul Rasheed (+92 301 9876543)</strong></span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <School className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Institution: <strong>Jeejal Aman Public Higher Secondary School (Ghotki)</strong></span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyChildrenPage;
