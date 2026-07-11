import React, { useState, useEffect } from 'react';
import { useMockDatabase } from '../../context/mockDatabase';
import { 
  Clock, MapPin, Play, Square, AlertTriangle, 
  CheckCircle, RefreshCw, ChevronRight, UserCheck 
} from 'lucide-react';

export default function AttendanceLedger() {
  const { 
    attendance, clockState, clockIn, clockOut, 
    requestCorrection, approveCorrection, currentUser 
  } = useMockDatabase();
  const [gpsEnabled, setGpsEnabled] = useState(true);
  const [correctionDetails, setCorrectionDetails] = useState({ date: '', punchIn: '09:00', punchOut: '18:00', reason: '' });
  const [showCorrectionForm, setShowCorrectionForm] = useState(false);
  const [timerText, setTimerText] = useState('00:00:00');

  const role = currentUser?.role || 'EMPLOYEE';
  const isEmployee = role === 'EMPLOYEE';
  const isManager = ['MANAGER', 'HR_MANAGER', 'SUPER_ADMIN', 'TEAM_LEAD'].includes(role);

  // Filter attendance logs
  const myLogs = attendance.filter(a => a.employeeId === currentUser?.employeeId);
  const pendingCorrections = attendance.filter(a => a.correctionRequest && a.correctionRequest.status === 'PENDING');

  // Elapsed Timer Effect
  useEffect(() => {
    let interval = null;
    if (clockState.clockedIn && clockState.clockInTime) {
      interval = setInterval(() => {
        const [inH, inM] = clockState.clockInTime.split(':').map(Number);
        const now = new Date();
        const start = new Date();
        start.setHours(inH, inM, 0);
        
        let diffMs = now - start;
        if (diffMs < 0) diffMs = 0;
        
        const hrs = Math.floor(diffMs / (1000 * 60 * 60));
        const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diffMs % (1000 * 60)) / 1000);
        
        setTimerText(
          `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
        );
      }, 1000);
    } else {
      setTimerText('00:00:00');
    }
    return () => clearInterval(interval);
  }, [clockState.clockedIn, clockState.clockInTime]);

  const handleClockIn = () => {
    clockIn(gpsEnabled);
  };

  const handleClockOut = () => {
    clockOut();
  };

  const handleCorrectionSubmit = (e) => {
    e.preventDefault();
    if (!correctionDetails.date || !correctionDetails.reason) return;

    // Check if there is an existing attendance record for that date
    const record = attendance.find(a => a.employeeId === currentUser.employeeId && a.date === correctionDetails.date);
    if (record) {
      requestCorrection(record.id, correctionDetails.reason);
      setShowCorrectionForm(false);
      setCorrectionDetails({ date: '', punchIn: '09:00', punchOut: '18:00', reason: '' });
    } else {
      alert(`No attendance record found for date: ${correctionDetails.date}. Make sure to mark attendance or contact HR.`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          Attendance Ledger
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Record working hours, verify Geofencing, and request check-in corrections.
        </p>
      </div>

      {/* Grid: Clock Panel & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Clock In/Out Console */}
        {isEmployee && (
          <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-6 lg:col-span-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Clock Console</h3>
            
            {/* Timer circle */}
            <div className="flex flex-col items-center justify-center p-6 border border-slate-800 bg-slate-950/40 rounded-full w-48 h-48 mx-auto relative overflow-hidden">
              <span className="text-[10px] text-slate-500 font-semibold tracking-widest uppercase">Elapsed Session</span>
              <span className="text-2xl font-black text-slate-100 font-mono mt-1">{timerText}</span>
              <span className="text-[9px] text-indigo-400 font-medium mt-1">Shift: 09:00 - 18:00</span>
            </div>

            {/* GPS verification toggle */}
            <div className="flex items-center justify-between p-3 bg-slate-950 border border-slate-850 rounded-xl text-xs">
              <span className="text-slate-400 flex items-center gap-1.5"><MapPin size={14} /> GPS Verification</span>
              <button
                onClick={() => setGpsEnabled(!gpsEnabled)}
                className={`text-[10px] font-bold px-2 py-0.5 rounded border transition-all ${
                  gpsEnabled 
                    ? 'bg-emerald-500/10 text-emerald-450 border-emerald-500/20' 
                    : 'bg-slate-800 text-slate-450 border-slate-700'
                }`}
              >
                {gpsEnabled ? 'GEOFENCE ACTIVE' : 'BYPASS ACTIVE'}
              </button>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              {clockState.clockedIn ? (
                <button
                  onClick={handleClockOut}
                  className="w-full flex items-center justify-center gap-1.5 py-3 bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white rounded-xl shadow-glow-rose transition-colors"
                >
                  <Square size={14} fill="currentColor" /> Clock Out
                </button>
              ) : (
                <button
                  onClick={handleClockIn}
                  className="w-full flex items-center justify-center gap-1.5 py-3 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white rounded-xl shadow-glow-indigo transition-colors"
                >
                  <Play size={14} fill="currentColor" className="ml-0.5" /> Clock In
                </button>
              )}
            </div>
          </div>
        )}

        {/* Correction Approvals Queue (Manager only) */}
        {isManager && (
          <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-4 lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Attendance Correction Approvals</h3>
            <div className="overflow-x-auto border border-slate-850 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-850 bg-slate-950/50 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                    <th className="p-3">Employee ID</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Reason / Details</th>
                    <th className="p-3">Current Punch</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/30 text-xs text-slate-300">
                  {pendingCorrections.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-900/10">
                      <td className="p-3 font-mono font-semibold">{item.employeeId}</td>
                      <td className="p-3 font-mono">{item.date}</td>
                      <td className="p-3 font-medium text-slate-400">"{item.correctionRequest.reason}"</td>
                      <td className="p-3 font-mono">{item.clockIn} - {item.clockOut || 'Missed'}</td>
                      <td className="p-3">
                        <button
                          onClick={() => approveCorrection(item.id, '09:00', '18:00')}
                          className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-semibold transition-colors flex items-center gap-0.5"
                        >
                          <UserCheck size={10} /> Approve
                        </button>
                      </td>
                    </tr>
                  ))}
                  {pendingCorrections.length === 0 && (
                    <tr>
                      <td colSpan="5" className="p-4 text-center text-slate-500 text-xs">No pending correction requests.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Logs table */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-4 lg:col-span-2">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {isEmployee ? 'My Attendance Logs' : 'All Employee Logs'}
            </h3>
            {isEmployee && (
              <button
                onClick={() => setShowCorrectionForm(!showCorrectionForm)}
                className="text-[11px] text-indigo-400 font-bold hover:underline"
              >
                Request Correction
              </button>
            )}
          </div>

          {/* Correction Request Form */}
          {showCorrectionForm && (
            <form onSubmit={handleCorrectionSubmit} className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-3 text-xs">
              <h4 className="font-semibold text-slate-300 text-xs">Raise Correction Request</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-500 block mb-1">Target Date</label>
                  <input
                    type="date"
                    value={correctionDetails.date}
                    className="w-full p-1.5 bg-slate-900 border border-slate-800 text-slate-200 rounded text-xs"
                    onChange={(e) => setCorrectionDetails({ ...correctionDetails, date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-slate-500 block mb-1">Reason for Missed Punch</label>
                  <input
                    type="text"
                    value={correctionDetails.reason}
                    className="w-full p-1.5 bg-slate-900 border border-slate-800 text-slate-200 rounded text-xs"
                    placeholder="e.g. Forgot client login card"
                    onChange={(e) => setCorrectionDetails({ ...correctionDetails, reason: e.target.value })}
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[10px] font-semibold"
              >
                Submit Correction Request
              </button>
            </form>
          )}

          {/* Table */}
          <div className="overflow-x-auto border border-slate-850 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-850 bg-slate-950/30 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                  {!isEmployee && <th className="p-3">Employee</th>}
                  <th className="p-3">Date</th>
                  <th className="p-3">Punch In</th>
                  <th className="p-3">Punch Out</th>
                  <th className="p-3">Hours</th>
                  <th className="p-3">Overtime</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/30 text-xs text-slate-300">
                {(isEmployee ? myLogs : attendance).map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-900/10">
                    {!isEmployee && <td className="p-3 font-mono">{rec.employeeId}</td>}
                    <td className="p-3 font-mono">{rec.date}</td>
                    <td className="p-3 font-mono text-slate-400">{rec.clockIn || '--'}</td>
                    <td className="p-3 font-mono text-slate-400">{rec.clockOut || '--'}</td>
                    <td className="p-3 font-mono">{rec.workingHours} hrs</td>
                    <td className="p-3 font-mono text-emerald-400">+{rec.overtime} hrs</td>
                    <td className="p-3">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        rec.status === 'PRESENT' 
                          ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20' 
                          : rec.status === 'LATE'
                          ? 'bg-amber-500/10 text-amber-450 border border-amber-500/20'
                          : 'bg-slate-800 text-slate-450 border border-slate-700'
                      }`}>
                        {rec.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
