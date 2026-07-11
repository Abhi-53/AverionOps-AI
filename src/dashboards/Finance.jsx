import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/authService';
import { useTheme } from '../context/ThemeContext';
import { 
  Banknote, Calendar, CheckCircle, Award, Plus,
  FileText, Landmark, Clock, ArrowRight, RefreshCw, BarChart2, ShieldAlert
} from 'lucide-react';

export default function Finance() {
  const { isDark, tokens } = useTheme();
  const [runs, setRuns] = useState([]);
  const [payslips, setPayslips] = useState([]);
  const [payoutStats, setPayoutStats] = useState({
    totalCommitment: 0,
    activeContracts: 0
  });

  const [period, setPeriod] = useState('July 2026');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [processing, setProcessing] = useState(false);

  const fetchFinanceData = async () => {
    try {
      const data = await apiRequest('/api/payroll');
      setRuns(data.runs || []);
      setPayslips(data.payslips || []);

      const structures = data.structures || {};
      const values = Object.values(structures);
      const totalCommitment = values.reduce((sum, s) => sum + s.basicSalary + s.hra + s.otherAllowances, 0);

      setPayoutStats({
        totalCommitment: totalCommitment || 545000,
        activeContracts: values.length || 8
      });
    } catch (err) {
      console.error('Failed to load payroll details:', err);
    }
  };

  useEffect(() => {
    fetchFinanceData();
  }, []);

  const handleGeneratePayroll = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setProcessing(true);
    try {
      await apiRequest('/api/payroll/run', {
        method: 'POST',
        body: JSON.stringify({ month: period })
      });
      setSuccessMsg(`Draft payroll batch for ${period} generated successfully.`);
      fetchFinanceData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to trigger payroll run.');
    } finally {
      setProcessing(false);
    }
  };

  const handleApprovePayroll = async (runId) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await apiRequest(`/api/payroll/${runId}/approve`, { method: 'POST' });
      setSuccessMsg('Payroll run approved and payslips disbursed.');
      fetchFinanceData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to release payslips.');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in relative z-10">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className={`text-3xl font-extrabold flex items-center gap-3 tracking-tight font-display ${tokens.textPrimary}`}>
            Finance Operations
            <span className="text-xs bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-semibold px-2.5 py-0.5 rounded-full tracking-wide font-mono uppercase">
              FINANCE EXECUTIVE CLEARANCE
            </span>
          </h1>
          <p className={`text-xs mt-1 ${tokens.textSecondary}`}>
            Publish payroll contracts, disburse monthly employee payslips, and review corporate ledger reserves.
          </p>
        </div>
        <button 
          onClick={fetchFinanceData}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${tokens.buttonSecondary}`}
        >
          <RefreshCw size={14} />
          Sync Ledger
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-medium flex items-center gap-2">
          <CheckCircle size={16} />
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-405 text-rose-400 rounded-xl text-xs font-medium flex items-center gap-2">
          <ShieldAlert size={16} />
          {errorMsg}
        </div>
      )}

      {/* KPI stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className={`${tokens.card} flex items-center justify-between col-span-1 sm:col-span-2`}>
          <div>
            <span className={`text-[10px] uppercase font-semibold tracking-wider ${tokens.textMuted}`}>Payroll Payout Commitment</span>
            <h3 className="text-2xl font-black text-indigo-500 mt-1 font-mono">
              ₹{payoutStats.totalCommitment.toLocaleString()} / mo
            </h3>
            <p className={`text-[10px] mt-0.5 ${tokens.textSecondary}`}>Aggregated across {payoutStats.activeContracts} active employment agreements</p>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl">
            <Banknote size={24} />
          </div>
        </div>

        <div className={`${tokens.card} flex items-center justify-between col-span-1`}>
          <div>
            <span className={`text-[10px] uppercase font-semibold tracking-wider ${tokens.textMuted}`}>Recent Payroll State</span>
            <h3 className={`text-xl font-bold mt-1 ${tokens.textPrimary}`}>
              {runs.find(r => r.status === 'RELEASED')?.month || 'June 2026'}
            </h3>
            <p className="text-[10px] text-emerald-500 mt-0.5 font-semibold">Disbursed successfully</p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
            <CheckCircle size={20} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Generate payroll form */}
        <div className={`${tokens.card} space-y-4 lg:col-span-1`}>
          <div className={`flex items-center gap-2 border-b pb-2 ${tokens.border}`}>
            <Plus size={16} className="text-indigo-400" />
            <h3 className={`text-xs font-bold uppercase tracking-wider ${tokens.textPrimary}`}>Initialize Payroll Cycle</h3>
          </div>
          
          <form onSubmit={handleGeneratePayroll} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className={tokens.label}>Target Month</label>
              <input
                type="text"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className={tokens.input}
                placeholder="July 2026"
              />
            </div>
            <button
              type="submit"
              disabled={processing}
              className={tokens.buttonPrimary}
            >
              {processing ? 'Processing Pay-slabs...' : 'Generate Payroll Draft'}
            </button>
          </form>
        </div>

        {/* Operational Cycles */}
        <div className={`${tokens.card} lg:col-span-2 overflow-hidden flex flex-col justify-between !p-0`}>
          <div className={`p-4 border-b ${tokens.cardHeader} !bg-transparent`}>
            <h3 className={`text-xs font-bold uppercase tracking-wider ${tokens.textPrimary}`}>Operational Pay Cycles</h3>
          </div>
          <div className={`p-4 divide-y ${tokens.divide} max-h-60 overflow-y-auto space-y-3`}>
            {runs.map((run) => (
              <div key={run.id} className="py-3 flex justify-between items-center text-xs first:pt-0">
                <div>
                  <span className={`font-semibold block ${tokens.textPrimary}`}>Cycle Period: {run.month}</span>
                  <span className={`block ${tokens.textMuted}`}>ID: {run.id} | Status Check</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-[9px] px-2 py-0.5 rounded font-mono font-bold uppercase border ${
                    run.status === 'RELEASED' ? tokens.badgeSuccess : tokens.badgeWarning
                  }`}>
                    {run.status}
                  </span>
                  {run.status === 'DRAFT' && (
                    <button
                      onClick={() => handleApprovePayroll(run.id)}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold text-[10px] uppercase shadow-md cursor-pointer transition-colors"
                    >
                      Disburse Pay
                    </button>
                  )}
                </div>
              </div>
            ))}
            {runs.length === 0 && (
              <p className={`text-center py-8 text-xs italic ${tokens.textMuted}`}>No pay records located in ledger.</p>
            )}
          </div>
        </div>
      </div>

      {/* SVG Budgeting allocation */}
      <div className={`${tokens.card} space-y-4`}>
        <h3 className={`text-sm font-bold uppercase tracking-wider flex items-center gap-1.5 ${tokens.textPrimary}`}>
          <BarChart2 size={16} className="text-indigo-400" />
          Tenant Payout Structure Analysis
        </h3>
        <div className="w-full flex items-center justify-center py-2">
          <svg viewBox="0 0 400 120" className="w-full h-full max-h-[120px]">
            {/* Pie layout slice indicators */}
            <rect x="20" y="20" width="12" height="12" fill="#6366f1" rx="2" />
            <text x="40" y="30" fill={tokens.chartLabel} fontSize="9">Basic Salary Allocation (65%)</text>

            <rect x="20" y="50" width="12" height="12" fill="#a78bfa" rx="2" />
            <text x="40" y="60" fill={tokens.chartLabel} fontSize="9">House Rent Allowances (22%)</text>

            <rect x="20" y="80" width="12" height="12" fill="#34d399" rx="2" />
            <text x="40" y="90" fill={tokens.chartLabel} fontSize="9">Reimbursements & Perks (13%)</text>
            
            {/* Visual Ring representation */}
            <circle cx="300" cy="60" r="40" fill="none" stroke={tokens.chartGrid} strokeWidth="15" />
            <circle cx="300" cy="60" r="40" fill="none" stroke="#6366f1" strokeWidth="15" strokeDasharray="163 251" strokeDashoffset="0" />
            <circle cx="300" cy="60" r="40" fill="none" stroke="#a78bfa" strokeWidth="15" strokeDasharray="55 251" strokeDashoffset="-163" />
            <circle cx="300" cy="60" r="40" fill="none" stroke="#34d399" strokeWidth="15" strokeDasharray="33 251" strokeDashoffset="-218" />
          </svg>
        </div>
      </div>
    </div>
  );
}
