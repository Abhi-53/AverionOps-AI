import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { KeyRound, ShieldAlert, ShieldCheck, RefreshCw } from 'lucide-react';
import emailService from '../services/emailService';

export default function OTP() {
  const { verifyOtp, resendOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Retrieve email from URL search params
  const searchParams = new URLSearchParams(location.search);
  const email = searchParams.get('email') || '';

  const [otpCode, setOtpCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(120); // 2 minutes countdown
  const [timerExpired, setTimerExpired] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  // Countdown timer effect
  useEffect(() => {
    if (secondsLeft <= 0) {
      setTimerExpired(true);
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleResend = async () => {
    if (!timerExpired || resending) return;
    setResending(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const response = await resendOtp(email);
      setSuccessMsg('A new 6-digit activation code has been issued.');
      emailService.logOTPEmail(email, response.otpCode);
      setSecondsLeft(120);
      setTimerExpired(false);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to resend code.');
    } finally {
      setResending(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!otpCode || otpCode.length !== 6) {
      setErrorMsg('Please enter a valid 6-digit code.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await verifyOtp(email, otpCode);
      setSuccessMsg('Account successfully verified and activated!');
      setTimeout(() => {
        navigate('/login', { state: { email, activated: true } });
      }, 2000);
    } catch (err) {
      setErrorMsg(err.message || 'Invalid activation code.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins}:${remainder.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-indigo-650/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-md w-full glass-panel p-6 sm:p-8 rounded-3xl border border-slate-850 z-10 space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto p-3.5 bg-indigo-500/10 text-indigo-400 border border-indigo-650 rounded-2xl w-fit">
            <KeyRound size={24} className="animate-pulse" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-100">Enter Activation Code</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            We sent a 6-digit verification code to <span className="text-slate-200 font-semibold">{email}</span>. Please verify to activate your account.
          </p>
        </div>

        {successMsg && (
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-xs flex items-start gap-2 leading-relaxed">
            <ShieldCheck size={16} className="flex-shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-455 text-rose-455 text-rose-400 rounded-lg text-xs flex items-start gap-2 leading-relaxed">
            <ShieldAlert size={16} className="flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block text-center mb-1">6-Digit OTP Code</label>
            <input
              type="text"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-center font-mono text-xl tracking-[0.6em] focus:outline-none focus:border-indigo-500"
              placeholder="000000"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || otpCode.length !== 6}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold text-xs shadow-glow-indigo transition-colors cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'Verifying...' : 'Verify Activation Code'}
          </button>
        </form>

        <div className="flex items-center justify-between border-t border-slate-850 pt-4 text-xs">
          <span className="text-slate-400 font-medium">
            {timerExpired ? (
              <span className="text-rose-400 font-semibold">Code expired</span>
            ) : (
              <span>Expires in: <span className="font-mono text-slate-200 font-bold">{formatTime(secondsLeft)}</span></span>
            )}
          </span>

          <button
            onClick={handleResend}
            disabled={!timerExpired || resending}
            className={`flex items-center gap-1.5 font-bold uppercase text-[10px] tracking-wider transition-colors ${
              timerExpired ? 'text-indigo-455 hover:underline cursor-pointer' : 'text-slate-600 cursor-not-allowed'
            }`}
          >
            <RefreshCw size={12} className={resending ? 'animate-spin' : ''} />
            Resend OTP
          </button>
        </div>

        <div className="text-center pt-2">
          <Link to="/login" className="text-xs text-slate-500 hover:text-slate-300">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
