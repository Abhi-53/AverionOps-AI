import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/authService';
import { useTheme } from '../context/ThemeContext';
import { 
  Monitor, HelpCircle, Plus, UserPlus, ArrowDownLeft,
  CheckCircle, ShieldAlert, Award, Star, ListCollapse, RefreshCw
} from 'lucide-react';

export default function IT() {
  const { isDark, tokens } = useTheme();
  const [assets, setAssets] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [employees, setEmployees] = useState([]);

  // Asset form
  const [assetForm, setAssetForm] = useState({
    assetTag: 'AST-LNV-2026-' + Math.floor(10 + Math.random() * 90),
    name: '',
    category: 'Hardware',
    model: '',
    serialNumber: '',
    purchaseDate: new Date().toISOString().split('T')[0]
  });

  const [assignForm, setAssignForm] = useState({
    assetId: '',
    employeeId: ''
  });

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchITData = async () => {
    try {
      const assetRes = await apiRequest('/api/assets');
      setAssets(assetRes.assets || []);

      const ticketRes = await apiRequest('/api/tickets');
      setTickets((ticketRes.tickets || []).filter(t => t.category === 'IT'));

      const empRes = await apiRequest('/api/employees');
      const allEmps = empRes.employees || [];
      setEmployees(allEmps);

      if (assetRes.assets?.length > 0) {
        const available = assetRes.assets.find(a => a.status === 'AVAILABLE');
        setAssignForm(prev => ({ 
          ...prev, 
          assetId: available ? available.id : ''
        }));
      }
      if (allEmps.length > 0) {
        setAssignForm(prev => ({ ...prev, employeeId: allEmps[0].employeeId }));
      }
    } catch (err) {
      console.error('Failed to load IT dashboard data:', err);
    }
  };

  useEffect(() => {
    fetchITData();
  }, []);

  const handleRegisterAsset = async (e) => {
    e.preventDefault();
    if (!assetForm.name.trim() || !assetForm.model.trim() || !assetForm.serialNumber.trim()) {
      setErrorMsg('Please fill in all asset fields.');
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await apiRequest('/api/assets', {
        method: 'POST',
        body: JSON.stringify(assetForm)
      });
      setAssets(prev => [...prev, res.asset]);
      setSuccessMsg(`Asset "${assetForm.name}" registered successfully.`);
      setAssetForm({
        assetTag: 'AST-LNV-2026-' + Math.floor(10 + Math.random() * 90),
        name: '',
        category: 'Hardware',
        model: '',
        serialNumber: '',
        purchaseDate: new Date().toISOString().split('T')[0]
      });
      fetchITData();
    } catch (err) {
      setErrorMsg(err.message || 'Asset registration failed.');
    }
  };

  const handleAssignAsset = async (e) => {
    e.preventDefault();
    if (!assignForm.assetId || !assignForm.employeeId) {
      setErrorMsg('Please select both asset and employee.');
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');
    try {
      await apiRequest(`/api/assets/${assignForm.assetId}/assign`, {
        method: 'POST',
        body: JSON.stringify({ employeeId: assignForm.employeeId })
      });
      setSuccessMsg('Asset assigned successfully.');
      fetchITData();
    } catch (err) {
      setErrorMsg(err.message || 'Asset assignment failed.');
    }
  };

  const handleReturnAsset = async (id, condition) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await apiRequest(`/api/assets/${id}/return`, {
        method: 'POST',
        body: JSON.stringify({ condition })
      });
      setSuccessMsg('Asset return successfully processed.');
      fetchITData();
    } catch (err) {
      setErrorMsg(err.message || 'Asset return failed.');
    }
  };

  const handleTicketAssign = async (id) => {
    try {
      await apiRequest(`/api/tickets/${id}/assign`, {
        method: 'POST',
        body: JSON.stringify({})
      });
      setSuccessMsg('Ticket assigned successfully.');
      fetchITData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleTicketResolve = async (id) => {
    try {
      await apiRequest(`/api/tickets/${id}/status`, {
        method: 'POST',
        body: JSON.stringify({ status: 'RESOLVED' })
      });
      setSuccessMsg('Ticket resolved successfully.');
      fetchITData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in relative z-10">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className={`text-3xl font-extrabold flex items-center gap-3 tracking-tight font-display ${tokens.textPrimary}`}>
            IT Operations Desk
            <span className="text-xs bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-semibold px-2.5 py-0.5 rounded-full tracking-wide font-mono uppercase">
              IT ADMINISTRATOR CLEARANCE
            </span>
          </h1>
          <p className={`text-xs mt-1 ${tokens.textSecondary}`}>
            Oversee company hardware provisioning, assign devices, and resolve technical help tickets.
          </p>
        </div>
        <button 
          onClick={fetchITData}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${tokens.buttonSecondary}`}
        >
          <RefreshCw size={14} />
          Sync IT
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-medium flex items-center gap-2">
          <CheckCircle size={16} />
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs font-medium flex items-center gap-2">
          <ShieldAlert size={16} />
          {errorMsg}
        </div>
      )}

      {/* Forms Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Register Asset */}
        <div className={`${tokens.card} space-y-4`}>
          <div className={`flex items-center gap-2 border-b pb-2 ${tokens.border}`}>
            <Plus size={16} className="text-indigo-400" />
            <h3 className={`text-xs font-bold uppercase tracking-wider ${tokens.textPrimary}`}>Register New Hardware Asset</h3>
          </div>
          
          <form onSubmit={handleRegisterAsset} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className={tokens.label}>Asset Tag</label>
                <input
                  type="text"
                  value={assetForm.assetTag}
                  onChange={(e) => setAssetForm({ ...assetForm, assetTag: e.target.value })}
                  className={tokens.input}
                  placeholder="AST-LNV-2026-01"
                />
              </div>

              <div className="space-y-1">
                <label className={tokens.label}>Asset Name</label>
                <input
                  type="text"
                  value={assetForm.name}
                  onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })}
                  className={tokens.input}
                  placeholder="ThinkPad T14"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className={tokens.label}>Category</label>
                <select
                  value={assetForm.category}
                  onChange={(e) => setAssetForm({ ...assetForm, category: e.target.value })}
                  className={tokens.input}
                >
                  <option value="Hardware">Hardware</option>
                  <option value="Monitor">Monitor</option>
                  <option value="Security Key">Security Key</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className={tokens.label}>Model Specification</label>
                <input
                  type="text"
                  value={assetForm.model}
                  onChange={(e) => setAssetForm({ ...assetForm, model: e.target.value })}
                  className={tokens.input}
                  placeholder="Intel i7, 32GB RAM"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className={tokens.label}>Serial Number</label>
                <input
                  type="text"
                  value={assetForm.serialNumber}
                  onChange={(e) => setAssetForm({ ...assetForm, serialNumber: e.target.value })}
                  className={tokens.input}
                  placeholder="SN849204A82"
                />
              </div>

              <div className="space-y-1">
                <label className={tokens.label}>Purchase Date</label>
                <input
                  type="date"
                  value={assetForm.purchaseDate}
                  onChange={(e) => setAssetForm({ ...assetForm, purchaseDate: e.target.value })}
                  className={tokens.input}
                />
              </div>
            </div>

            <button
              type="submit"
              className={tokens.buttonPrimary}
            >
              Register Hardware Asset
            </button>
          </form>
        </div>

        {/* Allocate Asset */}
        <div className={`${tokens.card} flex flex-col justify-between space-y-4`}>
          <div>
            <div className={`flex items-center gap-2 border-b pb-2 mb-4 ${tokens.border}`}>
              <UserPlus size={16} className="text-indigo-400" />
              <h3 className={`text-xs font-bold uppercase tracking-wider ${tokens.textPrimary}`}>Allocate Hardware Asset</h3>
            </div>
            
            <form onSubmit={handleAssignAsset} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className={tokens.label}>Select Available Hardware</label>
                <select
                  value={assignForm.assetId}
                  onChange={(e) => setAssignForm({ ...assignForm, assetId: e.target.value })}
                  className={tokens.input}
                >
                  <option value="">-- Choose Asset --</option>
                  {assets.filter(a => a.status === 'AVAILABLE').map(a => (
                    <option key={a.id} value={a.id}>{a.name} ({a.assetTag})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className={tokens.label}>Select Employee Profile</label>
                <select
                  value={assignForm.employeeId}
                  onChange={(e) => setAssignForm({ ...assignForm, employeeId: e.target.value })}
                  className={tokens.input}
                >
                  {employees.map(emp => (
                    <option key={emp.employeeId} value={emp.employeeId}>
                      {emp.personal?.firstName} {emp.personal?.lastName} ({emp.employeeId})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={!assignForm.assetId}
                className={tokens.buttonPrimary}
              >
                Checkout Asset
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Grid: Assets and Tickets tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Assets table */}
        <div className={`${tokens.card} overflow-hidden flex flex-col justify-between !p-0`}>
          <div className={`p-4 border-b ${tokens.cardHeader} !bg-transparent`}>
            <h3 className={`text-xs font-bold uppercase tracking-wider ${tokens.textPrimary}`}>Registered Hardware Inventory</h3>
          </div>
          <div className={`p-4 divide-y ${tokens.divide} max-h-80 overflow-y-auto space-y-3`}>
            {assets.map((ast) => (
              <div key={ast.id} className="py-3 flex justify-between items-center text-xs first:pt-0">
                <div className="space-y-1">
                  <span className={`font-semibold block ${tokens.textPrimary}`}>{ast.name}</span>
                  <span className={`block ${tokens.textSecondary}`}>Tag: {ast.assetTag} | Serial: {ast.serialNumber}</span>
                  <span className={`inline-block text-[9px] px-1.5 py-0.5 rounded font-mono font-bold border ${
                    ast.status === 'AVAILABLE' ? tokens.badgeSuccess : tokens.badgeNeutral
                  }`}>
                    {ast.status}
                  </span>
                  {ast.assignedTo && <span className="text-[10px] text-indigo-500 block mt-0.5 font-semibold">Assigned: {ast.assignedTo}</span>}
                </div>
                {ast.status === 'ASSIGNED' && (
                  <div className="flex gap-2 flex-shrink-0 ml-3">
                    <button
                      onClick={() => handleReturnAsset(ast.id, 'Good')}
                      className={`px-2 py-1 rounded text-[10px] text-emerald-500 font-semibold cursor-pointer ${tokens.buttonSecondary}`}
                    >
                      Return Good
                    </button>
                    <button
                      onClick={() => handleReturnAsset(ast.id, 'Damaged')}
                      className={`px-2 py-1 rounded text-[10px] text-rose-500 font-semibold cursor-pointer ${tokens.buttonSecondary}`}
                    >
                      Return Damaged
                    </button>
                  </div>
                )}
              </div>
            ))}
            {assets.length === 0 && (
              <p className={`text-center py-8 text-xs italic ${tokens.textMuted}`}>No IT assets found in registry.</p>
            )}
          </div>
        </div>

        {/* Tickets queue */}
        <div className={`${tokens.card} overflow-hidden flex flex-col justify-between !p-0`}>
          <div className={`p-4 border-b ${tokens.cardHeader} !bg-transparent`}>
            <h3 className={`text-xs font-bold uppercase tracking-wider ${tokens.textPrimary}`}>Technical Support Tickets Queue</h3>
          </div>
          <div className={`p-4 divide-y ${tokens.divide} max-h-80 overflow-y-auto space-y-3`}>
            {tickets.map((t) => (
              <div key={t.id} className="py-3 flex justify-between items-center text-xs first:pt-0">
                <div className="space-y-1">
                  <span className={`font-semibold block ${tokens.textPrimary}`}>{t.subject}</span>
                  <span className={`block ${tokens.textSecondary}`}>Raised by: {t.raisedBy} | Priority: {t.priority}</span>
                  <span className={`text-[10px] block mt-1 italic ${tokens.textMuted}`}>"{t.description}"</span>
                </div>
                <div className="flex gap-2 flex-shrink-0 ml-3">
                  {t.status === 'OPEN' && (
                    <button
                      onClick={() => handleTicketAssign(t.id)}
                      className="px-2.5 py-1 bg-indigo-600/10 hover:bg-indigo-650 text-indigo-500 hover:text-white border border-indigo-500/20 hover:border-indigo-500 rounded font-semibold text-[10px] transition-all cursor-pointer shadow-sm"
                    >
                      Assign
                    </button>
                  )}
                  {t.status === 'IN_PROGRESS' && (
                    <button
                      onClick={() => handleTicketResolve(t.id)}
                      className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-600 text-emerald-500 hover:text-white border border-emerald-500/20 hover:border-emerald-500 rounded font-semibold text-[10px] transition-all cursor-pointer shadow-sm"
                    >
                      Resolve
                    </button>
                  )}
                  {t.status === 'RESOLVED' && (
                    <span className="text-[10px] text-emerald-500 font-bold uppercase">Resolved</span>
                  )}
                </div>
              </div>
            ))}
            {tickets.length === 0 && (
              <p className={`text-center py-8 text-xs italic ${tokens.textMuted}`}>No IT support tickets in queue.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
