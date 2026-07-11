import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, ShieldCheck, ShieldAlert, KeyRound } from 'lucide-react';

export default function ResetPassword() {
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const email = searchParams.get('email') || '';

  const [otpCode, setOtpCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const tempErrors = {};
    if (!otpCode || otpCode.length !== 6) tempErrors.otpCode = '6-digit verification code is required.';
    
    if (!password) {
      tempErrors.password = 'New password is required.';
    } else {
      if (password.length < 8) {
        tempErrors.password = 'Must be at least 8 characters.';
      } else if (!/[A-Z]/.test(password)) {
        tempErrors.password = 'Must contain an uppercase letter.';
      } else if (!/[0-9]/.test(password)) {
        tempErrors.password = 'Must contain a number.';
      } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        tempErrors.password = 'Must contain a special character.';
      }
    }

    if (password !== confirmPassword) {
      tempErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await resetPassword(email, otpCode, password, confirmPassword);
      setSuccessMsg('Your password has been reset successfully!');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setErrorMsg(err.message || 'Verification or password update failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-indigo-650/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-md w-full glass-panel p-6 sm:p-8 rounded-3xl border border-slate-850 z-10 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-xl font-extrabold text-slate-100">Reset Account Password</h2>
          <p className="text-xs text-slate-400">
            Submit the code sent to your email and define your new credentials.
          </p>
        </div>

        {successMsg && (
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-xs flex items-start gap-2 leading-relaxed">
            <ShieldCheck size={16} className="flex-shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-455 rounded-lg text-xs flex items-start gap-2 leading-relaxed">
            <ShieldAlert size={16} className="flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4 text-xs">
          {/* Email read-only */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Target Email</label>
            <input
              type="text"
              value={email}
              disabled
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 font-medium cursor-not-allowed"
            />
          </div>

          {/* Reset Code */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">6-Digit Verification Code</label>
            <div className="relative">
              <KeyRound size={12} className="absolute left-3 top-3 text-slate-500" />
              <input
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className={`w-full pl-9 pr-4 py-2.5 bg-slate-950 border rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500 ${errors.otpCode ? 'border-rose-650' : 'border-slate-800'}`}
                placeholder="000000"
              />
            </div>
            {errors.otpCode && <p className="text-[10px] text-rose-400">{errors.otpCode}</p>}
          </div>

          {/* New Password */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">New Password</label>
            <div className="relative">
              <Lock size={12} className="absolute left-3 top-3 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full pl-9 pr-4 py-2.5 bg-slate-950 border rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500 ${errors.password ? 'border-rose-650' : 'border-slate-800'}`}
                placeholder="••••••••"
              />
            </div>
            {errors.password ? (
              <p className="text-[10px] text-rose-400">{errors.password}</p>
            ) : (
              <p className="text-[9px] text-slate-500 leading-normal">
                Must be 8+ chars with 1 Uppercase, 1 Number, and 1 Special Character.
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Confirm Password</label>
            <div className="relative">
              <Lock size={12} className="absolute left-3 top-3 text-slate-500" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`w-full pl-9 pr-4 py-2.5 bg-slate-950 border rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500 ${errors.confirmPassword ? 'border-rose-650' : 'border-slate-850'}`}
                placeholder="••••••••"
              />
            </div>
            {errors.confirmPassword && <p className="text-[10px] text-rose-400">{errors.confirmPassword}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold text-xs shadow-glow-indigo transition-colors cursor-pointer"
          >
            {submitting ? 'Resetting Password...' : 'Save New Password'}
          </button>
        </form>

        <div className="text-center pt-2">
          <Link to="/login" className="text-xs text-slate-400 hover:underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
