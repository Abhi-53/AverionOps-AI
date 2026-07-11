import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/authService';
import { useTheme } from '../context/ThemeContext';
import { 
  Users, Calendar, Clock, CheckCircle2, XCircle, 
  Sparkles, ShieldAlert, BarChart3, RefreshCw, Layers
} from 'lucide-react';

export default function Manager() {
  const { user } = useAuth();
  const { isDark, tokens } = useTheme();
  const [employees, setEmployees] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const department = user?.department || 'Engineering';

  const fetchManagerData = async () => {
    try {
      const empRes = await apiRequest('/api/employees');
      const allEmps = empRes.employees || [];
      // Filter employees scoped to Manager's department
      const deptEmps = allEmps.filter(e => e.professional?.department === department);
      setEmployees(deptEmps);

      const leaveRes = await apiRequest('/api/leave');
      // Filter leave requests for employees belonging to the manager's department
      const deptEmpIds = new Set(deptEmps.map(e => e.employeeId));
      const pendingLeaves = (leaveRes.leaveRequests || [])
        .filter(l => l.status === 'PENDING' && deptEmpIds.has(l.employeeId));
      setLeaveRequests(pendingLeaves);

      const attRes = await apiRequest('/api/attendance');
      setAttendanceRecords(attRes.attendance || []);
    } catch (err) {
      console.error('Failed to load manager metrics:', err);
    }
  };

  useEffect(() => {
    fetchManagerData();
  }, [department]);

  const handleLeaveAction = async (id, status) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await apiRequest(`/api/leave/${id}/status`, {
        method: 'POST',
        body: JSON.stringify({ status })
      });
      setLeaveRequests(prev => prev.filter(l => l.id !== id));
      setSuccessMsg(`Department leave request has been ${status.toLowerCase()}.`);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to complete leave status mutation.');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in relative z-10">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className={`text-3xl font-extrabold flex items-center gap-3 tracking-tight font-display ${tokens.textPrimary}`}>
            Manager Console
            <span className="text-xs bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-semibold px-2.5 py-0.5 rounded-full tracking-wide font-mono uppercase">
              {department} Clearance
            </span>
          </h1>
          <p className={`text-xs mt-1 ${tokens.textSecondary}`}>
            Department roster, local shift attendance, and team leave review board.
          </p>
        </div>
        <button 
          onClick={fetchManagerData}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${tokens.buttonSecondary}`}
        >
          <RefreshCw size={14} />
          Sync Dept
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-medium flex items-center gap-2">
          <Sparkles size={16} />
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-455 text-rose-400 rounded-xl text-xs font-medium flex items-center gap-2">
          <ShieldAlert size={16} />
          {errorMsg}
        </div>
      )}

      {/* Scoped KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className={`${tokens.card} flex items-center justify-between`}>
          <div>
            <span className={`text-[10px] uppercase font-semibold tracking-wider ${tokens.textMuted}`}>Dept Headcount</span>
            <h3 className={`text-2xl font-bold mt-1 ${tokens.textPrimary}`}>{employees.length} Associates</h3>
            <p className="text-[10px] text-indigo-400 mt-0.5 font-medium">{department} Unit</p>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl">
            <Users size={20} />
          </div>
        </div>

        <div className={`${tokens.card} flex items-center justify-between`}>
          <div>
            <span className={`text-[10px] uppercase font-semibold tracking-wider ${tokens.textMuted}`}>Leaves Pending</span>
            <h3 className={`text-2xl font-bold mt-1 ${tokens.textPrimary}`}>{leaveRequests.length} Applications</h3>
            <p className={`text-[10px] ${tokens.textSecondary} mt-0.5`}>Awaiting manager review</p>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl">
            <Calendar size={20} />
          </div>
        </div>

        <div className={`${tokens.card} flex items-center justify-between`}>
          <div>
            <span className={`text-[10px] uppercase font-semibold tracking-wider ${tokens.textMuted}`}>Today's Check-ins</span>
            <h3 className={`text-2xl font-bold mt-1 ${tokens.textPrimary}`}>
              {attendanceRecords.filter(a => a.status === 'PRESENT' && employees.some(e => e.employeeId === a.employeeId)).length} Check-ins
            </h3>
            <p className="text-[10px] text-emerald-400 mt-0.5 font-semibold">Shift Threshold nominal</p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
            <Clock size={20} />
          </div>
        </div>
      </div>

      {/* Roster & Leave Review Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Scoped Leave Requests */}
        <div className={`${tokens.card} overflow-hidden flex flex-col justify-between !p-0`}>
          <div className={`p-4 border-b ${tokens.cardHeader} !bg-transparent`}>
            <h3 className={`text-xs font-bold uppercase tracking-wider ${tokens.textPrimary}`}>Department Leave Review Board</h3>
          </div>
          <div className={`p-4 divide-y ${tokens.divide} max-h-80 overflow-y-auto space-y-3`}>
            {leaveRequests.map((req) => (
              <div key={req.id} className="py-3 flex justify-between items-center text-xs first:pt-0">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`font-semibold ${tokens.textPrimary}`}>ID: {req.employeeId} Applied</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold uppercase border ${tokens.badgeInfo}`}>{req.leaveType}</span>
                  </div>
                  <span className={`block ${tokens.textSecondary}`}>{req.startDate} to {req.endDate}</span>
                  <span className={`text-[10px] italic block ${tokens.textMuted}`}>Reason: "{req.reason}"</span>
                </div>
                <div className="flex gap-2 flex-shrink-0 ml-3">
                  <button
                    onClick={() => handleLeaveAction(req.id, 'APPROVED')}
                    className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500 hover:text-white text-emerald-400 rounded-lg border border-emerald-500/20 transition-all cursor-pointer"
                    title="Approve"
                  >
                    <CheckCircle2 size={16} />
                  </button>
                  <button
                    onClick={() => handleLeaveAction(req.id, 'REJECTED')}
                    className="p-1.5 bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-455 rounded-lg border border-rose-600/20 transition-all cursor-pointer"
                    title="Reject"
                  >
                    <XCircle size={16} />
                  </button>
                </div>
              </div>
            ))}
            {leaveRequests.length === 0 && (
              <p className={`text-center py-8 text-xs italic ${tokens.textMuted}`}>No pending department leaves to review.</p>
            )}
          </div>
        </div>

        {/* Scoped Employees Directory / Roster */}
        <div className={`${tokens.card} overflow-hidden flex flex-col justify-between !p-0`}>
          <div className={`p-4 border-b ${tokens.cardHeader} !bg-transparent`}>
            <h3 className={`text-xs font-bold uppercase tracking-wider ${tokens.textPrimary}`}>Department Roster</h3>
          </div>
          <div className={`p-4 divide-y ${tokens.divide} max-h-80 overflow-y-auto space-y-2`}>
            {employees.map((emp) => (
              <div key={emp.employeeId} className="py-3 flex items-center justify-between text-xs first:pt-0">
                <div>
                  <span className={`font-semibold block ${tokens.textPrimary}`}>
                    {emp.personal?.firstName} {emp.personal?.lastName}
                  </span>
                  <span className={`block ${tokens.textSecondary}`}>{emp.professional?.designation}</span>
                </div>
                <span className={`font-mono font-bold px-2.5 py-0.5 rounded border ${tokens.badgeNeutral}`}>
                  {emp.employeeId}
                </span>
              </div>
            ))}
            {employees.length === 0 && (
              <p className={`text-center py-8 text-xs italic ${tokens.textMuted}`}>No associates found in this unit.</p>
            )}
          </div>
        </div>
      </div>

      {/* SVG Sprint Health Chart */}
      <div className={`${tokens.card} space-y-4`}>
        <h3 className={`text-sm font-bold uppercase tracking-wider flex items-center gap-1.5 ${tokens.textPrimary}`}>
          <BarChart3 size={16} className="text-indigo-400" />
          Department Project Health & Delivery Velocity
        </h3>
        <div className="w-full flex items-center justify-center py-2">
          <svg viewBox="0 0 500 120" className="w-full h-full max-h-[120px] overflow-visible">
            {/* Grid Line */}
            <line x1="0" y1="60" x2="500" y2="60" stroke={tokens.chartGrid} strokeDasharray="3 3" />
            {/* Visual Bars */}
            <text x="10" y="25" fill={tokens.chartLabel} fontSize="8">SaaS Platform Migration</text>
            <rect x="150" y="16" width="300" height="10" rx="5" fill={tokens.chartGrid} />
            <rect x="150" y="16" width="220" height="10" rx="5" fill="#6366f1" className="animate-pulse" />
            <text x="460" y="25" fill={tokens.chartLabel} fontSize="9" fontFamily="monospace" fontWeight="bold">73%</text>

            <text x="10" y="55" fill={tokens.chartLabel} fontSize="8">AI RAG Search Engine</text>
            <rect x="150" y="46" width="300" height="10" rx="5" fill={tokens.chartGrid} />
            <rect x="150" y="46" width="270" height="10" rx="5" fill="#34d399" />
            <text x="460" y="55" fill={tokens.chartLabel} fontSize="9" fontFamily="monospace" fontWeight="bold">90%</text>

            <text x="10" y="85" fill={tokens.chartLabel} fontSize="8">System Hardening Audit</text>
            <rect x="150" y="76" width="300" height="10" rx="5" fill={tokens.chartGrid} />
            <rect x="150" y="76" width="120" height="10" rx="5" fill="#a78bfa" />
            <text x="460" y="85" fill={tokens.chartLabel} fontSize="9" fontFamily="monospace" fontWeight="bold">40%</text>
          </svg>
        </div>
      </div>
    </div>
  );
}
