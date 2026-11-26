import React from 'react';
import { Users, Phone, MapPin, Clock, CheckCircle2 } from 'lucide-react';
import Badge from '../../components/common/Badge';
import { DEMO_STUDENTS } from '../../services/mockData';

export const MyStudentsPage = () => {
  // Driver sees all students assigned to the Ghotki -> Adilpur van route
  const assignedStudents = DEMO_STUDENTS;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">My Assigned Students</h2>
        <p className="text-xs text-slate-500">
          Student stops from Jeejal Aman School Ghotki to Adilpur (Van GS-2024-GHOTKI)
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {assignedStudents.map((student, idx) => (
          <div key={student.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={student.photo}
                  alt={student.name}
                  className="w-12 h-12 rounded-2xl object-cover border border-slate-200"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <h4 className="font-bold text-slate-900 text-sm">{student.name}</h4>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono mt-0.5">{student.studentId} • {student.class}-{student.section}</p>
                </div>
              </div>
              <Badge variant={student.status === 'Picked Up' ? 'success' : 'warning'}>
                {student.status}
              </Badge>
            </div>

            <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
              <div className="flex items-start gap-2 text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                <span>Pickup: <strong>{student.pickupAddress}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Scheduled Time: <strong>{student.pickupTimeExpected}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Phone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Parent: {student.parentName} (<a href={`tel:${student.parentPhone}`} className="text-blue-600 font-bold hover:underline">{student.parentPhone}</a>)</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyStudentsPage;
