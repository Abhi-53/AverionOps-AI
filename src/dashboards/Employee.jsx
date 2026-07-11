import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Clock, Calendar, CheckSquare, Monitor, HelpCircle, 
  Plus, CheckCircle, ShieldAlert, ArrowUpRight, ArrowDownLeft, Sparkles, RefreshCw
} from 'lucide-react';

export default function Employee() {
  const { user } = useAuth();
  const { isDark, tokens } = useTheme();
  const [attendance, setAttendance] = useState([]);
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [todayRecord, setTodayRecord] = useState(null);

  const [leaves, setLeaves] = useState([]);
  const [balances, setBalances] = useState({ casualTotal: 12, casualUsed: 0, sickTotal: 10, sickUsed: 0, earnedTotal: 15, earnedUsed: 0 });
  const [leaveForm, setLeaveForm] = useState({
    leaveType: 'Casual Leave',
    startDate: '',
    endDate: '',
    reason: ''
  });

  const [tasks, setTasks] = useState([]);
  const [assets, setAssets] = useState([]);

  const [tickets, setTickets] = useState([]);
  const [ticketForm, setTicketForm] = useState({
    category: 'IT',
    subject: '',
    description: '',
    priority: 'MEDIUM'
  });

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchEmployeeData = async () => {
    try {
      if (!user) return;

      // 1. Attendance status
      const attRes = await apiRequest('/api/attendance');
      const attList = attRes.attendance || [];
      const myAtt = attList.filter(a => a.employeeId === user.employeeId);
      setAttendance(myAtt);
      
      const todayStr = new Date().toISOString().split('T')[0];
      const todayRec = myAtt.find(a => a.date === todayStr);
      if (todayRec) {
        setTodayRecord(todayRec);
        setIsClockedIn(todayRec.clockIn && !todayRec.clockOut);
      }

      // 2. Leaves & Balance
      const leaveRes = await apiRequest('/api/leave');
      const allLeaves = leaveRes.leaveRequests || [];
      setLeaves(allLeaves.filter(l => l.employeeId === user.employeeId));
      
      // Load balance from the nested balances mapping or default
      const myBalances = leaveRes.balances || { casualTotal: 12, casualUsed: 2, sickTotal: 10, sickUsed: 1, earnedTotal: 15, earnedUsed: 0 };
      setBalances(myBalances);

      // 3. Tasks
      const prjRes = await apiRequest('/api/projects');
      const allTasks = prjRes.tasks || [];
      setTasks(allTasks.filter(t => t.assignedTo === user.employeeId));

      // 4. Assets
      const assetRes = await apiRequest('/api/assets');
      const allAssets = assetRes.assets || [];
      setAssets(allAssets.filter(a => a.assignedTo === user.employeeId));

      // 5. Tickets
      const ticketRes = await apiRequest('/api/tickets');
      const allTickets = ticketRes.tickets || [];
      setTickets(allTickets.filter(t => t.raisedBy === user.employeeId));
    } catch (err) {
      console.error('Failed to load employee metrics:', err);
    }
  };

  useEffect(() => {
    fetchEmployeeData();
  }, [user]);

  const handleClockIn = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await apiRequest('/api/attendance/clockin', { method: 'POST', body: JSON.stringify({}) });
      setIsClockedIn(true);
      setTodayRecord(res.record);
      setAttendance(prev => [res.record, ...prev]);
      setSuccessMsg('Successfully clocked in today!');
    } catch (err) {
      setErrorMsg(err.message || 'Clock-in failed.');
    }
  };

  const handleClockOut = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await apiRequest('/api/attendance/clockout', { method: 'POST', body: JSON.stringify({}) });
      setIsClockedIn(false);
      setTodayRecord(res.record);
      setAttendance(prev => prev.map(a => a.id === res.record.id ? res.record : a));
      setSuccessMsg('Successfully clocked out. Have a great evening!');
    } catch (err) {
      setErrorMsg(err.message || 'Clock-out failed.');
    }
  };

  const handleLeaveApply = async (e) => {
    e.preventDefault();
    if (!leaveForm.startDate || !leaveForm.endDate || !leaveForm.reason.trim()) {
      setErrorMsg('Please complete all leave application inputs.');
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await apiRequest('/api/leave', {
        method: 'POST',
        body: JSON.stringify(leaveForm)
      });
      setLeaves(prev => [res.record, ...prev]);
      setSuccessMsg('Leave application applied successfully.');
      setLeaveForm({ leaveType: 'Casual Leave', startDate: '', endDate: '', reason: '' });
      fetchEmployeeData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit leave request.');
    }
  };

  const handleTaskCompleteToggle = async (taskId, currentStatus) => {
    const nextStatus = currentStatus === 'COMPLETED' ? 'IN_PROGRESS' : 'COMPLETED';
    try {
      await apiRequest(`/api/projects/tasks/${taskId}/status`, {
        method: 'POST',
        body: JSON.stringify({ status: nextStatus })
      });
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: nextStatus } : t));
      setSuccessMsg('Task completion status toggled.');
    } catch (err) {
      console.error('Failed to change task completion:', err);
    }
  };

  const handleRaiseTicket = async (e) => {
    e.preventDefault();
    if (!ticketForm.subject.trim() || !ticketForm.description.trim()) {
      setErrorMsg('Please provide a ticket subject and description.');
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await apiRequest('/api/tickets', {
        method: 'POST',
        body: JSON.stringify(ticketForm)
      });
      setTickets(prev => [res.ticket, ...prev]);
      setSuccessMsg('Support ticket raised successfully.');
      setTicketForm({ category: 'IT', subject: '', description: '', priority: 'MEDIUM' });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to raise ticket.');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in relative z-10">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className={`text-3xl font-extrabold flex items-center gap-3 tracking-tight font-display ${tokens.textPrimary}`}>
            Employee Workspace
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full tracking-wide font-mono uppercase border ${tokens.badgeNeutral}`}>
              Clearance: Level 1
            </span>
          </h1>
          <p className={`text-xs mt-1 ${tokens.textSecondary}`}>
            Register shift clock-ins, review task checklists, and manage leave records.
          </p>
        </div>
        <button 
          onClick={fetchEmployeeData}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${tokens.buttonSecondary}`}
        >
          <RefreshCw size={14} />
          Sync Portal
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-medium flex items-center gap-2">
          <Sparkles size={16} />
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs font-medium flex items-center gap-2">
          <ShieldAlert size={16} />
          {errorMsg}
        </div>
      )}

      {/* Top Section: Clock-in Card & Leave Balances */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Clock In Card */}
        <div className={`${tokens.card} flex flex-col justify-between space-y-6`}>
          <div className={`flex justify-between items-center border-b pb-2 ${tokens.border}`}>
            <span className={`text-xs font-bold uppercase tracking-wider ${tokens.textSecondary}`}>Shift clock-in</span>
            {isClockedIn ? (
              <span className="text-[10px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-1.5 py-0.5 rounded font-mono font-bold animate-pulse">ACTIVE SHIFT</span>
            ) : (
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold border ${tokens.badgeNeutral}`}>OFF SHIFT</span>
            )}
          </div>
          
          <div className="text-center py-2">
            {todayRecord ? (
              <p className={`text-xs ${tokens.textSecondary}`}>
                Clock In: <span className={`font-bold font-mono ${tokens.textPrimary}`}>{todayRecord.clockIn}</span>
                {todayRecord.clockOut && <span> | Clock Out: <span className={`font-bold font-mono ${tokens.textPrimary}`}>{todayRecord.clockOut}</span></span>}
              </p>
            ) : (
              <p className={`text-xs italic ${tokens.textMuted}`}>No attendance logged today.</p>
            )}
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleClockIn}
              disabled={isClockedIn || !!todayRecord?.clockOut}
              className="flex-1 py-2 bg-indigo-650 bg-indigo-600/10 hover:bg-indigo-650 text-indigo-500 hover:text-white border border-indigo-500/20 hover:border-indigo-500 rounded font-semibold text-[10px] transition-all cursor-pointer shadow-sm disabled:opacity-50"
            >
              Clock In
            </button>
            <button
              onClick={handleClockOut}
              disabled={!isClockedIn}
              className={`flex-1 py-2 rounded font-semibold text-[10px] transition-all cursor-pointer shadow-sm disabled:opacity-50 ${tokens.buttonSecondary}`}
            >
              Clock Out
            </button>
          </div>
        </div>

        {/* Leave Balances */}
        <div className={`${tokens.card} lg:col-span-2 space-y-4`}>
          <div className={`border-b pb-2 ${tokens.border}`}>
            <h3 className={`text-xs font-bold uppercase tracking-wider ${tokens.textSecondary}`}>My Leave Balances</h3>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className={`p-3 bg-zinc-950/20 border rounded-xl text-center ${tokens.border}`}>
              <span className={`text-[10px] uppercase font-semibold ${tokens.textMuted}`}>Casual Leave</span>
              <p className={`text-xl font-bold mt-1 font-mono ${tokens.textPrimary}`}>{balances.casualTotal - balances.casualUsed} Left</p>
              <span className={`text-[9px] ${tokens.textMuted}`}>of {balances.casualTotal} days</span>
            </div>
            <div className={`p-3 bg-zinc-950/20 border rounded-xl text-center ${tokens.border}`}>
              <span className={`text-[10px] uppercase font-semibold ${tokens.textMuted}`}>Sick Leave</span>
              <p className={`text-xl font-bold mt-1 font-mono ${tokens.textPrimary}`}>{balances.sickTotal - balances.sickUsed} Left</p>
              <span className={`text-[9px] ${tokens.textMuted}`}>of {balances.sickTotal} days</span>
            </div>
            <div className={`p-3 bg-zinc-950/20 border rounded-xl text-center ${tokens.border}`}>
              <span className={`text-[10px] uppercase font-semibold ${tokens.textMuted}`}>Earned Leave</span>
              <p className={`text-xl font-bold mt-1 font-mono ${tokens.textPrimary}`}>{balances.earnedTotal - balances.earnedUsed} Left</p>
              <span className={`text-[9px] ${tokens.textMuted}`}>of {balances.earnedTotal} days</span>
            </div>
          </div>
        </div>
      </div>

      {/* Leaves & Tasks Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Leave Apply form */}
        <div className={`${tokens.card} space-y-4`}>
          <div className={`flex items-center gap-2 border-b pb-2 ${tokens.border}`}>
            <Calendar size={16} className="text-indigo-400" />
            <h3 className={`text-xs font-bold uppercase tracking-wider ${tokens.textPrimary}`}>Apply for Absence</h3>
          </div>
          <form onSubmit={handleLeaveApply} className="space-y-3.5 text-xs">
            <div className="space-y-1">
              <label className={tokens.label}>Leave Type</label>
              <select
                value={leaveForm.leaveType}
                onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })}
                className={tokens.input}
              >
                <option value="Casual Leave">Casual Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Earned Leave">Earned Leave</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className={tokens.label}>Start Date</label>
                <input
                  type="date"
                  value={leaveForm.startDate}
                  onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                  className={tokens.input}
                />
              </div>
              <div className="space-y-1">
                <label className={tokens.label}>End Date</label>
                <input
                  type="date"
                  value={leaveForm.endDate}
                  onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                  className={tokens.input}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className={tokens.label}>Reason for absence</label>
              <textarea
                value={leaveForm.reason}
                onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                className={`${tokens.input} h-16`}
                placeholder="Family function / Doctor appointment"
              />
            </div>

            <button
              type="submit"
              className={tokens.buttonPrimary}
            >
              Submit Application
            </button>
          </form>
        </div>

        {/* Assigned Tasks checklist */}
        <div className={`${tokens.card} overflow-hidden flex flex-col justify-between !p-0`}>
          <div className={`p-4 border-b ${tokens.cardHeader} !bg-transparent`}>
            <h3 className={`text-xs font-bold uppercase tracking-wider ${tokens.textPrimary}`}>My Sprint Checklist</h3>
          </div>
          <div className={`p-4 divide-y ${tokens.divide} max-h-72 overflow-y-auto space-y-2`}>
            {tasks.map((task) => (
              <label key={task.id} className="py-3 flex items-center justify-between text-xs cursor-pointer select-none first:pt-0">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={task.status === 'COMPLETED'}
                    onChange={() => handleTaskCompleteToggle(task.id, task.status)}
                    className="accent-indigo-500 w-4 h-4 rounded"
                  />
                  <div>
                    <span className={`font-semibold ${tokens.textPrimary} block ${task.status === 'COMPLETED' ? 'line-through opacity-50' : ''}`}>
                      {task.title}
                    </span>
                    <span className={`text-[10px] ${tokens.textSecondary}`}>Deadline: {task.deadline}</span>
                  </div>
                </div>
                <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold border ${
                  task.status === 'COMPLETED' ? tokens.badgeSuccess : tokens.badgeInfo
                }`}>
                  {task.status}
                </span>
              </label>
            ))}
            {tasks.length === 0 && (
              <p className={`text-center py-8 text-xs italic ${tokens.textMuted}`}>No sprint tasks assigned.</p>
            )}
          </div>
        </div>
      </div>

      {/* Assets & Support tickets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Allocated hardware */}
        <div className={`${tokens.card} overflow-hidden flex flex-col justify-between !p-0`}>
          <div className={`p-4 border-b ${tokens.cardHeader} !bg-transparent`}>
            <h3 className={`text-xs font-bold uppercase tracking-wider ${tokens.textPrimary}`}>Allocated IT hardware Assets</h3>
          </div>
          <div className={`p-4 divide-y ${tokens.divide} max-h-60 overflow-y-auto space-y-2`}>
            {assets.map((ast) => (
              <div key={ast.id} className="py-3 text-xs flex justify-between items-center first:pt-0">
                <div>
                  <span className={`font-semibold block ${tokens.textPrimary}`}>{ast.name}</span>
                  <span className={`block ${tokens.textSecondary}`}>{ast.category} | Model: {ast.model}</span>
                </div>
                <span className={`font-mono text-[10px] font-bold px-2.5 py-0.5 rounded border ${tokens.badgeNeutral}`}>
                  {ast.assetTag}
                </span>
              </div>
            ))}
            {assets.length === 0 && (
              <p className={`text-center py-8 text-xs italic ${tokens.textMuted}`}>No company hardware allocated to your profile.</p>
            )}
          </div>
        </div>

        {/* Support Tickets Form */}
        <div className={`${tokens.card} space-y-4`}>
          <div className={`flex items-center gap-2 border-b pb-2 ${tokens.border}`}>
            <HelpCircle size={16} className="text-indigo-400" />
            <h3 className={`text-xs font-bold uppercase tracking-wider ${tokens.textPrimary}`}>Raise Support Ticket</h3>
          </div>
          
          <form onSubmit={handleRaiseTicket} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className={tokens.label}>Category</label>
                <select
                  value={ticketForm.category}
                  onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                  className={tokens.input}
                >
                  <option value="IT">IT Support</option>
                  <option value="HR">HR Desk</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className={tokens.label}>Priority</label>
                <select
                  value={ticketForm.priority}
                  onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value })}
                  className={tokens.input}
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className={tokens.label}>Subject</label>
              <input
                type="text"
                value={ticketForm.subject}
                onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                className={tokens.input}
                placeholder="Ethernet port inactive"
              />
            </div>

            <div className="space-y-1">
              <label className={tokens.label}>Detailed description</label>
              <textarea
                value={ticketForm.description}
                onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                className={`${tokens.input} h-16`}
                placeholder="The physical network socket next to desk..."
              />
            </div>

            <button
              type="submit"
              className={tokens.buttonPrimary}
            >
              File Support Ticket
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
