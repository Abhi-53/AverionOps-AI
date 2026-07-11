import React, { useState } from 'react';
import { useMockDatabase } from '../../context/mockDatabase';
import { Banknote, FileText, Download, Check, RefreshCw, AlertCircle } from 'lucide-react';

export default function PayrollOperations() {
  const { 
    payslips, payrollRuns, generatePayrollRun, 
    approvePayrollRun, currentUser, employees 
  } = useMockDatabase();
  const [selectedMonth, setSelectedMonth] = useState('2026-07');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [selectedSlip, setSelectedSlip] = useState(null);

  const role = currentUser?.role || 'EMPLOYEE';
  const isFinance = ['FINANCE', 'SUPER_ADMIN'].includes(role);
  
  // Scoped views
  const mySlips = payslips.filter(s => s.employeeId === currentUser?.employeeId);
  const draftRuns = payrollRuns.filter(r => r.status === 'DRAFT');

  const handleGeneratePayroll = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    try {
      generatePayrollRun(selectedMonth);
      setSuccessMsg(`Draft payroll generated for period: ${selectedMonth}. Forwarded for review.`);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleApprovePayroll = (runId) => {
    approvePayrollRun(runId);
    setSuccessMsg('Payroll run finalized. Payslips released to employee self-service portals.');
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          Payroll & Payslips
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Review salary structures, process monthly runs, and access digital payslips.
        </p>
      </div>

      {/* Finance operations desk */}
      {isFinance && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Generation form */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-4 lg:col-span-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Generate Monthly Payroll</h3>
            {errorMsg && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-455 text-rose-400 rounded-lg text-[10px] flex items-center gap-1.5 leading-normal">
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
            <form onSubmit={handleGeneratePayroll} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400">Pay Period</label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 text-slate-300 rounded focus:outline-none cursor-pointer"
                >
                  <option value="2026-07">July 2026 (Active Period)</option>
                  <option value="2026-08">August 2026</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-indigo-650 hover:bg-indigo-600 text-white font-semibold rounded text-xs transition-colors"
              >
                <RefreshCw size={12} /> Run Payroll Calculator
              </button>
            </form>
          </div>

          {/* Draft batch review list */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-4 lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Draft Batches Awaiting Release</h3>
            <div className="space-y-3">
              {draftRuns.map((run) => {
                const slipsCount = payslips.filter(s => s.payrollRunId === run.id).length;
                return (
                  <div key={run.id} className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-between gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">Pay Period: {run.month}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">Contains {slipsCount} computed employee slips &bull; Status: Draft Review</p>
                    </div>
                    <button
                      onClick={() => handleApprovePayroll(run.id)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-semibold transition-colors flex items-center gap-1"
                    >
                      <Check size={12} /> Approve & Release Payslips
                    </button>
                  </div>
                );
              })}
              {draftRuns.length === 0 && (
                <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-850 rounded-xl">
                  No draft runs currently awaiting approval.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Payslips Ledger */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {isFinance ? 'All Employee Payslips Ledger' : 'My Published Payslips'}
        </h3>
        <div className="overflow-x-auto border border-slate-850 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-850 bg-slate-950/50 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                {!isFinance && <th className="p-3">Period</th>}
                {isFinance && <th className="p-3">Employee</th>}
                {isFinance && <th className="p-3">Period</th>}
                <th className="p-3">Basic Salary</th>
                <th className="p-3">HRA Allowance</th>
                <th className="p-3">Deductions</th>
                <th className="p-3">Net Disbursed</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850/30 text-xs text-slate-300">
              {(isFinance ? payslips : mySlips).map((slip) => {
                const totalDeduct = slip.pf + slip.professionalTax + slip.incomeTax;
                return (
                  <tr key={slip.id} className="hover:bg-slate-900/10">
                    {isFinance && <td className="p-3 font-mono font-semibold">{slip.employeeId}</td>}
                    <td className="p-3 font-mono">{slip.period}</td>
                    <td className="p-3 font-mono">₹{slip.basicSalary.toLocaleString()}</td>
                    <td className="p-3 font-mono">₹{slip.hra.toLocaleString()}</td>
                    <td className="p-3 font-mono text-rose-455 text-rose-400">₹{totalDeduct.toLocaleString()}</td>
                    <td className="p-3 font-mono font-bold text-slate-100">₹{slip.netSalary.toLocaleString()}</td>
                    <td className="p-3">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        slip.status === 'PAID' 
                          ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20' 
                          : 'bg-amber-500/10 text-amber-450 border border-amber-500/20'
                      }`}>
                        {slip.status}
                      </span>
                    </td>
                    <td className="p-3 flex gap-2">
                      <button
                        onClick={() => setSelectedSlip(slip)}
                        className="px-2 py-1 bg-slate-900 border border-slate-800 text-[10px] text-slate-300 hover:text-slate-100 rounded"
                      >
                        Itemized view
                      </button>
                    </td>
                  </tr>
                );
              })}
              {(isFinance ? payslips : mySlips).length === 0 && (
                <tr>
                  <td colSpan="9" className="p-4 text-center text-slate-500 text-xs">No payslips found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slip Breakdown Modal */}
      {selectedSlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-slate-200 text-sm flex items-center gap-1.5">
                <FileText size={16} className="text-indigo-400" /> Payslip Breakdown
              </h3>
              <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20 font-mono font-bold">
                {selectedSlip.period}
              </span>
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-4 text-xs">
              <div className="space-y-2">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Earnings</span>
                <div className="flex justify-between">
                  <span className="text-slate-400">Basic Salary</span>
                  <span className="font-mono text-slate-200">₹{selectedSlip.basicSalary.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">HRA Allowance</span>
                  <span className="font-mono text-slate-200">₹{selectedSlip.hra.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Overtime Earnings</span>
                  <span className="font-mono text-slate-200">₹{selectedSlip.overtime.toLocaleString()}</span>
                </div>
                {selectedSlip.bonus > 0 && (
                  <div className="flex justify-between text-emerald-450 text-emerald-450">
                    <span className="text-emerald-400">Performance Bonus</span>
                    <span className="font-mono text-emerald-400">₹{selectedSlip.bonus.toLocaleString()}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2 border-t border-slate-800/60 pt-3">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Statutory Deductions</span>
                <div className="flex justify-between">
                  <span className="text-slate-400">Provident Fund (PF)</span>
                  <span className="font-mono text-rose-455 text-rose-400">-₹{selectedSlip.pf.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Income Tax (TDS)</span>
                  <span className="font-mono text-rose-455 text-rose-400">-₹{selectedSlip.incomeTax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Professional Tax</span>
                  <span className="font-mono text-rose-455 text-rose-400">-₹{selectedSlip.professionalTax.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex justify-between border-t border-slate-800 pt-3 text-sm font-bold bg-slate-950/40 p-2.5 rounded-lg border border-slate-850">
                <span className="text-slate-300">Net Disbursed Pay</span>
                <span className="text-indigo-400 font-mono">₹{selectedSlip.netSalary.toLocaleString()}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  alert('Generating payslip PDF download... [SUCCESS]');
                  setSelectedSlip(null);
                }}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-indigo-655 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-semibold"
              >
                <Download size={14} /> Download PDF
              </button>
              <button
                onClick={() => setSelectedSlip(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-slate-200 rounded text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
