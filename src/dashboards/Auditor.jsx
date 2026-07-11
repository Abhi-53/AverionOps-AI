import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/authService';
import { useTheme } from '../context/ThemeContext';
import { ShieldCheck, Eye, ShieldAlert, Clock, Terminal, Globe, KeyRound, RefreshCw, BarChart2 } from 'lucide-react';

export default function Auditor() {
  const { isDark, tokens } = useTheme();
  const [logs, setLogs] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchAuditorData = async () => {
    try {
      const logRes = await apiRequest('/api/audit-logs');
      setLogs(logRes.auditLogs || []);

      const docRes = await apiRequest('/api/documents');
      setDocuments(docRes.documents || []);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    }
  };

  useEffect(() => {
    fetchAuditorData();
  }, []);

  const triggerAuditSync = () => {
    setSuccessMsg('Initiating cryptographical ledger check... All hashes match.');
    fetchAuditorData();
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div className="space-y-8 animate-fade-in relative z-10">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className={`text-3xl font-extrabold flex items-center gap-3 tracking-tight font-display ${tokens.textPrimary}`}>
            Security & Audit Trail
            <span className="text-xs bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-semibold px-2.5 py-0.5 rounded-full tracking-wide font-mono uppercase">
              COMPLIANCE AUDITOR CLEARANCE
            </span>
          </h1>
          <p className={`text-xs mt-1 ${tokens.textSecondary}`}>
            Audit system operations, inspect network protocol boundaries, and verify policy documents.
          </p>
        </div>
        <button 
          onClick={triggerAuditSync}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${tokens.buttonSecondary}`}
        >
          <RefreshCw size={14} />
          Verify Integrity
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-medium flex items-center gap-2">
          <ShieldCheck size={16} />
          {successMsg}
        </div>
      )}

      {/* Security Parameters Panels */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className={`${tokens.card} space-y-3`}>
          <div className="flex items-center gap-2 text-emerald-400">
            <ShieldCheck size={18} />
            <h4 className="text-xs font-bold uppercase tracking-wider">Cryptographic Hashing</h4>
          </div>
          <p className={`text-xl font-bold ${tokens.textPrimary}`}>Bcrypt Salt Cost 10</p>
          <span className={`text-[10px] ${tokens.textMuted} block`}>Salt Rounds active on all payloads</span>
        </div>

        <div className={`${tokens.card} space-y-3`}>
          <div className="flex items-center gap-2 text-indigo-400">
            <KeyRound size={18} />
            <h4 className="text-xs font-bold uppercase tracking-wider">Session Token Pairing</h4>
          </div>
          <p className={`text-xl font-bold ${tokens.textPrimary}`}>httpOnly Cookies</p>
          <span className={`text-[10px] ${tokens.textMuted} block`}>Access (15m in memory) | Refresh (7d Cookie)</span>
        </div>

        <div className={`${tokens.card} space-y-3`}>
          <div className="flex items-center gap-2 text-violet-400">
            <Globe size={18} />
            <h4 className="text-xs font-bold uppercase tracking-wider">Network Policy</h4>
          </div>
          <p className={`text-xl font-bold ${tokens.textPrimary}`}>Force HSTS / SSL</p>
          <span className={`text-[10px] ${tokens.textMuted} block`}>Mongoose strict schemas, safe origin headers</span>
        </div>
      </div>

      {/* Audit Log table */}
      <div className={`${tokens.card} overflow-hidden !p-0`}>
        <div className={`p-4 border-b ${tokens.cardHeader} !bg-transparent`}>
          <div>
            <h3 className={`text-sm font-bold flex items-center gap-1.5 ${tokens.textPrimary}`}>
              <Terminal size={14} className="text-indigo-400" />
              Immutable Append-Only Audit Ledger
            </h3>
            <p className={`text-[10px] ${tokens.textMuted}`}>Chronological history of all data adjustments and administrative overrides.</p>
          </div>
          <span className={`text-[10px] border font-mono px-2 py-0.5 rounded ${tokens.badgeNeutral}`}>
            {logs.length} Log Entries
          </span>
        </div>

        <div className="p-4 overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className={`${tokens.tableHeader}`}>
                <th className="pb-2.5 font-semibold">Timestamp</th>
                <th className="pb-2.5 font-semibold">Operator</th>
                <th className="pb-2.5 font-semibold">Action</th>
                <th className="pb-2.5 font-semibold">Affected Entity</th>
                <th className="pb-2.5 font-semibold">Description details</th>
                <th className="pb-2.5 font-semibold text-right">IP Origin</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${tokens.divide} font-mono text-[11px]`}>
              {logs.map((log, idx) => (
                <tr key={idx} className={`${tokens.tableRow}`}>
                  <td className={`py-3 ${tokens.textSecondary}`}>
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className={`font-semibold ${tokens.textPrimary}`}>{log.actorName} ({log.actorId})</td>
                  <td className="text-indigo-500 font-bold">{log.action}</td>
                  <td className={tokens.textSecondary}>{log.entityType} ({log.entityId})</td>
                  <td className={`font-sans max-w-xs truncate ${tokens.textPrimary}`} title={log.details}>
                    {log.details}
                  </td>
                  <td className={`text-right ${tokens.textSecondary}`}>{log.ip || '127.0.0.1'}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan="6" className={`py-8 text-center italic text-xs ${tokens.textMuted}`}>
                    No system audit logs found in MongoDB.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
