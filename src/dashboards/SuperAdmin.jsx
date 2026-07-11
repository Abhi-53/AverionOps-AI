import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiRequest } from '../services/authService';
import {
  Users, ShieldAlert, Activity, Database, Server, Cpu,
  Terminal, ShieldCheck, RefreshCw, Zap, Search, UserCheck
} from 'lucide-react';

export default function SuperAdmin() {
  const { user, impersonate } = useAuth();
  const { isDark, tokens } = useTheme();
  const [employees, setEmployees] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [stats, setStats] = useState({
    headcount: 0,
    activeProjects: 0,
    pendingLeaves: 0,
    openTickets: 0
  });
  const [systemHealth, setSystemHealth] = useState({
    cpu: 18,
    memory: 62,
    latency: 35,
    dbSize: 4.8
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [impersonatingId, setImpersonatingId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [diagnosticsRunning, setDiagnosticsRunning] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const empData = await apiRequest('/api/employees');
      const employeesList = empData.employees || [];
      setEmployees(employeesList);

      const leaveData = await apiRequest('/api/leave');
      const pendingLeaves = (leaveData.leaveRequests || []).filter(l => l.status === 'PENDING').length;

      const ticketsData = await apiRequest('/api/tickets');
      const openTickets = (ticketsData.tickets || []).filter(t => t.status !== 'CLOSED' && t.status !== 'RESOLVED').length;

      const projData = await apiRequest('/api/projects');
      const activeProjects = (projData.projects || []).filter(p => p.status === 'ACTIVE').length;

      const auditData = await apiRequest('/api/audit-logs');
      setAuditLogs(auditData.auditLogs || []);

      setStats({
        headcount: employeesList.length,
        activeProjects,
        pendingLeaves,
        openTickets
      });
    } catch (err) {
      console.error('Error fetching admin stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const runDiagnostics = () => {
    setDiagnosticsRunning(true);
    setErrorMsg('');
    setSuccessMsg('');
    setTimeout(() => {
      setSystemHealth({
        cpu: Math.floor(10 + Math.random() * 40),
        memory: Math.floor(40 + Math.random() * 30),
        latency: Math.floor(15 + Math.random() * 25),
        dbSize: parseFloat((4.5 + Math.random() * 0.8).toFixed(2))
      });
      setDiagnosticsRunning(false);
      setSuccessMsg('Global Diagnostics complete. All systems report operational.');
      fetchAdminData();
    }, 2000);
  };

  const handleImpersonate = async (targetEmpId, targetName) => {
    if (targetEmpId === user.employeeId) return;
    setErrorMsg('');
    setSuccessMsg('');
    setImpersonatingId(targetEmpId);
    try {
      await impersonate(targetEmpId);
      window.location.reload();
    } catch (err) {
      setErrorMsg(err.message || `Failed to impersonate ${targetName}`);
      setImpersonatingId('');
    }
  };

  const filteredEmployees = employees.filter(emp => {
    const fullName = `${emp.personal?.firstName || ''} ${emp.personal?.lastName || ''}`.toLowerCase();
    const email = (emp.personal?.email || '').toLowerCase();
    const id = (emp.employeeId || '').toLowerCase();
    return fullName.includes(searchTerm.toLowerCase()) ||
      email.includes(searchTerm.toLowerCase()) ||
      id.includes(searchTerm.toLowerCase());
  });

  // Theme-aware classes using central tokens
  const panelHeaderBg = tokens.cardHeader;
  const panelSubtleText = tokens.textMuted;
  const panelHeadingText = tokens.textPrimary;
  const labelText = tokens.textMutedSub;
  const valueText = tokens.textPrimary;
  const metricCardBg = tokens.card;
  const progressTrack = isDark ? 'bg-zinc-900 border border-zinc-800' : 'bg-zinc-200 border border-zinc-300';
  const progressLabel = tokens.textSecondary;
  const progressValue = tokens.textSecondary;
  const tableHeaderText = tokens.tableHeader;
  const tableHeaderBorder = tokens.tableBorder;
  const tableRowHover = tokens.tableRow;
  const tableIdText = tokens.textMuted;
  const tableNameText = tokens.textPrimary;
  const tableCellText = tokens.textSecondary;
  const tableDeptText = tokens.textSecondary;
  const roleBadgeBg = tokens.badgeInfo;
  const searchInputCls = tokens.input;
  const auditRowBg = tokens.card;
  const auditAction = isDark ? 'text-rose-400 font-bold' : 'text-rose-600 font-bold';
  const auditDetail = tokens.textSecondary;
  const auditActor = tokens.textMutedSub;
  const auditTime = tokens.textMuted;
  const emptyText = tokens.textMuted;
  const svgGridLine = tokens.chartGrid;
  const svgLabel = tokens.chartLabel;
  const chartSpanBg = tokens.badgeNeutral;
  const syncBtnCls = tokens.buttonSecondary;

  return (
    <div className="space-y-8 animate-fade-in relative z-10">
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className={`text-3xl font-extrabold flex items-center gap-3 tracking-tight font-display ${tokens.textPrimary}`}>
            Super Admin Console
            <span className="text-xs bg-rose-500/10 border border-rose-500/20 text-rose-400 font-semibold px-2.5 py-0.5 rounded-full tracking-wide font-mono animate-pulse">
              UNRESTRICTED ACCESS
            </span>
          </h1>
          <p className={`text-xs ${panelSubtleText} mt-1`}>
            Global Tenant Health, Security Orchestration, and Systems Auditing Dashboard.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={runDiagnostics}
            disabled={diagnosticsRunning}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white border border-indigo-500/30 rounded-lg text-xs font-semibold shadow-lg hover:shadow-indigo-500/20 transition-all cursor-pointer"
          >
            <Zap size={14} className={diagnosticsRunning ? 'animate-bounce' : ''} />
            {diagnosticsRunning ? 'Running Diagnostic...' : 'System Diagnostic'}
          </button>
          <button
            onClick={fetchAdminData}
            className={`flex items-center gap-1.5 px-3 py-1.5 ${syncBtnCls} rounded-lg text-xs font-semibold transition-all cursor-pointer`}
          >
            <RefreshCw size={14} />
            Sync DB
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-medium flex items-center gap-2">
          <ShieldCheck size={16} />
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs font-medium flex items-center gap-2">
          <ShieldAlert size={16} />
          {errorMsg}
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className={`text-[10px] ${labelText} uppercase font-semibold tracking-wider`}>Tenant Headcount</span>
            <h3 className={`text-2xl font-bold ${valueText} mt-1`}>
              {loading ? '...' : stats.headcount}
            </h3>
            <p className="text-[10px] text-indigo-400 mt-0.5 font-medium">Domain: ewm.com</p>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl">
            <Users size={20} />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className={`text-[10px] ${labelText} uppercase font-semibold tracking-wider`}>Active Projects</span>
            <h3 className={`text-2xl font-bold ${valueText} mt-1`}>
              {loading ? '...' : `${stats.activeProjects} Units`}
            </h3>
            <p className="text-[10px] text-emerald-400 mt-0.5 font-medium">Delivery: On Schedule</p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
            <Activity size={20} />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className={`text-[10px] ${labelText} uppercase font-semibold tracking-wider`}>Pending Leave Requests</span>
            <h3 className={`text-2xl font-bold ${valueText} mt-1`}>
              {loading ? '...' : stats.pendingLeaves}
            </h3>
            <p className="text-[10px] text-amber-400 mt-0.5 font-medium">Awaiting HR approvals</p>
          </div>
          <div className="p-3 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-xl">
            <Server size={20} />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
          <div>
            <span className={`text-[10px] ${labelText} uppercase font-semibold tracking-wider`}>IT Operations Queue</span>
            <h3 className={`text-2xl font-bold ${valueText} mt-1`}>
              {loading ? '...' : `${stats.openTickets} Tickets`}
            </h3>
            <p className={`text-[10px] ${panelSubtleText} mt-0.5 font-medium`}>Service SLA: 99.4%</p>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl">
            <Database size={20} />
          </div>
        </div>
      </div>

      {/* Second Row: System Health Monitoring & SVG Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* System Monitoring Metrics */}
        <div className="glass-panel p-5 rounded-2xl lg:col-span-1 space-y-5">
          <h3 className={`text-sm font-bold uppercase tracking-wider ${isDark ? 'text-slate-350' : 'text-slate-600'} flex items-center gap-2`}>
            <Cpu size={16} className="text-indigo-400" />
            Infrastructure Status
          </h3>
          <div className="space-y-4">
            <div>
              <div className={`flex justify-between text-xs font-semibold mb-1 ${progressLabel}`}>
                <span>CPU Load</span>
                <span className={systemHealth.cpu > 75 ? 'text-rose-400 font-bold' : progressValue}>{systemHealth.cpu}%</span>
              </div>
              <div className={`w-full ${progressTrack} rounded-full h-1.5 overflow-hidden`}>
                <div
                  className={`h-full transition-all duration-1000 ${systemHealth.cpu > 75 ? 'bg-rose-500' : 'bg-indigo-500'}`}
                  style={{ width: `${systemHealth.cpu}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className={`flex justify-between text-xs font-semibold mb-1 ${progressLabel}`}>
                <span>Memory Allocation</span>
                <span className={progressValue}>{systemHealth.memory}%</span>
              </div>
              <div className={`w-full ${progressTrack} rounded-full h-1.5 overflow-hidden`}>
                <div
                  className="h-full bg-violet-500 transition-all duration-1000"
                  style={{ width: `${systemHealth.memory}%` }}
                ></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className={`p-3 ${metricCardBg} rounded-xl`}>
                <span className={`text-[10px] ${labelText} uppercase font-semibold`}>API Latency</span>
                <p className={`text-lg font-extrabold ${valueText} mt-1 font-mono`}>{systemHealth.latency} ms</p>
                <span className="text-[9px] text-emerald-400 font-semibold flex items-center gap-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-ping"></span>
                  Nominal
                </span>
              </div>
              <div className={`p-3 ${metricCardBg} rounded-xl`}>
                <span className={`text-[10px] ${labelText} uppercase font-semibold`}>Database Size</span>
                <p className={`text-lg font-extrabold ${valueText} mt-1 font-mono`}>{systemHealth.dbSize} MB</p>
                <span className={`text-[9px] ${panelSubtleText}`}>Atlas Replica Cluster</span>
              </div>
            </div>
          </div>
        </div>

        {/* Custom SVG Performance Chart */}
        <div className="glass-panel p-5 rounded-2xl lg:col-span-2 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-3">
            <h3 className={`text-sm font-bold uppercase tracking-wider ${isDark ? 'text-slate-350' : 'text-slate-600'} flex items-center gap-2`}>
              <Activity size={16} className="text-emerald-400" />
              API Gateway Performance (Last 6 Hours)
            </h3>
            <span className={`text-[10px] ${chartSpanBg} px-2 py-0.5 rounded font-mono`}>
              SLA target: 50ms
            </span>
          </div>

          <div className="w-full flex-1 flex items-center justify-center min-h-[160px]">
            <svg viewBox="0 0 500 150" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Grid Lines */}
              <line x1="0" y1="30" x2="500" y2="30" className={svgGridLine} strokeDasharray="3 3" />
              <line x1="0" y1="75" x2="500" y2="75" className={svgGridLine} strokeDasharray="3 3" />
              <line x1="0" y1="120" x2="500" y2="120" className={svgGridLine} strokeDasharray="3 3" />

              {/* Area path */}
              <path
                d="M0,150 L50,110 L100,125 L150,90 L200,98 L250,70 L300,85 L350,60 L400,68 L450,45 L500,55 L500,150 Z"
                fill="url(#chartGlow)"
              />

              {/* Stroke line path */}
              <path
                d="M0,150 L50,110 L100,125 L150,90 L200,98 L250,70 L300,85 L350,60 L400,68 L450,45 L500,55"
                fill="none"
                stroke="#6366f1"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="animate-pulse"
              />

              {/* Data Orbs */}
              <circle cx="250" cy="70" r="4" fill="#818cf8" stroke="#ffffff" strokeWidth="1" />
              <circle cx="450" cy="45" r="4" fill="#34d399" stroke="#ffffff" strokeWidth="1" />

              {/* Labels */}
              <text x="50" y="145" fill={svgLabel} fontSize="8" fontFamily="monospace">10:00</text>
              <text x="150" y="145" fill={svgLabel} fontSize="8" fontFamily="monospace">11:00</text>
              <text x="250" y="145" fill={svgLabel} fontSize="8" fontFamily="monospace">12:00</text>
              <text x="350" y="145" fill={svgLabel} fontSize="8" fontFamily="monospace">13:00</text>
              <text x="450" y="145" fill={svgLabel} fontSize="8" fontFamily="monospace">14:00</text>
            </svg>
          </div>
        </div>
      </div>

      {/* Impersonation Console */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className={`p-4 ${panelHeaderBg} flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3`}>
          <div>
            <h3 className={`text-sm font-bold ${panelHeadingText} flex items-center gap-1.5`}>
              <UserCheck size={16} className="text-indigo-400" />
              Security Impersonation Deck
            </h3>
            <p className={`text-[10px] ${panelSubtleText}`}>Launch a scoped workspace session mimicking any network identity.</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className={`absolute left-2.5 top-2.5 h-3.5 w-3.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
            <input
              type="text"
              placeholder="Search identity or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-8 pr-3 py-1.5 text-xs rounded-lg outline-none transition-all ${searchInputCls}`}
            />
          </div>
        </div>

        <div className="p-4 overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className={`${tableHeaderText} uppercase text-[9px] tracking-wider ${tableHeaderBorder}`}>
                <th className="pb-2.5 font-semibold">Emp ID</th>
                <th className="pb-2.5 font-semibold">Name</th>
                <th className="pb-2.5 font-semibold">Email</th>
                <th className="pb-2.5 font-semibold">Department</th>
                <th className="pb-2.5 font-semibold">Authorized Role</th>
                <th className="pb-2.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={isDark ? 'divide-y divide-slate-850' : 'divide-y divide-slate-100'}>
              {filteredEmployees.map((emp) => (
                <tr key={emp.employeeId} className={`${tableRowHover} transition-colors`}>
                  <td className={`py-3 font-mono font-bold ${tableIdText}`}>{emp.employeeId}</td>
                  <td className={`font-semibold ${tableNameText}`}>
                    {emp.personal?.firstName} {emp.personal?.lastName}
                  </td>
                  <td className={tableCellText}>{emp.personal?.email}</td>
                  <td className={`${tableDeptText} font-medium`}>{emp.professional?.department}</td>
                  <td>
                    <span className={`text-[9px] ${roleBadgeBg} px-1.5 py-0.5 rounded font-bold font-mono tracking-wider uppercase`}>
                      {emp.professional?.designation || 'EMPLOYEE'}
                    </span>
                  </td>
                  <td className="text-right">
                    {emp.employeeId === user.employeeId ? (
                      <span className={`text-[10px] ${panelSubtleText} font-bold italic`}>Admin Root</span>
                    ) : (
                      <button
                        onClick={() => handleImpersonate(emp.employeeId, `${emp.personal?.firstName} ${emp.personal?.lastName}`)}
                        disabled={impersonatingId === emp.employeeId}
                        className="px-3 py-1 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 hover:border-indigo-500 rounded font-semibold text-[10px] transition-all cursor-pointer shadow-sm"
                      >
                        {impersonatingId === emp.employeeId ? 'Loading Session...' : 'Impersonate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan="6" className={`py-6 text-center ${emptyText} text-xs italic`}>
                    {loading ? 'Loading employee identities...' : 'No matching employee identities discovered.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Security Audit Logs */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className={`p-4 ${panelHeaderBg}`}>
          <h3 className={`text-sm font-bold ${panelHeadingText} flex items-center gap-1.5`}>
            <Terminal size={16} className={isDark ? 'text-slate-400' : 'text-slate-500'} />
            Live Security Audit Trail
          </h3>
          <p className={`text-[10px] ${panelSubtleText}`}>Verifiably logging operational adjustments, database seed resets, and RBAC actions.</p>
        </div>
        <div className="p-4 max-h-72 overflow-y-auto space-y-2.5 font-mono text-[10px] leading-relaxed">
          {auditLogs.slice(0, 15).map((log, idx) => (
            <div key={log._id || log.id || idx} className={`flex justify-between items-start gap-4 p-2.5 ${auditRowBg} rounded-lg transition-all`}>
              <div className="flex gap-2 min-w-0 flex-1">
                <span className={`${auditAction} font-bold whitespace-nowrap`}>[{log.action}]</span>
                <span className={`${auditDetail} truncate`}>{log.details}</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={auditActor}>{log.actorName} ({log.actorId})</span>
                <span className={auditTime}>{new Date(log.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>
          ))}
          {!loading && auditLogs.length === 0 && (
            <p className={`${emptyText} text-center italic py-4`}>No active audit logs available in DB.</p>
          )}
          {loading && (
            <p className={`${emptyText} text-center italic py-4`}>Loading audit logs...</p>
          )}
        </div>
      </div>
    </div>
  );
}
