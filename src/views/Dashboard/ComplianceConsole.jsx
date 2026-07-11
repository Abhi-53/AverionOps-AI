import React, { useState, useEffect } from 'react';
import { useMockDatabase } from '../../context/mockDatabase';
import { Shield, FileText, Upload, Folder, Trash, Eye, ShieldAlert } from 'lucide-react';

export default function ComplianceConsole({ initialTab = 'documents' }) {
  const { documents, uploadDocument, deleteDocument, auditLogs, currentUser } = useMockDatabase();
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  const [showDocForm, setShowDocForm] = useState(false);
  const [docData, setDocData] = useState({ title: '', category: 'Policies', visibility: 'ORGANIZATION' });

  const role = currentUser?.role || 'EMPLOYEE';
  const isAuditor = ['AUDITOR', 'SUPER_ADMIN'].includes(role);

  // Scoped documents list based on role / department / owner
  const visibleDocs = documents.filter(doc => {
    if (role === 'SUPER_ADMIN' || role === 'HR_MANAGER' || isAuditor) return true;
    if (doc.visibility === 'ORGANIZATION') return true;
    if (doc.visibility === 'PRIVATE' && doc.ownerId === currentUser.employeeId) return true;
    if (doc.visibility === 'DEPARTMENT' && currentUser.dept === 'Engineering' && doc.category === 'Technical Specs') return true;
    return false;
  });

  const handleUploadDoc = (e) => {
    e.preventDefault();
    if (!docData.title) return;

    uploadDocument(docData.title, docData.category, docData.visibility);
    setShowDocForm(false);
    setDocData({ title: '', category: 'Policies', visibility: 'ORGANIZATION' });
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            Compliance & Document Center
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Access secure document repositories and review append-only compliance logs.
          </p>
        </div>

        {/* Tab triggers */}
        <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-lg w-fit text-xs">
          <button
            onClick={() => setActiveTab('documents')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
              activeTab === 'documents' ? 'bg-indigo-600 text-white shadow-glow-indigo' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Document Library
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
              activeTab === 'audit' ? 'bg-indigo-600 text-white shadow-glow-indigo' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Compliance Audit Log
          </button>
        </div>
      </div>

      {/* TAB 1: DOCUMENTS */}
      {activeTab === 'documents' && (
        <div className="space-y-6">
          <div className="flex gap-4">
            <button
              onClick={() => setShowDocForm(!showDocForm)}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-650 hover:bg-indigo-600 text-white font-semibold rounded-lg text-xs transition-colors"
            >
              <Upload size={14} /> Upload Document
            </button>
          </div>

          {/* Upload Form */}
          {showDocForm && (
            <form onSubmit={handleUploadDoc} className="glass-panel p-6 rounded-2xl border border-slate-850 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400">Document Title</label>
                <input
                  type="text"
                  placeholder="e.g. Employee_Handbook_v2"
                  value={docData.title}
                  onChange={(e) => setDocData({ ...docData, title: e.target.value })}
                  className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-200 rounded"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Category Folder</label>
                <select
                  value={docData.category}
                  onChange={(e) => setDocData({ ...docData, category: e.target.value })}
                  className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-300 rounded"
                >
                  <option value="Policies">Company Policies</option>
                  <option value="Contracts">Employment Contracts</option>
                  <option value="Technical Specs">Technical Specs</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Visibility Scope</label>
                <select
                  value={docData.visibility}
                  onChange={(e) => setDocData({ ...docData, visibility: e.target.value })}
                  className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-300 rounded"
                >
                  <option value="ORGANIZATION">Organization Wide (read-only)</option>
                  <option value="DEPARTMENT">Department Shared</option>
                  <option value="PRIVATE">Private (Owner + HR only)</option>
                </select>
              </div>
              <div className="md:col-span-3 flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-semibold"
                >
                  Confirm Upload (Cloudinary)
                </button>
              </div>
            </form>
          )}

          {/* Files grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {visibleDocs.map((doc) => (
              <div key={doc.id} className="glass-panel p-5 rounded-2xl border border-slate-850 flex flex-col justify-between space-y-4 hover:border-slate-700/60 transition-all">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-indigo-500/10 text-indigo-400 border border-indigo-650 rounded-lg">
                      <Folder size={16} />
                    </div>
                    <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded border border-slate-850 text-slate-400 font-mono">
                      {doc.category}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-200 text-xs truncate" title={doc.fileName}>
                    {doc.fileName}
                  </h4>
                  <p className="text-[10px] text-slate-500">Size: {doc.size} &bull; Uploaded: {doc.uploadedAt}</p>
                </div>

                <div className="pt-3 border-t border-slate-850/50 flex justify-between items-center text-[10px]">
                  <span className={`px-1.5 py-0.5 rounded font-bold ${
                    doc.visibility === 'ORGANIZATION' 
                      ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/10'
                      : doc.visibility === 'DEPARTMENT'
                      ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/10'
                      : 'bg-rose-500/10 text-rose-455 border border-rose-500/10'
                  }`}>
                    {doc.visibility}
                  </span>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => alert(`Simulating file preview for: ${doc.fileName}`)}
                      className="p-1 bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-100 rounded"
                    >
                      <Eye size={12} />
                    </button>
                    {(role === 'SUPER_ADMIN' || role === 'HR_MANAGER' || doc.ownerId === currentUser.employeeId) && (
                      <button
                        onClick={() => deleteDocument(doc.id)}
                        className="p-1 bg-slate-900 border border-slate-800 text-rose-400 hover:text-rose-350 rounded"
                      >
                        <Trash size={12} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: AUDIT LOG */}
      {activeTab === 'audit' && (
        <div className="space-y-6">
          {!isAuditor ? (
            <div className="p-8 text-center bg-slate-900/20 border border-slate-900 rounded-2xl max-w-lg mx-auto">
              <ShieldAlert className="text-slate-500 mx-auto mb-3" size={32} />
              <h3 className="text-sm font-bold text-slate-300">Access Restricted</h3>
              <p className="text-xs text-slate-500 mt-1 leading-normal">
                Under the platform's security compliance model, the immutable Audit Log is restricted. Access requires Auditor or Super Admin clearance to protect transaction accountability.
              </p>
            </div>
          ) : (
            <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Shield size={16} className="text-indigo-400 animate-pulse" /> Append-Only Compliance Logs
                </h3>
                <span className="text-[10px] text-emerald-450 border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-0.5 rounded font-mono">
                  Clearance: Auditor Scoped
                </span>
              </div>

              <div className="overflow-x-auto border border-slate-850 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-850 bg-slate-950/50 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                      <th className="p-3">Actor</th>
                      <th className="p-3">Action</th>
                      <th className="p-3">Entity Type</th>
                      <th className="p-3">IP Address</th>
                      <th className="p-3">Timestamp</th>
                      <th className="p-3">Log Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850/30 text-xs text-slate-300 font-mono">
                    {auditLogs.map((log, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/10">
                        <td className="p-3 text-slate-200 font-sans font-semibold">{log.actorName} ({log.actorId})</td>
                        <td className="p-3">
                          <span className="text-indigo-400 font-bold">{log.action}</span>
                        </td>
                        <td className="p-3 text-slate-400">{log.entityType}</td>
                        <td className="p-3 text-slate-550 text-slate-500">{log.ip}</td>
                        <td className="p-3 text-slate-550 text-slate-500">{log.timestamp.replace('T', ' ').substr(0, 19)}</td>
                        <td className="p-3 text-slate-300 font-sans">"{log.details}"</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
