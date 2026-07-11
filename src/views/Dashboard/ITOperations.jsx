import React, { useState, useEffect } from 'react';
import { useMockDatabase } from '../../context/mockDatabase';
import { 
  Monitor, HelpCircle, Plus, UserPlus, CornerDownLeft, 
  CheckCircle, MessageSquare, AlertCircle, Info 
} from 'lucide-react';

export default function ITOperations({ initialTab = 'assets' }) {
  const { 
    assets, setAssets, registerAsset, assignAsset, returnAsset,
    tickets, setTickets, raiseTicket, assignTicket, updateTicketStatus, addTicketComment,
    currentUser, employees 
  } = useMockDatabase();

  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  const [showAssetForm, setShowAssetForm] = useState(false);
  const [newAsset, setNewAsset] = useState({ assetTag: '', name: '', category: 'Laptops', model: '', serialNumber: '', purchaseDate: '' });

  const [showAssignModal, setShowAssignModal] = useState(null); // holds asset object if assigning
  const [assigneeId, setAssigneeId] = useState('EMP004');

  const [showTicketForm, setShowTicketForm] = useState(false);
  const [newTicket, setNewTicket] = useState({ category: 'IT', subject: '', description: '', priority: 'MEDIUM' });

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [commentText, setCommentText] = useState('');

  const role = currentUser?.role || 'EMPLOYEE';
  const isIT = ['IT_ADMIN', 'SUPER_ADMIN'].includes(role);
  const isHR = role === 'HR_MANAGER';

  // Scoped assets & tickets
  const myAssets = assets.filter(a => a.assignedTo === currentUser?.employeeId);
  const myTickets = tickets.filter(t => t.raisedBy === currentUser?.employeeId);
  
  // IT Admin sees IT tickets, HR Manager sees HR tickets. Super Admin sees all.
  const visibleTickets = tickets.filter(t => {
    if (role === 'SUPER_ADMIN') return true;
    if (isIT) return t.category === 'IT';
    if (isHR) return t.category === 'HR';
    return t.raisedBy === currentUser?.employeeId;
  });

  const handleRegisterAsset = (e) => {
    e.preventDefault();
    if (!newAsset.assetTag || !newAsset.name || !newAsset.serialNumber) return;

    registerAsset(
      newAsset.assetTag,
      newAsset.name,
      newAsset.category,
      newAsset.model,
      newAsset.serialNumber,
      newAsset.purchaseDate || new Date().toISOString().split('T')[0]
    );

    setShowAssetForm(false);
    setNewAsset({ assetTag: '', name: '', category: 'Laptops', model: '', serialNumber: '', purchaseDate: '' });
  };

  const handleAssign = () => {
    if (!showAssignModal) return;
    assignAsset(showAssignModal.id, assigneeId);
    setShowAssignModal(null);
  };

  const handleRaiseTicket = (e) => {
    e.preventDefault();
    if (!newTicket.subject || !newTicket.description) return;

    raiseTicket(
      newTicket.category,
      newTicket.subject,
      newTicket.description,
      newTicket.priority
    );

    setShowTicketForm(false);
    setNewTicket({ category: 'IT', subject: '', description: '', priority: 'MEDIUM' });
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!commentText.trim() || !selectedTicket) return;

    addTicketComment(selectedTicket.id, commentText);
    setCommentText('');
    
    // sync modal
    setSelectedTicket(prev => ({
      ...prev,
      comments: [...prev.comments, {
        authorId: currentUser.employeeId,
        authorName: currentUser.name,
        text: commentText,
        date: new Date().toISOString()
      }]
    }));
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            IT Operations & Support
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage corporate hardware inventory and support desk ticket queues.
          </p>
        </div>

        {/* Tab triggers */}
        <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-lg w-fit text-xs">
          <button
            onClick={() => setActiveTab('assets')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
              activeTab === 'assets' ? 'bg-indigo-600 text-white shadow-glow-indigo' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Asset Registry
          </button>
          <button
            onClick={() => setActiveTab('tickets')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
              activeTab === 'tickets' ? 'bg-indigo-600 text-white shadow-glow-indigo' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Help Desk Queue
          </button>
        </div>
      </div>

      {/* TAB 1: ASSETS */}
      {activeTab === 'assets' && (
        <div className="space-y-6">
          {/* IT Admin Console */}
          {isIT && (
            <div className="flex gap-4">
              <button
                onClick={() => setShowAssetForm(!showAssetForm)}
                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-650 hover:bg-indigo-600 text-white font-semibold rounded-lg text-xs transition-colors"
              >
                <Plus size={14} /> Register New Asset
              </button>
            </div>
          )}

          {/* Asset registration form */}
          {showAssetForm && isIT && (
            <form onSubmit={handleRegisterAsset} className="glass-panel p-6 rounded-2xl border border-slate-850 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400">Asset Tag (unique)</label>
                <input
                  type="text"
                  placeholder="e.g. AST-MBP-2026-99"
                  value={newAsset.assetTag}
                  onChange={(e) => setNewAsset({ ...newAsset, assetTag: e.target.value })}
                  className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-200 rounded"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Asset Name</label>
                <input
                  type="text"
                  placeholder="e.g. MacBook Pro 16"
                  value={newAsset.name}
                  onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
                  className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-200 rounded"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Category</label>
                <select
                  value={newAsset.category}
                  onChange={(e) => setNewAsset({ ...newAsset, category: e.target.value })}
                  className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-300 rounded"
                >
                  <option value="Laptops">Laptops</option>
                  <option value="Monitors">Monitors</option>
                  <option value="Tablets">Tablets</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Model / Specs</label>
                <input
                  type="text"
                  placeholder="Apple M3 Max, 32GB RAM"
                  value={newAsset.model}
                  onChange={(e) => setNewAsset({ ...newAsset, model: e.target.value })}
                  className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-200 rounded"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Serial Number</label>
                <input
                  type="text"
                  placeholder="C02H294820SL"
                  value={newAsset.serialNumber}
                  onChange={(e) => setNewAsset({ ...newAsset, serialNumber: e.target.value })}
                  className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-200 rounded"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Purchase Date</label>
                <input
                  type="date"
                  value={newAsset.purchaseDate}
                  onChange={(e) => setNewAsset({ ...newAsset, purchaseDate: e.target.value })}
                  className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-200 rounded"
                />
              </div>
              <div className="md:col-span-3 flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-semibold"
                >
                  Save Asset to Inventory
                </button>
              </div>
            </form>
          )}

          {/* Assets Inventory Table */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {isIT ? 'Hardware Asset Registry' : 'My Assigned Corporate Devices'}
            </h3>
            <div className="overflow-x-auto border border-slate-850 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-850 bg-slate-950/50 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                    <th className="p-3">Asset Tag</th>
                    <th className="p-3">Device Name</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Model Details</th>
                    <th className="p-3">Serial No</th>
                    {isIT && <th className="p-3">Assigned To</th>}
                    <th className="p-3">Status</th>
                    {isIT && <th className="p-3">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/30 text-xs text-slate-300">
                  {(isIT ? assets : myAssets).map((asset) => (
                    <tr key={asset.id} className="hover:bg-slate-900/10">
                      <td className="p-3 font-mono font-semibold text-slate-400">{asset.assetTag}</td>
                      <td className="p-3 font-semibold text-slate-200">{asset.name}</td>
                      <td className="p-3">{asset.category}</td>
                      <td className="p-3 text-slate-400">{asset.model}</td>
                      <td className="p-3 font-mono">{asset.serialNumber}</td>
                      {isIT && <td className="p-3 font-mono">{asset.assignedTo || 'Unassigned'}</td>}
                      <td className="p-3">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          asset.status === 'AVAILABLE'
                            ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20'
                            : asset.status === 'ASSIGNED'
                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                            : 'bg-rose-500/10 text-rose-455 border border-rose-500/20'
                        }`}>
                          {asset.status}
                        </span>
                      </td>
                      {isIT && (
                        <td className="p-3 flex gap-2">
                          {asset.status === 'AVAILABLE' ? (
                            <button
                              onClick={() => setShowAssignModal(asset)}
                              className="px-2 py-0.5 bg-indigo-650 hover:bg-indigo-600 text-white rounded text-[10px] font-semibold"
                            >
                              Assign
                            </button>
                          ) : (
                            <button
                              onClick={() => returnAsset(asset.id, 'Good')}
                              className="px-2 py-0.5 bg-slate-800 border border-slate-700 text-slate-300 hover:text-slate-100 rounded text-[10px] font-semibold flex items-center gap-0.5"
                            >
                              <CornerDownLeft size={10} /> Return
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TICKETS */}
      {activeTab === 'tickets' && (
        <div className="space-y-6">
          <div className="flex gap-4">
            <button
              onClick={() => setShowTicketForm(!showTicketForm)}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-655 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg text-xs transition-colors"
            >
              <Plus size={14} /> Raise support ticket
            </button>
          </div>

          {/* Ticket raising form */}
          {showTicketForm && (
            <form onSubmit={handleRaiseTicket} className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-4 max-w-xl text-xs">
              <h3 className="font-bold text-slate-200">Submit Support Request</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400">Category</label>
                  <select
                    value={newTicket.category}
                    onChange={(e) => setNewTicket({ ...newTicket, category: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 text-slate-300 rounded cursor-pointer"
                  >
                    <option value="IT">IT Hardware/Software</option>
                    <option value="HR">HR Operations/Policy</option>
                  </select>
                </div>
                <div className="space-y-1 col-span-2">
                  <label className="text-slate-400">Subject</label>
                  <input
                    type="text"
                    value={newTicket.subject}
                    placeholder="Short description of issue..."
                    onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-200 rounded"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400">Priority</label>
                  <select
                    value={newTicket.priority}
                    onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 text-slate-300 rounded cursor-pointer"
                  >
                    <option value="LOW">Low (SLA 72h)</option>
                    <option value="MEDIUM">Medium (SLA 24h)</option>
                    <option value="HIGH">High (SLA 4h)</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Detailed Description</label>
                <textarea
                  rows={4}
                  value={newTicket.description}
                  placeholder="Provide logs or specifics..."
                  onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
                  className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-300 rounded resize-none focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-semibold"
              >
                Submit Ticket
              </button>
            </form>
          )}

          {/* Tickets queue list */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-850 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Support Tickets Inbox</h3>
            <div className="overflow-x-auto border border-slate-850 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-850 bg-slate-950/50 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                    <th className="p-3">Ticket ID</th>
                    <th className="p-3">Raised By</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Subject</th>
                    <th className="p-3">Priority</th>
                    <th className="p-3">Assigned Agent</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/30 text-xs text-slate-300">
                  {visibleTickets.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-900/10">
                      <td className="p-3 font-mono font-semibold text-slate-400">{t.id}</td>
                      <td className="p-3 font-mono">{t.raisedBy}</td>
                      <td className="p-3">
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-900 border border-slate-800 text-slate-300 font-bold font-mono">
                          {t.category}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-slate-200">{t.subject}</td>
                      <td className="p-3">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          t.priority === 'HIGH' 
                            ? 'bg-rose-500/10 text-rose-455 border border-rose-500/20 animate-pulse'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}>
                          {t.priority}
                        </span>
                      </td>
                      <td className="p-3 font-mono">{t.assignedTo || 'Unassigned'}</td>
                      <td className="p-3">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          t.status === 'RESOLVED' 
                            ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20' 
                            : t.status === 'IN_PROGRESS'
                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                            : 'bg-slate-850 text-slate-450 border border-slate-800'
                        }`}>
                          {t.status}
                        </span>
                      </td>
                      <td className="p-3 flex gap-2">
                        <button
                          onClick={() => setSelectedTicket(t)}
                          className="px-2 py-1 bg-slate-900 border border-slate-800 text-[10px] text-slate-300 hover:text-slate-100 rounded"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Asset Assignment modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 space-y-6 shadow-2xl relative">
            <h3 className="font-bold text-slate-200 text-sm flex items-center gap-1.5">
              <UserPlus size={16} className="text-indigo-400" /> Assign Device
            </h3>
            <div className="space-y-4 text-xs">
              <p className="text-slate-400">Select employee to allocate **{showAssignModal.name}** ({showAssignModal.assetTag}):</p>
              <div className="space-y-1">
                <label className="text-slate-500">Employee Profile</label>
                <select
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                  className="w-full p-2 bg-slate-950 border border-slate-800 text-slate-300 rounded cursor-pointer"
                >
                  {employees.map(e => (
                    <option key={e.employeeId} value={e.employeeId}>{e.personal.firstName} {e.personal.lastName} ({e.employeeId})</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleAssign}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-semibold"
              >
                Confirm Allocation
              </button>
              <button
                onClick={() => setShowAssignModal(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-slate-200 rounded text-xs font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ticket Details & Discussion Thread Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 flex-shrink-0">
              <h3 className="font-bold text-slate-200 text-sm flex items-center gap-1.5">
                <MessageSquare size={16} className="text-indigo-400" /> Ticket discussion thread
              </h3>
              <button 
                onClick={() => setSelectedTicket(null)}
                className="text-xs text-slate-455 text-slate-400 hover:text-slate-200"
              >
                Close
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto flex-1 pr-1 text-xs">
              {/* Ticket details description */}
              <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-200">{selectedTicket.subject}</span>
                  <span className="text-[9px] bg-slate-905 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800 text-slate-400 font-mono">ID: {selectedTicket.id}</span>
                </div>
                <p className="text-slate-400 leading-normal">"{selectedTicket.description}"</p>
                <div className="text-[10px] text-slate-500 pt-1 flex justify-between border-t border-slate-900/60">
                  <span>Priority: {selectedTicket.priority}</span>
                  <span>Raised By: {selectedTicket.raisedBy}</span>
                </div>
              </div>

              {/* Status Update & Assignee controls for IT Admin */}
              {isIT && selectedTicket.category === 'IT' && (
                <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-xl grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400">Assigned Agent</label>
                    <select
                      value={selectedTicket.assignedTo || ''}
                      onChange={(e) => assignTicket(selectedTicket.id, e.target.value)}
                      className="w-full p-1.5 bg-slate-950 border border-slate-850 text-slate-300 rounded cursor-pointer text-xs"
                    >
                      <option value="">Unassigned</option>
                      <option value="EMP006">Vikram Singh (IT Admin)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400">Ticket Status</label>
                    <select
                      value={selectedTicket.status}
                      onChange={(e) => updateTicketStatus(selectedTicket.id, e.target.value)}
                      className="w-full p-1.5 bg-slate-950 border border-slate-855 border-slate-850 text-slate-350 text-slate-300 rounded cursor-pointer text-xs"
                    >
                      <option value="OPEN">Open</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="RESOLVED">Resolved</option>
                      <option value="CLOSED">Closed</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Thread Comments */}
              <div className="space-y-3">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Comments Thread</span>
                {selectedTicket.comments.map((comm, cIdx) => (
                  <div key={cIdx} className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl space-y-1 text-xs">
                    <div className="flex justify-between font-semibold">
                      <span className="text-indigo-400">{comm.authorName}</span>
                      <span className="text-[9px] text-slate-500">{comm.date.replace('T', ' ').substr(0, 16)}</span>
                    </div>
                    <p className="text-slate-300 font-medium leading-relaxed">"{comm.text}"</p>
                  </div>
                ))}
                {selectedTicket.comments.length === 0 && (
                  <p className="text-slate-500 text-center py-4">No comments posted yet.</p>
                )}
              </div>
            </div>

            {/* Comment box */}
            <form onSubmit={handleAddComment} className="flex gap-2 flex-shrink-0 pt-3 border-t border-slate-800">
              <input
                type="text"
                value={commentText}
                placeholder="Type update comment..."
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold"
              >
                Send Comment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
