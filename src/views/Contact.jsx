import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail, Phone, MapPin, Sparkles, Send, CheckCircle2,
  ArrowRight, Clock, Zap, Shield, Calendar, MessageSquare
} from 'lucide-react';

const contactInfo = [
  { icon: Mail, label: 'Email', value: 'sales@ewmplatform.com', sub: 'Typically responds within 4 hours', color: 'icon-badge-indigo' },
  { icon: Phone, label: 'Phone', value: '+1 (800) 555-WORK', sub: 'Mon–Fri, 9am–6pm EST', color: 'icon-badge-emerald' },
  { icon: MapPin, label: 'HQ Address', value: 'One World Trade Center', sub: 'Suite 85, New York, NY 10007', color: 'icon-badge-violet' },
];

const reasons = [
  { icon: Calendar, title: 'Schedule a Demo', desc: 'Get a live walkthrough of all 15 modules with your data.' },
  { icon: Zap, title: 'Enterprise Trial', desc: 'Request a 30-day full-access trial for your organization.' },
  { icon: Shield, title: 'Security Review', desc: 'Talk to our compliance team about SOC2, GDPR, and RBAC.' },
  { icon: MessageSquare, title: 'General Inquiry', desc: 'Questions about pricing, integrations, or custom workflows.' },
];

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', orgName: '', size: '50-200', reason: 'demo', message: '' });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Full name is required';
    if (!formData.email.trim()) errs.email = 'Work email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errs.email = 'Invalid email address';
    if (!formData.orgName.trim()) errs.orgName = 'Organization name is required';
    if (!formData.message.trim()) errs.message = 'Please describe your requirements';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        setSubmitted(true);
      }, 1500);
    }
  };

  const inputClass = "w-full px-4 py-3 rounded-xl text-sm text-slate-100 placeholder-slate-600 transition-all duration-200 font-medium";
  const inputStyle = {
    background: 'rgba(2,6,23,0.7)',
    border: '1px solid rgba(255,255,255,0.08)',
  };

  return (
    <div className="relative min-h-screen bg-slate-950 overflow-hidden">
      {/* Background */}
      <div className="cyber-orb-indigo top-[-100px] right-[-50px]" />
      <div className="cyber-orb-emerald bottom-[-100px] left-[-100px]" />
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 pt-16 pb-24">

        {/* Header */}
        <div className="text-center mb-14 space-y-4">
          <span className="badge-pill inline-flex">
            <MessageSquare size={11} />
            Get In Touch
          </span>
          <h1 className="text-4xl sm:text-6xl font-black text-slate-100 leading-tight">
            Let's automate<br />
            <span className="gradient-text">your workplace</span>
          </h1>
          <p className="max-w-xl mx-auto text-slate-400 text-base leading-relaxed">
            Submit a query to schedule an enterprise operations review, request a demo, or get custom configuration support.
          </p>
        </div>

        {/* Why reach out row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {reasons.map((r, i) => (
            <div key={i} className="glass-card rounded-2xl p-5 text-center group hover:border-indigo-500/20 transition-all">
              <div className="p-3 rounded-xl icon-badge-indigo w-fit mx-auto mb-3 group-hover:scale-110 transition-transform">
                <r.icon size={18} />
              </div>
              <h3 className="font-bold text-slate-200 text-sm mb-1">{r.title}</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">{r.desc}</p>
            </div>
          ))}
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 max-w-5xl mx-auto">

          {/* Left: Contact Info */}
          <div className="lg:col-span-2 space-y-5">
            <div className="glass-card rounded-2xl p-6 space-y-5">
              <h2 className="text-lg font-extrabold text-white">Corporate Offices</h2>
              {contactInfo.map((c, i) => (
                <div key={i} className="flex items-start gap-3 group">
                  <div className={`p-2.5 rounded-xl ${c.color} flex-shrink-0 group-hover:scale-110 transition-transform`}>
                    <c.icon size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-600 uppercase font-semibold tracking-wider">{c.label}</p>
                    <p className="text-sm font-semibold text-slate-200 mt-0.5">{c.value}</p>
                    <p className="text-[11px] text-slate-500">{c.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Response time card */}
            <div className="glass-card rounded-2xl p-5 border-indigo-500/20" style={{ borderColor: 'rgba(99,102,241,0.2)' }}>
              <div className="flex items-center gap-2 mb-3">
                <Clock size={14} className="text-indigo-400" />
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Response Times</span>
              </div>
              <div className="space-y-2">
                {[
                  { type: 'Demo requests', time: '< 4 hours' },
                  { type: 'Enterprise inquiries', time: '< 2 hours' },
                  { type: 'Support tickets', time: '< 1 hour' },
                ].map((r, i) => (
                  <div key={i} className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">{r.type}</span>
                    <span className="text-emerald-400 font-semibold">{r.time}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sandbox tip */}
            <div className="glass-card rounded-2xl p-5" style={{ borderColor: 'rgba(16,185,129,0.15)' }}>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={13} className="text-emerald-400 animate-pulse" />
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Try it now</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-3">
                No need to submit a form to test the platform. Access all role-based dashboards immediately.
              </p>
              <Link
                to="/login"
                className="flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                Launch sandbox demo <ArrowRight size={11} />
              </Link>
            </div>
          </div>

          {/* Right: Form */}
          <div className="lg:col-span-3">
            <div className="glass-card rounded-2xl p-7">
              {submitted ? (
                <div className="flex flex-col items-center justify-center text-center space-y-5 py-16">
                  <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 animate-float">
                    <CheckCircle2 size={40} />
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-white mb-2">Inquiry Submitted!</h3>
                    <p className="text-sm text-slate-400 max-w-xs mx-auto leading-relaxed">
                      Thank you! An enterprise representative will reach out within 4 hours with a customized environment blueprint.
                    </p>
                  </div>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="btn-secondary px-5 py-2.5 rounded-xl text-sm font-semibold"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h2 className="text-lg font-extrabold text-white mb-2">Send us a message</h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.12em]">Full Name *</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className={`${inputClass} focus:outline-none`}
                        style={inputStyle}
                        placeholder="Your full name"
                        onFocus={(e) => { e.target.style.borderColor = 'rgba(99,102,241,0.6)'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.12)'; }}
                        onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }}
                      />
                      {errors.name && <p className="text-[10px] text-rose-400">{errors.name}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.12em]">Work Email *</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className={`${inputClass} focus:outline-none`}
                        style={inputStyle}
                        placeholder="you@company.com"
                        onFocus={(e) => { e.target.style.borderColor = 'rgba(99,102,241,0.6)'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.12)'; }}
                        onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }}
                      />
                      {errors.email && <p className="text-[10px] text-rose-400">{errors.email}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.12em]">Organization *</label>
                      <input
                        type="text"
                        value={formData.orgName}
                        onChange={(e) => setFormData({ ...formData, orgName: e.target.value })}
                        className={`${inputClass} focus:outline-none`}
                        style={inputStyle}
                        placeholder="Company name"
                        onFocus={(e) => { e.target.style.borderColor = 'rgba(99,102,241,0.6)'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.12)'; }}
                        onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }}
                      />
                      {errors.orgName && <p className="text-[10px] text-rose-400">{errors.orgName}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.12em]">Team Size</label>
                      <select
                        value={formData.size}
                        onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                        className={`${inputClass} focus:outline-none cursor-pointer`}
                        style={{ ...inputStyle, color: '#cbd5e1' }}
                      >
                        <option value="10-50">10 – 50 employees</option>
                        <option value="50-200">50 – 200 employees</option>
                        <option value="201-500">201 – 500 employees</option>
                        <option value="500+">500+ employees</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.12em]">Reason for Inquiry</label>
                    <select
                      value={formData.reason}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      className={`${inputClass} focus:outline-none cursor-pointer`}
                      style={{ ...inputStyle, color: '#cbd5e1' }}
                    >
                      <option value="demo">Schedule a Live Demo</option>
                      <option value="trial">Enterprise Trial Request</option>
                      <option value="pricing">Custom Pricing Quote</option>
                      <option value="security">Security & Compliance Review</option>
                      <option value="integration">Integration Support</option>
                      <option value="other">General Inquiry</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.12em]">Message *</label>
                    <textarea
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className={`${inputClass} resize-none focus:outline-none`}
                      style={inputStyle}
                      placeholder="Describe your workforce challenges, current tools, or what you'd like to see in a demo..."
                      onFocus={(e) => { e.target.style.borderColor = 'rgba(99,102,241,0.6)'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.12)'; }}
                      onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }}
                    />
                    {errors.message && <p className="text-[10px] text-rose-400">{errors.message}</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full btn-primary flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold shadow-glow-indigo disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send size={14} />
                        Send Inquiry
                        <ArrowRight size={13} />
                      </>
                    )}
                  </button>
                  <p className="text-[10px] text-slate-600 text-center">
                    By submitting, you agree to our privacy policy. No spam, ever.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
