import React, { useState } from 'react';
import { FileText, Download, Calendar, BarChart2, Filter, CheckCircle2 } from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import AttendanceChart from '../../components/charts/AttendanceChart';

export const ReportsPage = () => {
  const [reportType, setReportType] = useState('attendance');

  const handleExportCSV = (filename) => {
    const csvContent = "data:text/csv;charset=utf-8,Date,TripID,Van,Driver,PickedUp,TotalStudents,Status\n2026-11-24,TRP-101,SV-2024-ALPHA,Robert M. Jenkins,4,4,Completed\n2026-11-23,TRP-098,SV-2024-ALPHA,Robert M. Jenkins,4,4,Completed\n2026-11-22,TRP-092,SV-2024-BETA,Tariq Mahmood,3,3,Completed\n";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Fleet Reports & Historical Logs</h2>
          <p className="text-xs text-slate-500">Generate compliance reports, driver performance sheets, and export raw data</p>
        </div>

        <button
          onClick={() => handleExportCSV("school_van_fleet_report")}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Export Master CSV Report</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Weekly Attendance Rate</span>
          <p className="text-2xl font-black text-slate-900">97.8%</p>
          <p className="text-xs text-emerald-600 font-semibold">+1.2% higher than last week</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">On-Time Route Score</span>
          <p className="text-2xl font-black text-slate-900">94.2%</p>
          <p className="text-xs text-slate-500">Average delay &lt; 3 minutes</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Distance Logged</span>
          <p className="text-2xl font-black text-slate-900">482.4 km</p>
          <p className="text-xs text-slate-500">Across 2 assigned vans this month</p>
        </div>
      </div>

      <AttendanceChart title="Consolidated Monthly Transit Volume" />

      {/* Historical Log Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Completed Route Runs</h3>
          <span className="text-xs text-slate-500">Showing last 3 completed shifts</span>
        </div>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Trip ID</th>
              <th className="py-3 px-4">Van & Route</th>
              <th className="py-3 px-4">Driver</th>
              <th className="py-3 px-4">Attendance</th>
              <th className="py-3 px-4">Outcome</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr className="hover:bg-slate-50">
              <td className="py-3 px-4 font-medium text-slate-700">2026-11-24</td>
              <td className="py-3 px-4 font-mono text-slate-600">TRP-101</td>
              <td className="py-3 px-4 font-semibold text-slate-800">GS-2024-GHOTKI (Ghotki-Adilpur)</td>
              <td className="py-3 px-4 text-slate-600">Ustad Abdul Rasheed</td>
              <td className="py-3 px-4 font-bold text-emerald-600">9 / 9 Picked</td>
              <td className="py-3 px-4 font-bold text-emerald-600">On Time</td>
            </tr>
            <tr className="hover:bg-slate-50">
              <td className="py-3 px-4 font-medium text-slate-700">2026-11-23</td>
              <td className="py-3 px-4 font-mono text-slate-600">TRP-098</td>
              <td className="py-3 px-4 font-semibold text-slate-800">GS-2024-GHOTKI (Ghotki-Adilpur)</td>
              <td className="py-3 px-4 text-slate-600">Ustad Abdul Rasheed</td>
              <td className="py-3 px-4 font-bold text-emerald-600">9 / 9 Picked</td>
              <td className="py-3 px-4 font-bold text-emerald-600">On Time</td>
            </tr>
            <tr className="hover:bg-slate-50">
              <td className="py-3 px-4 font-medium text-slate-700">2026-11-22</td>
              <td className="py-3 px-4 font-mono text-slate-600">TRP-092</td>
              <td className="py-3 px-4 font-semibold text-slate-800">GS-2024-ADILPUR (Adilpur Loop)</td>
              <td className="py-3 px-4 text-slate-600">Muhammad Tariq Kalwar</td>
              <td className="py-3 px-4 font-bold text-emerald-600">8 / 8 Picked</td>
              <td className="py-3 px-4 font-bold text-emerald-600">On Time</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportsPage;
