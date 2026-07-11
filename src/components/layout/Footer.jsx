import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import {
  Layers, ShieldCheck, Mail, Phone, MapPin, Globe,
  Briefcase, MessageSquare, ArrowRight, Link2, ExternalLink,
  Code2, Zap, CheckCircle2
} from 'lucide-react';

const footerLinks = {
  Product: [
    { name: 'Employee Management', href: '/features#employee-mgmt' },
    { name: 'Recruitment Pipeline', href: '/features#recruitment-pipeline' },
    { name: 'Attendance & Geolocation', href: '/features#attendance-geolocation' },
    { name: 'Automated Payroll', href: '/features#automated-payroll' },
    { name: 'AI Operations Assistant', href: '/features#ai-ops-assistant' },
    { name: 'IT Asset Registry', href: '/features#it-asset-registry' },
  ],
  Solutions: [
    { name: 'Technology & SaaS', href: '/solutions' },
    { name: 'Financial Services', href: '/solutions' },
    { name: 'IT & Professional Services', href: '/solutions' },
    { name: 'Retail & Healthcare', href: '/solutions' },
    { name: 'Enterprise Scaling', href: '/pricing' },
  ],
  Resources: [
    { name: 'API Reference', href: '/docs' },
    { name: 'Database Schemas', href: '/docs' },
    { name: 'System Architecture', href: '/docs' },
    { name: 'Security Overview', href: '/docs' },
    { name: 'Pricing & Plans', href: '/pricing' },
    { name: 'Schedule Demo', href: '/contact' },
  ],
};

export default function Footer() {
  const { isDark } = useTheme();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim() && /\S+@\S+\.\S+/.test(email)) {
      setSubscribed(true);
      setEmail('');
    }
  };

  const textMuted = isDark ? 'text-slate-500' : 'text-slate-500';
  const textFaint = isDark ? 'text-slate-600' : 'text-slate-400';
  const textHeading = isDark ? 'text-slate-300' : 'text-slate-700';
  const linkHover = isDark ? 'text-slate-500 hover:text-slate-200' : 'text-slate-500 hover:text-slate-900';
  const borderColor = isDark ? 'border-white/4' : 'border-slate-200';
  const socialBg = isDark
    ? 'bg-slate-900/50 border-white/6 text-slate-500 hover:text-indigo-400 hover:border-indigo-500/30 hover:bg-indigo-500/5'
    : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-indigo-500 hover:border-indigo-300 hover:bg-indigo-50';
  const inputBg = isDark
    ? { background: 'rgba(15,22,45,0.8)', border: '1px solid rgba(255,255,255,0.07)' }
    : { background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(15,23,42,0.1)' };
  const inputTextClass = isDark ? 'text-slate-200 placeholder-slate-600' : 'text-slate-800 placeholder-slate-400';

  return (
    <footer className={`relative overflow-hidden ${isDark ? 'bg-slate-950' : 'bg-slate-50'} border-t ${borderColor}`}
      style={{ transition: 'background-color 0.45s ease, border-color 0.35s ease' }}
    >
      {/* Gradient top border */}
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(99,102,241,0.5) 30%, rgba(139,92,246,0.5) 70%, transparent 100%)' }}
      />

      {/* Subtle background */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(ellipse 60% 40% at 50% 0%, ${isDark ? 'rgba(99,102,241,0.04)' : 'rgba(99,102,241,0.02)'} 0%, transparent 60%)` }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">

        {/* Top section */}
        <div className="py-14 grid grid-cols-1 lg:grid-cols-6 gap-10">

          {/* Brand column — 2 cols */}
          <div className="lg:col-span-2 space-y-6">
            <Link to="/" className="flex items-center gap-3 group w-fit">
              <div className="relative">
                <div className="absolute inset-0 rounded-xl bg-indigo-500/15 blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative p-2 rounded-xl border border-indigo-200 bg-indigo-50 dark:border-indigo-500/25 dark:bg-indigo-500/8 group-hover:border-indigo-300 dark:group-hover:border-indigo-400/40 transition-all">
                  <Layers size={18} className="text-indigo-600 dark:text-indigo-400 group-hover:rotate-12 transition-transform duration-300" />
                </div>
              </div>
              <div>
                <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
                  EWM<span className="text-indigo-600 dark:text-indigo-400">P</span>
                </span>
              </div>
            </Link>

            <p className={`text-sm leading-relaxed max-w-xs ${textMuted}`}>
              Enterprise Workforce Management Platform with AI Operations Assistant. Single-pane-of-glass operations from recruit to exit.
            </p>

            {/* Social icons */}
            <div className="flex items-center gap-3">
              {[
                { icon: MessageSquare, label: 'Community' },
                { icon: Link2, label: 'LinkedIn' },
                { icon: Code2, label: 'GitHub' },
                { icon: Globe, label: 'Website' },
              ].map((s, i) => (
                <a
                  key={i}
                  href="#"
                  title={s.label}
                  className={`p-2 rounded-lg border transition-all duration-200 ${socialBg}`}
                >
                  <s.icon size={15} />
                </a>
              ))}
            </div>

            {/* Newsletter */}
            <div className="space-y-2">
              <p className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Product Updates</p>
              {subscribed ? (
                <div className="flex items-center gap-2 text-sm text-emerald-500 font-semibold">
                  <CheckCircle2 size={15} />
                  Subscribed! Thank you.
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className={`flex-1 px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-indigo-500/60 transition-all ${inputTextClass}`}
                    style={inputBg}
                  />
                  <button
                    type="submit"
                    className="btn-primary px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowRight size={12} />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Link columns — 4 cols */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h4 className={`text-[11px] font-black uppercase tracking-[0.15em] mb-5 ${textHeading}`}>{section}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.href}
                      className={`text-sm transition-colors duration-150 hover:translate-x-0.5 inline-block transform ${linkHover}`}
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact column */}
          <div>
            <h4 className={`text-[11px] font-black uppercase tracking-[0.15em] mb-5 ${textHeading}`}>Contact</h4>
            <div className="space-y-4">
              {[
                { icon: Mail, text: 'sales@ewmplatform.com' },
                { icon: Phone, text: '+1 (800) 555-WORK' },
                { icon: MapPin, text: 'Suite 85, 1 World Trade\nNew York, NY 10007' },
              ].map((c, i) => (
                <div key={i} className={`flex items-start gap-2.5 text-sm ${textMuted}`}>
                  <c.icon size={13} className="text-indigo-500 mt-0.5 flex-shrink-0" />
                  <span className="whitespace-pre-line leading-relaxed">{c.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className={`border-t py-6 flex flex-col sm:flex-row items-center justify-between gap-4 ${borderColor}`}>
          <p className={`text-[11px] ${textFaint}`}>
            © {new Date().getFullYear()} EWMP Inc. All rights reserved. Deployed via TLS 1.3 / OWASP Top 10 mitigation framework.
          </p>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-[10px] text-emerald-500 bg-emerald-500/5 border border-emerald-500/10 px-2.5 py-1.5 rounded-full">
              <ShieldCheck size={11} />
              <span>SOC2 Type II · GDPR Compliant</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-indigo-500 bg-indigo-500/5 border border-indigo-500/10 px-2.5 py-1.5 rounded-full">
              <Zap size={11} />
              <span>v2.0 Live</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
