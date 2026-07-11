import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Key, Mail, Lock, ShieldCheck, ShieldAlert, HelpCircle, UserCheck } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('employee@ewm.com');
  const [password, setPassword] = useState('EwmSecure@2026');
  const [role, setRole] = useState('EMPLOYEE');
  
  const [activeTab, setActiveTab] = useState('login'); // login | forgot
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const quickRoles = [
    { name: 'Super Admin', role: 'SUPER_ADMIN', email: 'superadmin@ewm.com' },
    { name: 'HR Manager', role: 'HR_MANAGER', email: 'hrmanager@ewm.com' },
    { name: 'Manager', role: 'MANAGER', email: 'manager@ewm.com' },
    { name: 'Team Lead', role: 'TEAM_LEAD', email: 'teamlead@ewm.com' },
    { name: 'Employee', role: 'EMPLOYEE', email: 'employee@ewm.com' },
    { name: 'Finance Executive', role: 'FINANCE', email: 'finance@ewm.com' },
    { name: 'IT Admin', role: 'IT_ADMIN', email: 'itadmin@ewm.com' },
    { name: 'External Auditor', role: 'AUDITOR', email: 'auditor@ewm.com' }
  ];

  const handleRoleQuickLogin = async (roleVal, roleEmail) => {
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);
    try {
      setEmail(roleEmail);
      setPassword('EwmSecure@2026');
      setRole(roleVal);
      await login(roleEmail, 'EwmSecure@2026', roleVal);
      setSuccessMsg('Authentication successful! Loading console...');
      setTimeout(() => {
        navigate('/dashboard');
      }, 800);
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Please check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || !role) {
      setErrorMsg('Please fill in all credentials.');
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    if (activeTab === 'login') {
      try {
        await login(email, password, role);
        setSuccessMsg('Authentication successful! Loading console...');
        setTimeout(() => {
          navigate('/dashboard');
        }, 800);
      } catch (err) {
        setErrorMsg(err.message || 'Invalid credentials or role selection.');
      } finally {
        setLoading(false);
      }
    } else {
      setSuccessMsg('Reset validation code simulated to registered email.');
      setEmail('');
      setLoading(false);
      setTimeout(() => {
        setSuccessMsg('');
        setActiveTab('login');
      }, 3000);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-60px)] bg-slate-950 flex flex-col items-center justify-center p-6">
      {/* Cyber Grid Background */}
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch z-10">
        {/* Form panel */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-850 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="space-y-1 text-center md:text-left">
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-1.5 justify-center md:justify-start">
                <Key size={18} className="text-indigo-400" /> 
                {activeTab === 'login' ? 'Sign In' : 'Forgot Password'}
              </h2>
              <p className="text-xs text-slate-400">
                {activeTab === 'login' ? 'Enter credentials for secure identity clearance.' : 'Submit email to trigger reset verification.'}
              </p>
            </div>

            {successMsg && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-[10px] flex items-center gap-1.5 leading-normal">
                <ShieldCheck size={14} className="flex-shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-[10px] flex items-center gap-1.5 leading-normal">
                <ShieldAlert size={14} className="flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={onSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Email Address</label>
                <div className="relative">
                  <Mail size={12} className="absolute left-3 top-3 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none"
                    placeholder="name@ewm.com"
                    required
                  />
                </div>
              </div>

              {activeTab === 'login' && (
                <>
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Password</label>
                      <button 
                        type="button"
                        onClick={() => setActiveTab('forgot')}
                        className="text-[10px] text-indigo-400 hover:underline"
                      >
                        Forgot?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock size={12} className="absolute left-3 top-3 text-slate-500" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none"
                        placeholder="••••••••"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Select Security Clearance Role</label>
                    <div className="relative">
                      <UserCheck size={12} className="absolute left-3 top-3 text-slate-500" />
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none appearance-none"
                        required
                      >
                        <option value="SUPER_ADMIN">Super Admin</option>
                        <option value="HR_MANAGER">HR Manager</option>
                        <option value="MANAGER">Department Manager</option>
                        <option value="TEAM_LEAD">Team Lead</option>
                        <option value="EMPLOYEE">Regular Employee</option>
                        <option value="FINANCE">Finance Executive</option>
                        <option value="IT_ADMIN">IT Admin</option>
                        <option value="AUDITOR">External Auditor</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg font-semibold text-xs shadow-glow-indigo transition-colors cursor-pointer"
              >
                {loading ? 'Processing...' : activeTab === 'login' ? 'Confirm Credentials' : 'Trigger Reset Action'}
              </button>
            </form>
          </div>

          {activeTab === 'forgot' && (
            <button
              onClick={() => setActiveTab('login')}
              className="text-[10px] text-slate-400 hover:text-slate-200 mt-6 text-center"
            >
              Back to Login
            </button>
          )}
        </div>

        {/* Quick Roles selection panel */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-indigo-500/10 flex flex-col justify-between bg-slate-900/20">
          <div className="space-y-4">
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1">
              <Sparkles size={12} className="animate-pulse" /> Sandbox Identity Selection
            </span>
            <p className="text-xs text-slate-400 leading-relaxed">
              Quickly authenticate with real pre-seeded MongoDB records. Clicking a role automatically signs you in through the secure JWT API.
            </p>
            
            <div className="grid grid-cols-2 gap-2 pt-2">
              {quickRoles.map((roleObj, idx) => (
                <button
                  key={idx}
                  onClick={() => handleRoleQuickLogin(roleObj.role, roleObj.email)}
                  disabled={loading}
                  className="p-3 bg-slate-950 hover:bg-slate-900 disabled:opacity-50 border border-slate-850 hover:border-slate-700 text-left rounded-xl transition-all cursor-pointer"
                >
                  <span className="text-[11px] font-bold text-slate-200 block truncate">{roleObj.name}</span>
                  <span className="text-[9px] text-slate-500 font-mono block truncate">{roleObj.role}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-1.5 text-[9px] text-slate-500 leading-normal border-t border-slate-850 pt-4 mt-6">
            <HelpCircle size={12} className="flex-shrink-0" />
            <span>Under production constraints, user profiles are provisioned only by Human Resource consoles. Self-registration is disabled.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
