import React, { useState } from 'react';
import { Sparkles, Check, ArrowRight, ChevronDown, ChevronUp, Zap, Users, Shield, Headphones, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';

const plans = [
  {
    name: 'Growth',
    tagline: 'For small teams getting started',
    users: 'Up to 100 users',
    price: 250,
    color: 'indigo',
    accentClass: 'icon-badge-indigo',
    features: [
      'Employee Master Profiles',
      'Attendance Clock-In/Out',
      'Standard Leave Requests',
      'Basic Payslip Generation',
      'Email Notifications',
      'Help Desk Ticketing',
      'Document Storage (5GB)',
    ],
    cta: 'Start with Growth',
  },
  {
    name: 'Scale',
    tagline: 'For growing mid-market teams',
    users: 'Up to 500 users',
    price: 200,
    color: 'violet',
    accentClass: 'icon-badge-violet',
    popular: true,
    features: [
      'Everything in Growth',
      'GPS Geocheck Attendance',
      'Projects & Kanban Boards',
      'AI Policy Assistant (RAG)',
      'IT Asset Registry',
      'SLA Help Desk Ticketing',
      'Reports & Analytics',
      'Document Storage (50GB)',
      'Priority Support',
    ],
    cta: 'Start with Scale',
  },
  {
    name: 'Enterprise',
    tagline: 'For large organizations & compliance',
    users: 'Unlimited users',
    price: 150,
    color: 'emerald',
    accentClass: 'icon-badge-emerald',
    features: [
      'Everything in Scale',
      'Immutable Audit Logs',
      'Field-level Serialization',
      'Vector Database Search',
      'AI Resume Skill-Gap Parser',
      'Dedicated DB Replicas',
      'Custom AI Model Integration',
      'Unlimited Storage',
      'Dedicated Success Manager',
      'SLA Guarantee (99.9%)',
    ],
    cta: 'Contact Sales',
  },
];

const faqs = [
  { q: 'Can I switch plans as my team grows?', a: 'Yes. You can upgrade or downgrade your plan at any time. Billing is prorated automatically on a monthly basis.' },
  { q: 'Is there a free trial available?', a: 'Yes — we offer a full 14-day free trial with access to all Scale Plan features. No credit card required.' },
  { q: 'How is data isolated between tenants?', a: 'Each organization has its own isolated MongoDB namespace with separate replica sets on Enterprise. No cross-tenant data access is architecturally possible.' },
  { q: 'What happens to our data if we cancel?', a: 'You receive a full data export in JSON/CSV format within 24 hours of cancellation. All data is permanently deleted from our systems within 30 days.' },
  { q: 'Do you support custom integrations?', a: 'The Enterprise plan includes REST API access, webhook support, and a dedicated integration engineer for custom workflows.' },
  { q: 'Is the AI Assistant included in all plans?', a: 'The AI Operations Assistant is available on Scale and above. Enterprise plans include custom AI model fine-tuning and dedicated query quotas.' },
];

export default function Pricing() {
  const [users, setUsers] = useState(150);
  const [isAnnual, setIsAnnual] = useState(true);
  const [openFaq, setOpenFaq] = useState(null);

  const getPricePerUser = (count) => {
    if (count <= 100) return 250;
    if (count <= 500) return 200;
    return 150;
  };

  const pricePerUser = getPricePerUser(users);
  const baseMonthly = users * pricePerUser;
  const calculatedTotal = Math.round(baseMonthly * (isAnnual ? 0.8 : 1.0));
  const annualTotal = calculatedTotal * 12;

  return (
    <div className="relative min-h-screen bg-slate-950 overflow-hidden">
      {/* Background */}
      <div className="cyber-orb-indigo top-[-100px] right-[-50px]" />
      <div className="cyber-orb-violet bottom-[-150px] left-[-100px]" />
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 pt-16 pb-24">

        {/* Header */}
        <div className="text-center mb-14 space-y-4">
          <span className="badge-pill inline-flex">
            <Sparkles size={11} />
            Pricing Tiers
          </span>
          <h1 className="text-4xl sm:text-6xl font-black text-slate-100 leading-tight">
            Simple, transparent<br />
            <span className="gradient-text">value-driven pricing</span>
          </h1>
          <p className="max-w-xl mx-auto text-slate-400 text-base leading-relaxed">
            Scale your workforce operations with flexible billing. Drag the slider to match your exact headcount.
          </p>

          {/* Billing toggle */}
          <div className="flex items-center justify-center gap-4 pt-2">
            <span className={`text-sm font-semibold ${!isAnnual ? 'text-slate-100' : 'text-slate-500'}`}>Monthly</span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              className="relative w-12 h-6 rounded-full border border-indigo-500/40 bg-indigo-500/15 cursor-pointer transition-all"
            >
              <div className={`absolute top-0.5 w-5 h-5 bg-indigo-500 rounded-full transition-all duration-300 shadow-glow-indigo ${isAnnual ? 'left-6' : 'left-0.5'}`} />
            </button>
            <span className={`text-sm font-semibold flex items-center gap-2 ${isAnnual ? 'text-slate-100' : 'text-slate-500'}`}>
              Annual
              <span className="badge-pill-emerald badge-pill text-[10px] py-0 px-2">Save 20%</span>
            </span>
          </div>
        </div>

        {/* Dynamic price calculator */}
        <div className="max-w-2xl mx-auto glass-card rounded-2xl p-6 mb-12 space-y-6">
          <div className="space-y-3">
            <div className="flex justify-between text-sm font-semibold">
              <span className="text-slate-300">Adjust your team size</span>
              <span className="text-indigo-400 font-bold">{users.toLocaleString()} employees</span>
            </div>
            <input
              type="range" min="10" max="1000" step="10" value={users}
              onChange={(e) => setUsers(Number(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer h-1.5"
            />
            <div className="flex justify-between text-[10px] text-slate-600">
              <span>10 employees</span><span>1,000 employees</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/6 pt-5">
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider">Dynamic Rate</span>
              <p className="text-lg font-extrabold text-slate-100 mt-0.5">₹{pricePerUser} / user / month</p>
            </div>
            <div className="text-center sm:text-right">
              <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider">Your Monthly Total</span>
              <p className="text-3xl font-black text-indigo-400 mt-0.5 font-mono">
                ₹{calculatedTotal.toLocaleString()}
              </p>
              {isAnnual && (
                <p className="text-[10px] text-emerald-400 font-semibold">
                  ₹{annualTotal.toLocaleString()} billed annually
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Plan Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 items-start">
          {plans.map((p, idx) => {
            const isMatch = (idx === 0 && users <= 100) || (idx === 1 && users > 100 && users <= 500) || (idx === 2 && users > 500);
            return (
              <div
                key={idx}
                className={`glass-card rounded-3xl p-7 flex flex-col transition-all duration-300 relative ${
                  isMatch
                    ? 'border-indigo-500/40 shadow-glow-indigo scale-[1.02]'
                    : ''
                } ${p.popular ? 'ring-1 ring-indigo-500/30' : ''}`}
              >
                {p.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap">
                    <span className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-[10px] font-black uppercase tracking-wider px-4 py-1.5 rounded-full flex items-center gap-1.5 shadow-glow-indigo">
                      <Sparkles size={10} />
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="mb-6 pt-2">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-xl font-extrabold text-slate-100">{p.name}</h3>
                    {isMatch && (
                      <span className="text-[9px] font-black uppercase tracking-wider bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 px-2 py-0.5 rounded-full">Your Plan</span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">{p.users} · {p.tagline}</p>
                </div>

                <div className="mb-6">
                  <span className="text-4xl font-black text-slate-100">₹{p.price}</span>
                  <span className="text-slate-500 text-sm"> / user / month</span>
                  {isAnnual && (
                    <p className="text-[10px] text-emerald-400 font-semibold mt-1">20% annual discount applied</p>
                  )}
                </div>

                <div className="flex-1 space-y-2.5 mb-7">
                  {p.features.map((feat, fi) => (
                    <div key={fi} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <Check size={14} className="text-indigo-400 mt-0.5 flex-shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>

                <Link
                  to={idx === 2 ? '/contact' : '/register'}
                  className={`w-full text-center py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                    isMatch || p.popular
                      ? 'btn-primary shadow-glow-indigo'
                      : 'btn-secondary'
                  }`}
                >
                  {p.cta} <ArrowRight size={13} />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Enterprise contact card */}
        <div className="glass-card gradient-border rounded-3xl p-8 sm:p-12 mb-16 text-center space-y-5">
          <div className="flex justify-center">
            <div className="p-4 rounded-2xl icon-badge-amber">
              <Globe size={24} />
            </div>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100">Need a custom enterprise quote?</h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto leading-relaxed">
            For organizations with 1,000+ employees, multi-region data residency, custom AI model hosting, or on-premise deployment — talk to our enterprise team.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm text-slate-400">
            {[
              { icon: Users, text: 'Unlimited users' },
              { icon: Shield, text: 'Dedicated infrastructure' },
              { icon: Headphones, text: '24/7 SLA support' },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-2">
                <f.icon size={14} className="text-amber-400" />
                {f.text}
              </div>
            ))}
          </div>
          <Link to="/contact" className="inline-flex items-center gap-2 btn-primary px-8 py-3 rounded-xl text-sm font-bold shadow-glow-indigo">
            Contact Enterprise Sales <ArrowRight size={14} />
          </Link>
        </div>

        {/* ── FAQ ── */}
        <div className="section-divider mb-12" />
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10 space-y-3">
            <h2 className="text-3xl font-extrabold text-slate-100">Frequently asked questions</h2>
            <p className="text-slate-400 text-sm">Everything you need to know about pricing and billing.</p>
          </div>

          <div className="space-y-2">
            {faqs.map((faq, i) => (
              <div key={i} className="glass-card rounded-2xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left cursor-pointer hover:bg-white/3 transition-colors"
                >
                  <span className="text-sm font-semibold text-slate-200">{faq.q}</span>
                  {openFaq === i
                    ? <ChevronUp size={16} className="text-indigo-400 flex-shrink-0 ml-4" />
                    : <ChevronDown size={16} className="text-slate-600 flex-shrink-0 ml-4" />}
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5 border-t border-white/5 pt-4 animate-slide-up">
                    <p className="text-sm text-slate-400 leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
