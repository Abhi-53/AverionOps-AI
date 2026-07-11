import React, { useState, useEffect } from 'react';
import { useMockDatabase } from '../../context/mockDatabase';
import { useTheme } from '../../context/ThemeContext';
import { Landmark, Users, Calendar, BarChart3, ShieldAlert, Archive, Trash2 } from 'lucide-react';

export default function CompanySetup({ initialTab = 'reports' }) {
  const { employees, tickets, currentUser } = useMockDatabase();
  const { isDark, tokens } = useTheme();
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  const [depts, setDepts] = useState([
    { id: 'DEP001', code: 'HR', name: 'Human Resources', manager: 'Priya Sharma', headcount: 1 },
    { id: 'DEP002', code: 'ENG', name: 'Engineering', manager: 'Amit Verma', headcount: 3 },
    { id: 'DEP003', code: 'FIN', name: 'Finance', manager: 'Neha Gupta', headcount: 1 },
    { id: 'DEP004', code: 'IT', name: 'Information Technology', manager: 'Vikram Singh', headcount: 1 }
  ]);

  const role = currentUser?.role || 'EMPLOYEE';
  const isAdmin = ['SUPER_ADMIN', 'ORG_ADMIN'].includes(role);

  const handleArchiveDept = (id) => {
    const dept = depts.find(d => d.id === id);
    if (dept && dept.headcount > 0) {
      alert(`Security Rule Violation: Cannot delete/archive department "${dept.name}" while employees (${dept.headcount}) are actively assigned. [Enforced BR-10]`);
      return;
    }
    setDepts(prev => prev.filter(d => d.id !== id));
  };

  // KPI aggregates for reports
  const totalEmployees = employees.length;
  const hrCount = employees.filter(e => e.professional.department === 'Human Resources').length;
  const engCount = employees.filter(e => e.professional.department === 'Engineering').length;
  const financeCount = employees.filter(e => e.professional.department === 'Finance').length;
  const itCount = employees.filter(e => e.professional.department === 'Information Technology').length;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className={`text-xl font-bold flex items-center gap-2 ${tokens.textPrimary}`}>
            Organization Management & Reports
          </h1>
          <p className={`text-xs mt-1 ${tokens.textSecondary}`}>
            Configure corporate shifts, review department listings, and examine reports.
          </p>
        </div>

        {/* Tab triggers */}
        <div className={`flex p-1 rounded-lg w-fit text-xs border ${isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-100 border-zinc-200'}`}>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer ${
              activeTab === 'reports' ? 'bg-indigo-600 text-white shadow-sm' : `${tokens.textSecondary} hover:text-indigo-500`
            }`}
          >
            Analytics Reports
          </button>
          <button
            onClick={() => setActiveTab('admin')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer ${
              activeTab === 'admin' ? 'bg-indigo-600 text-white shadow-sm' : `${tokens.textSecondary} hover:text-indigo-500`
            }`}
          >
            Admin settings
          </button>
        </div>
      </div>

      {/* TAB 1: REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Department headcount chart */}
            <div className={`${tokens.card} space-y-4`}>
              <h3 className={`text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 ${tokens.textSecondary}`}>
                <Users size={16} className="text-indigo-400" /> Headcount Distribution
              </h3>
              
              <div className="space-y-3.5 text-xs">
                <div className="space-y-1">
                  <div className="flex justify-between font-medium">
                    <span className={tokens.textPrimary}>Engineering</span>
                    <span className={`${tokens.textSecondary} font-mono`}>{engCount} / {totalEmployees}</span>
                  </div>
                  <div className={`w-full h-2.5 rounded-full overflow-hidden border ${tokens.border} bg-zinc-950/20`}>
                    <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${(engCount/totalEmployees)*100}%` }} />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between font-medium">
                    <span className={tokens.textPrimary}>Human Resources</span>
                    <span className={`${tokens.textSecondary} font-mono`}>{hrCount} / {totalEmployees}</span>
                  </div>
                  <div className={`w-full h-2.5 rounded-full overflow-hidden border ${tokens.border} bg-zinc-950/20`}>
                    <div className="bg-violet-500 h-full rounded-full" style={{ width: `${(hrCount/totalEmployees)*100}%` }} />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between font-medium">
                    <span className={tokens.textPrimary}>Finance</span>
                    <span className={`${tokens.textSecondary} font-mono`}>{financeCount} / {totalEmployees}</span>
                  </div>
                  <div className={`w-full h-2.5 rounded-full overflow-hidden border ${tokens.border} bg-zinc-950/20`}>
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${(financeCount/totalEmployees)*100}%` }} />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between font-medium">
                    <span className={tokens.textPrimary}>IT Services</span>
                    <span className={`${tokens.textSecondary} font-mono`}>{itCount} / {totalEmployees}</span>
                  </div>
                  <div className={`w-full h-2.5 rounded-full overflow-hidden border ${tokens.border} bg-zinc-950/20`}>
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: `${(itCount/totalEmployees)*100}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Monthly payroll cost trend */}
            <div className={`${tokens.card} space-y-4`}>
              <h3 className={`text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 ${tokens.textSecondary}`}>
                <Landmark size={16} className="text-indigo-400" /> Monthly Payroll CTC Logs
              </h3>

              <div className="space-y-3.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className={tokens.textSecondary}>June 2026</span>
                  <div className="flex items-center gap-2">
                    <span className={`font-mono font-bold ${tokens.textPrimary}`}>₹5,85,000</span>
                    <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-450 rounded text-[9px] font-bold border border-emerald-500/20">PAID</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className={tokens.textSecondary}>May 2026</span>
                  <div className="flex items-center gap-2">
                    <span className={`font-mono font-bold ${tokens.textPrimary}`}>₹5,85,000</span>
                    <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-450 rounded text-[9px] font-bold border border-emerald-500/20">PAID</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className={tokens.textMuted}>April 2026</span>
                  <div className="flex items-center gap-2">
                    <span className={`font-mono ${tokens.textSecondary}`}>₹4,90,000</span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] border ${tokens.badgeNeutral}`}>ARCHIVED</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ADMIN */}
      {activeTab === 'admin' && (
        <div className="space-y-6">
          {!isAdmin ? (
            <div className={`${tokens.card} text-center max-w-lg mx-auto`}>
              <ShieldAlert className="text-zinc-500 mx-auto mb-3" size={32} />
              <h3 className={`text-sm font-bold ${tokens.textPrimary}`}>Access Restricted</h3>
              <p className={`text-xs mt-1 leading-normal ${tokens.textSecondary}`}>
                Department config, shifts, and holiday calendars are administrative parameters. Under the system's RBAC matrix, access is restricted to Organization Admins.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Department config list */}
              <div className={`${tokens.card} space-y-4`}>
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${tokens.textSecondary}`}>Departments Directory</h3>
                <div className="space-y-3">
                  {depts.map((d) => (
                    <div key={d.id} className={`p-4 rounded-xl flex items-center justify-between gap-4 text-xs border ${tokens.border} bg-zinc-950/10`}>
                      <div>
                        <h4 className={`font-bold ${tokens.textPrimary}`}>{d.name} ({d.code})</h4>
                        <p className={`text-[10px] mt-0.5 ${tokens.textSecondary}`}>Manager: {d.manager} &bull; Headcount: {d.headcount}</p>
                      </div>
                      <button
                        onClick={() => handleArchiveDept(d.id)}
                        className={`p-1.5 rounded cursor-pointer ${tokens.buttonSecondary}`}
                        title="Soft Archive Department"
                      >
                        <Archive size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Holiday Calendar */}
              <div className={`${tokens.card} space-y-4`}>
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${tokens.textSecondary}`}>Holiday Calendar 2026</h3>
                <div className={`divide-y ${tokens.divide} text-xs`}>
                  <div className="py-2.5 flex justify-between">
                    <span className={`font-medium ${tokens.textPrimary}`}>New Year's Day</span>
                    <span className={`font-mono ${tokens.textSecondary}`}>2026-01-01</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className={`font-medium ${tokens.textPrimary}`}>Republic Day</span>
                    <span className={`font-mono ${tokens.textSecondary}`}>2026-01-26</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className={`font-medium ${tokens.textPrimary}`}>Independence Day</span>
                    <span className={`font-mono ${tokens.textSecondary}`}>2026-08-15</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className={`font-medium ${tokens.textPrimary}`}>Gandhi Jayanti</span>
                    <span className={`font-mono ${tokens.textSecondary}`}>2026-10-02</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
