import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  Key, Mail, Lock, ShieldCheck, ShieldAlert, Eye, EyeOff,
  ArrowRight, Sparkles, Users, BarChart3, Shield, Layers,
  CheckCircle2, BrainCircuit, Clock, Zap, Globe, ChevronRight
} from 'lucide-react';

/* ── Floating Illustration Card ── */
function FloatingCard({ icon: Icon, title, subtitle, className, delay = '0s', color = 'indigo' }) {
  const { isDark } = useTheme();
  const colorMap = {
    indigo: { border: isDark ? 'border-indigo-500/20' : 'border-indigo-200', icon: 'text-indigo-400', bg: isDark ? 'bg-indigo-500/5' : 'bg-indigo-50' },
    emerald: { border: isDark ? 'border-emerald-500/20' : 'border-emerald-200', icon: 'text-emerald-400', bg: isDark ? 'bg-emerald-500/5' : 'bg-emerald-50' },
    violet: { border: isDark ? 'border-violet-500/20' : 'border-violet-200', icon: 'text-violet-400', bg: isDark ? 'bg-violet-50' : 'bg-violet-50' },
    cyan: { border: isDark ? 'border-cyan-500/20' : 'border-cyan-200', icon: 'text-cyan-400', bg: isDark ? 'bg-cyan-500/5' : 'bg-cyan-50' },
  };
  const c = colorMap[color] || colorMap.indigo;

  return (
    <div
      className={`glass-card rounded-2xl p-4 border ${c.border} ${className}`}
      style={{ animationDelay: delay }}
    >
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-xl ${c.bg}`}>
          <Icon size={18} className={c.icon} />
        </div>
        <div>
          <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>{title}</p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{subtitle}</p>
        </div>
      </div>
    </div>
  );
}

/* ── Metric Pill ── */
function MetricPill({ value, label, color = 'indigo' }) {
  const { isDark } = useTheme();
  const bg = isDark
    ? `bg-${color}-500/10 border-${color}-500/20`
    : `bg-${color}-50 border-${color}-200`;
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${isDark ? `border-${color === 'emerald' ? 'emerald' : 'indigo'}-500/20 bg-${color === 'emerald' ? 'emerald' : 'indigo'}-500/10` : `border-${color === 'emerald' ? 'emerald' : 'indigo'}-200 bg-${color === 'emerald' ? 'emerald' : 'indigo'}-50`}`}>
      <span className={`text-sm font-bold ${color === 'emerald' ? 'text-emerald-400' : 'text-indigo-400'}`}>{value}</span>
      <span className="text-[10px] font-medium" style={{ color: 'var(--color-text-muted)' }}>{label}</span>
    </div>
  );
}

