import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, ShieldCheck, ShieldAlert, ArrowRight, HelpCircle } from 'lucide-react';
import emailService from '../services/emailService';

export default function ForgotPassword() {
  const { forgotPassword } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const response = await forgotPassword(email);
      setSuccessMsg('Reset code generated successfully.');
      emailService.logResetEmail(email, response.otpCode);
      
      setTimeout(() => {
        navigate(`/reset-password?email=${encodeURIComponent(email)}`, {
          state: { otpCode: response.otpCode } // Sandbox help
        });
      }, 1500);
    } catch (err) {
      setErrorMsg(err.message || 'Error occurred. Please verify your email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-rose-950/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-md w-full glass-panel p-6 sm:p-8 rounded-3xl border border-slate-850 z-10 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-xl font-extrabold text-slate-100">Forgot Password</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Enter your registered email address below, and we will issue a verification code to reset your password.
          </p>
        </div>

        {successMsg && (
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-xs flex items-start gap-2 leading-relaxed">
            <ShieldCheck size={16} className="flex-shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-455 text-rose-400 rounded-lg text-xs flex items-start gap-2 leading-relaxed">
            <ShieldAlert size={16} className="flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</label>
            <div className="relative">
              <Mail size={12} className="absolute left-3 top-3 text-slate-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                placeholder="name@company.com"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold text-xs shadow-glow-indigo transition-colors cursor-pointer"
          >
            {submitting ? 'Generating Code...' : 'Send Reset Code'}
          </button>
        </form>

        <div className="flex items-center justify-between border-t border-slate-850 pt-4 text-xs">
          <Link to="/login" className="text-slate-400 hover:text-slate-200">
            Back to Sign In
          </Link>
          <Link to="/register" className="text-indigo-400 hover:underline">
            Create Account
          </Link>
        </div>

        <div className="flex items-start gap-2 text-[10px] text-slate-500">
          <HelpCircle size={14} className="flex-shrink-0 text-slate-600 mt-0.5" />
          <span>Under simulated constraints, check the terminal window or development logs for the generated verification key.</span>
        </div>
      </div>
    </div>
  );
}
