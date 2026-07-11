import React, { useState } from 'react';
import { useMockDatabase } from '../../context/mockDatabase';
import { Coffee, Calendar, Info, Check, X, Send, AlertCircle } from 'lucide-react';

export default function LeaveLedger() {
  const { 
    leaveBalances, leaveRequests, applyLeave, 
    approveLeave, rejectLeave, currentUser, employees 
  } = useMockDatabase();
  const [formData, setFormData] = useState({ leaveType: 'Casual Leave', startDate: '', endDate: '', reason: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [selectedCalendarLeave, setSelectedCalendarLeave] = useState(null);

  const role = currentUser?.role || 'EMPLOYEE';
  const canApplyLeave = role !== 'AUDITOR';
  const isManager = ['MANAGER', 'HR_MANAGER', 'SUPER_ADMIN', 'TEAM_LEAD'].includes(role);

  // Fetch balances for employee
  const empId = currentUser?.employeeId || 'EMP004';
  const balance = leaveBalances[empId] || { casualTotal: 12, casualUsed: 0, sickTotal: 10, sickUsed: 0, earnedTotal: 15, earnedUsed: 0 };
  const casualLeft = balance.casualTotal - balance.casualUsed;
  const sickLeft = balance.sickTotal - balance.sickUsed;
  const earnedLeft = balance.earnedTotal - balance.earnedUsed;

  const myRequests = leaveRequests.filter(r => r.employeeId === empId);
  const pendingRequests = leaveRequests.filter(r => r.status === 'PENDING');

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!formData.startDate || !formData.endDate || !formData.reason) {
      setErrorMsg('All fields are required');
      return;
    }

    try {
      applyLeave(formData.leaveType, formData.startDate, formData.endDate, formData.reason);
      setSuccessMsg('Leave request submitted successfully. Forwarded to manager.');
      setFormData({ leaveType: 'Casual Leave', startDate: '', endDate: '', reason: '' });
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  // Helper to retrieve leaves on a specific day in July 2026
  const getLeavesForDate = (dateStr) => {
    return leaveRequests.filter(req => {
      if (req.status !== 'APPROVED' && req.status !== 'PENDING') return false;
      const start = new Date(req.startDate);
      const end = new Date(req.endDate);
      const current = new Date(dateStr);
      start.setHours(0,0,0,0);
      end.setHours(0,0,0,0);
      current.setHours(0,0,0,0);
      return current >= start && current <= end;
    });
  };

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const calendarCells = [];
  const startOffset = 3; // July 2026 starts on Wednesday
  const daysInMonth = 31;

  for (let i = 0; i < startOffset; i++) {
    calendarCells.push({ day: null });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `2026-07-${String(d).padStart(2, '0')}`;
    calendarCells.push({
      day: d,
      dateStr,
      leaves: getLeavesForDate(dateStr)
    });
  }
  while (calendarCells.length % 7 !== 0) {
    calendarCells.push({ day: null });
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          Leave Ledger
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Monitor your leave balances, submit leave applications, and review approvals.
        </p>
      </div>

      {/* Grid: Balance cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-panel p-5 rounded-2xl border border-slate-850 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-semibold">Casual Leave</span>
            <h3 className="text-2xl font-black text-slate-200 mt-1">{casualLeft} / {balance.casualTotal}</h3>
            <p className="text-[10px] text-indigo-400 mt-0.5">days remaining</p>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-400 border border-indigo-650 rounded-xl">
            <Coffee size={20} />
          </div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-slate-850 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-semibold">Sick Leave</span>
            <h3 className="text-2xl font-black text-slate-200 mt-1">{sickLeft} / {balance.sickTotal}</h3>
            <p className="text-[10px] text-violet-400 mt-0.5">days remaining</p>
          </div>
          <div className="p-3 bg-violet-500/10 text-violet-400 border border-violet-650 rounded-xl">
            <Calendar size={20} />
          </div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border border-slate-850 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-semibold">Earned Leave</span>
            <h3 className="text-2xl font-black text-slate-200 mt-1">{earnedLeft} / {balance.earnedTotal}</h3>
            <p className="text-[10px] text-emerald-400 mt-0.5">days remaining</p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-650 rounded-xl">
            <Check size={20} />
          </div>
        </div>
      </div>

      {/* Main Console Grid: Apply Form & Calendar Planner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Apply Form & Details Card */}
        <div className="lg:col-span-1 space-y-6">
          {canApplyLeave && (
            <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Apply for Leave</h3>
              
              {errorMsg && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-[10px] flex items-center gap-1.5 leading-normal">
                  <AlertCircle size={14} className="flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
              {successMsg && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-[10px] flex items-center gap-1.5 leading-normal">
                  <Check size={14} className="flex-shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
                <div className="space-y-1">
                  <label className="text-slate-400">Leave Type</label>
                  <select
                    value={formData.leaveType}
                    onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-300 rounded cursor-pointer focus:outline-none"
                  >
                    <option value="Casual Leave">Casual Leave</option>
                    <option value="Sick Leave">Sick Leave</option>
                    <option value="Earned Leave">Earned Leave</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-slate-400">Start Date</label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-300 rounded focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-400">End Date</label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-300 rounded focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400">Reason</label>
                  <textarea
                    rows={3}
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    placeholder="Describe your reason for off duty..."
                    className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-300 rounded resize-none focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-1 py-2.5 bg-indigo-650 hover:bg-indigo-600 text-white rounded font-semibold text-xs transition-colors"
                >
                  <Send size={12} /> Submit Leave Request
                </button>
              </form>
            </div>
          )}

          {/* Details Card */}
          {selectedCalendarLeave && (
            <div className="glass-panel p-5 rounded-2xl border border-indigo-500/25 bg-slate-900/10 space-y-4 relative animate-fade-in">
              <button 
                onClick={() => setSelectedCalendarLeave(null)}
                className="absolute top-3 right-3 text-slate-500 hover:text-slate-300 text-sm font-semibold"
              >
                &times;
              </button>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <Info size={14} /> Leave Details
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs border-t border-slate-850/60 pt-3">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Employee</span>
                  <p className="text-slate-200 font-semibold mt-0.5">
                    {(() => {
                      const emp = employees.find(e => e.employeeId === selectedCalendarLeave.employeeId);
                      return emp ? `${emp.personal.firstName} ${emp.personal.lastName}` : selectedCalendarLeave.employeeId;
                    })()}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Leave Type</span>
                  <p className="text-slate-200 font-semibold mt-0.5">{selectedCalendarLeave.leaveType}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Duration</span>
                  <p className="text-slate-200 font-mono mt-0.5">{selectedCalendarLeave.startDate} to {selectedCalendarLeave.endDate}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Status</span>
                  <p className="mt-0.5">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                      selectedCalendarLeave.status === 'APPROVED' 
                        ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20' 
                        : 'bg-amber-500/10 text-amber-450 border border-amber-500/20'
                    }`}>
                      {selectedCalendarLeave.status}
                    </span>
                  </p>
                </div>
                <div className="col-span-2 border-t border-slate-900 pt-2.5">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Reason</span>
                  <p className="text-slate-300 mt-1 leading-relaxed">"{selectedCalendarLeave.reason}"</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Out of Office Calendar */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-850 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Team Out of Office Calendar</h3>
            <span className="text-xs bg-slate-950 border border-slate-850 text-indigo-400 font-bold px-2 py-0.5 rounded font-mono">
              July 2026
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-slate-500 font-semibold uppercase tracking-wider pb-2 border-b border-slate-900">
            {weekdays.map(d => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2 pt-1.5">
            {calendarCells.map((cell, idx) => {
              if (cell.day === null) {
                return <div key={`empty-${idx}`} className="bg-transparent h-[75px]" />;
              }
              const isToday = cell.day === 8;
              return (
                <div 
                  key={cell.dateStr} 
                  className={`bg-slate-950/40 border p-2 min-h-[75px] rounded-xl flex flex-col justify-between transition-all ${
                    isToday 
                      ? 'border-indigo-500/60 shadow-[0_0_10px_rgba(99,102,241,0.1)]' 
                      : 'border-slate-850'
                  }`}
                >
                  <span className={`text-[10px] font-bold ${
                    isToday ? 'bg-indigo-650 text-white w-5 h-5 flex items-center justify-center rounded-full font-mono shadow-md' : 'text-slate-450 font-mono'
                  }`}>
                    {cell.day}
                  </span>
                  
                  <div className="space-y-1 mt-1">
                    {cell.leaves.map((lv) => {
                      const emp = employees.find(e => e.employeeId === lv.employeeId) || { personal: { firstName: 'Admin', lastName: '' } };
                      const isApproved = lv.status === 'APPROVED';
                      return (
                        <div 
                          key={lv.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCalendarLeave(lv);
                          }}
                          className={`text-[8px] px-1 py-0.5 rounded font-semibold truncate cursor-pointer border transition-colors ${
                            isApproved 
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/25' 
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/25'
                          }`}
                          title={`${emp.personal.firstName}: ${lv.leaveType}`}
                        >
                          {emp.personal.firstName.charAt(0)}. {lv.leaveType.split(' ')[0]}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex gap-4 text-[9px] text-slate-500 pt-2 border-t border-slate-900/60 justify-end">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-emerald-500/15 border border-emerald-500/30" /> Approved</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-amber-500/15 border border-amber-500/30" /> Pending</span>
          </div>
        </div>
      </div>

      {/* Row 3: Manager Approvals queue */}
      {isManager && (
        <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Leave Approvals Queue</h3>
          <div className="overflow-x-auto border border-slate-850 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-850 bg-slate-955 bg-slate-950/50 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="p-3">Employee ID</th>
                  <th className="p-3">Leave Type</th>
                  <th className="p-3">Dates</th>
                  <th className="p-3">Reason</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/30 text-xs text-slate-300">
                {pendingRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-900/10">
                    <td className="p-3 font-mono font-semibold">{req.employeeId}</td>
                    <td className="p-3">{req.leaveType}</td>
                    <td className="p-3 font-mono text-slate-400">{req.startDate} to {req.endDate}</td>
                    <td className="p-3 text-slate-400 font-medium">"{req.reason}"</td>
                    <td className="p-3 flex gap-2">
                      <button
                        onClick={() => approveLeave(req.id)}
                        className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-semibold transition-colors flex items-center gap-0.5"
                      >
                        <Check size={10} /> Approve
                      </button>
                      <button
                        onClick={() => rejectLeave(req.id)}
                        className="px-2 py-1 bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-slate-200 rounded text-[10px] font-semibold transition-colors flex items-center gap-0.5"
                      >
                        <X size={10} /> Reject
                      </button>
                    </td>
                  </tr>
                ))}
                {pendingRequests.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-4 text-center text-slate-500 text-xs">No pending leave requests.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Row 4: Leave Requests History */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">My Leave Applications</h3>
        <div className="overflow-x-auto border border-slate-850 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-850 bg-slate-955 bg-slate-950/50 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                <th className="p-3">Leave Type</th>
                <th className="p-3">Dates</th>
                <th className="p-3">Reason</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850/30 text-xs text-slate-300">
              {myRequests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-900/10">
                  <td className="p-3 font-semibold text-slate-300">{req.leaveType}</td>
                  <td className="p-3 font-mono text-slate-400">{req.startDate} to {req.endDate}</td>
                  <td className="p-3 text-slate-400 font-medium">"{req.reason}"</td>
                  <td className="p-3">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                      req.status === 'APPROVED' 
                        ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20' 
                        : req.status === 'PENDING'
                        ? 'bg-amber-500/10 text-amber-450 border border-amber-500/20'
                        : 'bg-slate-800 text-slate-450 border border-slate-700'
                    }`}>
                      {req.status}
                    </span>
                  </td>
                </tr>
              ))}
              {myRequests.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-slate-500 text-xs">No leave history found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