export default function Login() {
  const { login } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const activatedSuccess = location.state?.activated || false;
  const initialEmail = location.state?.email || '';

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState(activatedSuccess ? 'Account successfully activated! Please log in.' : '');
  const [submitting, setSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const roles = [
    { value: 'SUPER_ADMIN', label: 'Super Admin', icon: '🛡️' },
    { value: 'HR_MANAGER', label: 'HR Manager', icon: '👥' },
    { value: 'MANAGER', label: 'Department Manager', icon: '📊' },
    { value: 'TEAM_LEAD', label: 'Team Lead', icon: '🎯' },
    { value: 'EMPLOYEE', label: 'Employee / Engineer', icon: '💻' },
    { value: 'FINANCE', label: 'Finance Executive', icon: '💰' },
    { value: 'IT_ADMIN', label: 'IT Administrator', icon: '⚙️' },
    { value: 'AUDITOR', label: 'Compliance Auditor', icon: '📋' }
  ];

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg('Email address is required.');
      return;
    }
    if (!password) {
      setErrorMsg('Password is required.');
      return;
    }
    if (!role) {
      setErrorMsg('Please select your access role.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await login(email, password, role);
      setSuccessMsg('Authentication successful! Initializing session...');
      const destination = location.state?.from?.pathname || '/dashboard';
      setTimeout(() => {
        navigate(destination, { replace: true });
      }, 1000);
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  // Theme-aware classes
  const cardBg = isDark
    ? 'bg-slate-950/60 border-white/[0.06]'
    : 'bg-white/80 border-slate-200/80';
  const inputClass = isDark
    ? 'bg-slate-950/80 border-slate-800 text-slate-100 placeholder-slate-600 focus:border-indigo-500 focus:bg-slate-950'
    : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white';
  const labelClass = isDark ? 'text-slate-400' : 'text-slate-500';
  const subtitleClass = isDark ? 'text-slate-500' : 'text-slate-500';

  return (
    <div className="login-page-bg min-h-[calc(100vh-64px)] flex items-center justify-center p-4 pt-20 pb-12">
      {/* Background decoration */}
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none" />
      <div className="login-illustration-orb w-[500px] h-[500px] top-[-100px] right-[-100px]"
        style={{ background: `radial-gradient(circle, ${isDark ? 'rgba(99,102,241,0.12)' : 'rgba(99,102,241,0.06)'} 0%, transparent 70%)` }}
      />
      <div className="login-illustration-orb w-[400px] h-[400px] bottom-[-80px] left-[-80px]"
        style={{ background: `radial-gradient(circle, ${isDark ? 'rgba(139,92,246,0.1)' : 'rgba(139,92,246,0.05)'} 0%, transparent 70%)`, animationDelay: '2s' }}
      />
      <div className="login-illustration-orb w-[300px] h-[300px] top-[40%] right-[30%]"
        style={{ background: `radial-gradient(circle, ${isDark ? 'rgba(16,185,129,0.06)' : 'rgba(16,185,129,0.03)'} 0%, transparent 70%)`, animationDelay: '4s' }}
      />

      {/* Main Container */}
      <div className={`relative z-10 w-full max-w-5xl mx-auto grid lg:grid-cols-2 gap-0 rounded-3xl overflow-hidden backdrop-blur-xl border ${cardBg} shadow-2xl transition-all duration-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
        style={{ boxShadow: isDark ? '0 25px 80px rgba(0,0,0,0.5), 0 0 40px rgba(99,102,241,0.06)' : '0 25px 80px rgba(0,0,0,0.08), 0 0 40px rgba(99,102,241,0.04)' }}
      >
        {/* ═══════════════ LEFT SIDE — Illustration ═══════════════ */}
        <div className={`hidden lg:flex flex-col justify-between p-10 relative overflow-hidden ${isDark
          ? 'bg-gradient-to-br from-indigo-950/80 via-slate-900/50 to-violet-950/60'
          : 'bg-gradient-to-br from-indigo-50 via-white/50 to-violet-50'
          }`}>
          {/* Subtle grid pattern */}
          <div className="absolute inset-0 cyber-mesh opacity-30 pointer-events-none" />

          {/* Corner glow */}
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-[80px] pointer-events-none"
            style={{ background: isDark ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.08)' }}
          />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full blur-[60px] pointer-events-none"
            style={{ background: isDark ? 'rgba(16,185,129,0.1)' : 'rgba(16,185,129,0.05)' }}
          />

          {/* Top section */}
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-6">
              <div className={`p-2 rounded-xl ${isDark ? 'bg-indigo-500/15 border border-indigo-500/30' : 'bg-indigo-100 border border-indigo-200'}`}>
                <Layers size={20} className="text-indigo-500" />
              </div>
              <span className="font-bold text-lg" style={{ color: 'var(--color-text-primary)' }}>
                AverionOps<span className="text-indigo-500">AI</span>
              </span>
            </div>

            <h2 className="text-2xl font-extrabold leading-tight mb-3" style={{ color: 'var(--color-text-primary)' }}>
              Enterprise Workforce{' '}
              <span className="gradient-text-hero">Management</span>
            </h2>
            <p className="text-sm leading-relaxed max-w-sm" style={{ color: 'var(--color-text-muted)' }}>
              AI-powered platform for managing your entire workforce lifecycle — from hiring to retirement, all in one secure dashboard.
            </p>
          </div>

          {/* Floating cards */}
          <div className="relative z-10 space-y-3 my-8">
            <FloatingCard
              icon={Users}
              title="2,847 Active Employees"
              subtitle="Managed across 12 departments"
              className="animate-login-float-1 max-w-[280px]"
              color="indigo"
            />
            <FloatingCard
              icon={Shield}
              title="SOC 2 Type II Certified"
              subtitle="Enterprise-grade security"
              className="animate-login-float-2 max-w-[260px] ml-auto"
              color="emerald"
            />
            <FloatingCard
              icon={BrainCircuit}
              title="AI-Powered Analytics"
              subtitle="Predictive workforce insights"
              className="animate-login-float-3 max-w-[270px]"
              color="violet"
            />
          </div>

          {/* Bottom metrics */}
          <div className="relative z-10 flex flex-wrap gap-2">
            <MetricPill value="99.9%" label="Uptime" color="emerald" />
            <MetricPill value="< 50ms" label="Latency" color="indigo" />
            <MetricPill value="256-bit" label="Encryption" color="indigo" />
          </div>
        </div>

        {/* ═══════════════ RIGHT SIDE — Login Form ═══════════════ */}
        <div className="flex flex-col justify-center p-8 sm:p-10 lg:p-12 relative">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="p-2 rounded-xl border border-indigo-200 bg-indigo-100 dark:bg-indigo-500/15 dark:border-indigo-500/30">
              <Layers size={18} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <span className="font-bold text-slate-900 dark:text-white">
              AverionOps<span className="text-indigo-600 dark:text-indigo-400">AI</span>
            </span>
          </div>

          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-2">
              <div className={`p-1.5 rounded-lg ${isDark ? 'bg-indigo-500/15' : 'bg-indigo-100'}`}>
                <Key size={14} className="text-indigo-500" />
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-widest ${labelClass}`}>
                Secure Access
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold mb-2" style={{ color: 'var(--color-text-primary)' }}>
              Welcome back
            </h1>
            <p className={`text-sm ${subtitleClass}`}>
              Sign in to your enterprise dashboard
            </p>
          </div>

          {/* Alert Messages */}
          {successMsg && (
            <div className={`mb-5 p-3.5 rounded-xl text-sm flex items-center gap-2 animate-slide-up ${isDark
              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
              : 'bg-emerald-50 border border-emerald-200 text-emerald-700'
              }`}>
              <ShieldCheck size={16} className="flex-shrink-0" />
              <span className="font-medium">{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className={`mb-5 p-3.5 rounded-xl text-sm flex items-center gap-2 animate-slide-up ${isDark
              ? 'bg-rose-500/10 border border-rose-500/20 text-rose-400'
              : 'bg-rose-50 border border-rose-200 text-rose-700'
              }`}>
              <ShieldAlert size={16} className="flex-shrink-0" />
              <span className="font-medium">{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={onSubmit} className="space-y-5">
            {/* Email */}
            <div className="space-y-1.5">
              <label className={`text-xs font-semibold uppercase tracking-wider ${labelClass}`}>
                Email Address
              </label>
              <div className="relative group">
                <Mail size={16} className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${isDark ? 'text-slate-600 group-focus-within:text-indigo-400' : 'text-slate-400 group-focus-within:text-indigo-500'}`} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-11 pr-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 outline-none ${inputClass}`}
                  placeholder="name@company.com"
                  style={{ boxShadow: 'none' }}
                  onFocus={(e) => e.target.style.boxShadow = isDark
                    ? '0 0 0 3px rgba(99,102,241,0.12), 0 0 20px rgba(99,102,241,0.08)'
                    : '0 0 0 3px rgba(99,102,241,0.1), 0 0 15px rgba(99,102,241,0.05)'}
                  onBlur={(e) => e.target.style.boxShadow = 'none'}
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className={`text-xs font-semibold uppercase tracking-wider ${labelClass}`}>
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-indigo-500 hover:text-indigo-400 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative group">
                <Lock size={16} className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${isDark ? 'text-slate-600 group-focus-within:text-indigo-400' : 'text-slate-400 group-focus-within:text-indigo-500'}`} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full pl-11 pr-12 py-3 rounded-xl text-sm font-medium transition-all duration-300 outline-none ${inputClass}`}
                  placeholder="••••••••"
                  style={{ boxShadow: 'none' }}
                  onFocus={(e) => e.target.style.boxShadow = isDark
                    ? '0 0 0 3px rgba(99,102,241,0.12), 0 0 20px rgba(99,102,241,0.08)'
                    : '0 0 0 3px rgba(99,102,241,0.1), 0 0 15px rgba(99,102,241,0.05)'}
                  onBlur={(e) => e.target.style.boxShadow = 'none'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer transition-colors ${isDark ? 'text-slate-600 hover:text-slate-400' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Role Selection */}
            <div className="space-y-1.5">
              <label className={`text-xs font-semibold uppercase tracking-wider ${labelClass}`}>
                Access Role
              </label>
              <div className="relative group">
                <Shield size={16} className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors z-10 ${isDark ? 'text-slate-600 group-focus-within:text-indigo-400' : 'text-slate-400 group-focus-within:text-indigo-500'}`} />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className={`w-full pl-11 pr-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer outline-none appearance-none ${inputClass} ${!role ? (isDark ? 'text-slate-600' : 'text-slate-400') : ''}`}
                  style={{ boxShadow: 'none' }}
                  onFocus={(e) => e.target.style.boxShadow = isDark
                    ? '0 0 0 3px rgba(99,102,241,0.12), 0 0 20px rgba(99,102,241,0.08)'
                    : '0 0 0 3px rgba(99,102,241,0.1), 0 0 15px rgba(99,102,241,0.05)'}
                  onBlur={(e) => e.target.style.boxShadow = 'none'}
                >
                  <option value="" disabled>Select your access role</option>
                  {roles.map((r) => (
                    <option key={r.value} value={r.value} className={isDark ? 'bg-slate-950 text-slate-300' : 'bg-white text-slate-800'}>
                      {r.icon} {r.label}
                    </option>
                  ))}
                </select>
                <ChevronRight size={16} className={`absolute right-3.5 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none ${isDark ? 'text-slate-600' : 'text-slate-400'}`} />
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2.5 cursor-pointer select-none group">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className={`w-5 h-5 rounded-md border-2 transition-all duration-200 flex items-center justify-center peer-checked:bg-indigo-500 peer-checked:border-indigo-500 ${isDark ? 'border-slate-700 bg-slate-950/50' : 'border-slate-300 bg-white'}`}>
                    <CheckCircle2 size={12} className={`text-white transition-all duration-200 ${rememberMe ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`} />
                  </div>
                </div>
                <span className={`text-sm font-medium ${isDark ? 'text-slate-400 group-hover:text-slate-300' : 'text-slate-500 group-hover:text-slate-700'} transition-colors`}>
                  Remember me
                </span>
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="login-submit-btn w-full py-3.5 text-sm cursor-pointer flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="login-spinner" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className={`mt-8 pt-6 text-center ${isDark ? 'border-t border-white/5' : 'border-t border-slate-200'}`}>
            <p className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
              Don't have an account?{' '}
              <Link to="/register" className="font-semibold text-indigo-500 hover:text-indigo-400 transition-colors">
                Create Account
              </Link>
            </p>
          </div>

          {/* Trust badges */}
          <div className="mt-6 flex items-center justify-center gap-4 flex-wrap">
            {[
              { icon: Shield, label: 'SOC 2' },
              { icon: Lock, label: 'GDPR' },
              { icon: Globe, label: 'ISO 27001' },
            ].map((badge, i) => (
              <div
                key={i}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold ${isDark
                  ? 'bg-slate-900/50 border border-white/5 text-slate-500'
                  : 'bg-slate-50 border border-slate-200 text-slate-400'
                  }`}
              >
                <badge.icon size={10} />
                {badge.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
