import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

export default function RBACRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-650 border-t-indigo-400 rounded-full animate-spin"></div>
      </div>
    );
  }

  const role = user?.role || 'EMPLOYEE';
  const hasAccess = role === 'SUPER_ADMIN' || allowedRoles.includes(role);

  if (!hasAccess) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center min-h-[50vh] bg-slate-900/30 border border-slate-800 rounded-2xl">
        <div className="p-4 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-full mb-4 animate-bounce">
          <ShieldAlert size={36} />
        </div>
        <h2 className="text-xl font-bold text-slate-100 mb-2">Access Denied</h2>
        <p className="text-xs text-slate-400 max-w-md leading-relaxed">
          Your active role profile (<span className="text-rose-455 text-rose-400 font-semibold">{role.replace('_', ' ')}</span>) does not possess sufficient clearance credentials to access this system module. Please contact the security operations desk for authorization details.
        </p>
      </div>
    );
  }

  return children;
}
