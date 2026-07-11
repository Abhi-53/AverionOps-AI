import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Landmark, Monitor, HeartPulse, Laptop, ArrowRight, CheckCircle,
  Building2, ChevronRight, Zap, Users, Shield, BarChart3
} from 'lucide-react';

const verticals = [
  {
    title: 'Technology & SaaS Startups',
    icon: Laptop,
    accent: 'indigo',
    accentHex: '#6366f1',
    tagline: 'Scale headcount and automate project handoffs rapidly.',
    description: 'From 10 to 10,000 employees — EWMP grows with you. Automated onboarding, Git-integrated project tracking, and AI-powered HR queries let your engineering team focus on shipping product.',
    benefits: [
      { text: 'AI Resume screening eliminates candidate sourcing overhead by 60%', stat: '60%' },
      { text: 'Integrated Kanban tasks align team workflows automatically', stat: 'Auto' },
      { text: 'Developer onboarding creates profiles and JWT credentials in one step', stat: '1-step' },
    ],
    badgeColor: 'icon-badge-indigo',
  },
  {
    title: 'Financial & Banking Institutions',
    icon: Landmark,
    accent: 'emerald',
    accentHex: '#10b981',
    tagline: 'Audit-ready compliance with absolute security controls.',
    description: 'Field-level serialization, immutable audit logs, and RBAC enforce strict data segregation. Compliance teams get read-only access to every mutation in the system with full actor traceability.',
    benefits: [
      { text: 'Immutable audit logs record actor, timestamp, IP, and changes for all mutations', stat: '100%' },
      { text: 'Field-level serialization hides salary details from non-finance roles', stat: 'Zero-leak' },
      { text: 'Role-scoped vector document storage for policy compliance', stat: 'SOC2' },
    ],
    badgeColor: 'icon-badge-emerald',
  },
  {
    title: 'IT & Professional Services',
    icon: Monitor,
    accent: 'violet',
    accentHex: '#8b5cf6',
    tagline: 'Centralize support desk operations and hardware inventory.',
    description: 'Manage every laptop, phone, and peripheral through a unified asset registry. SLA-driven help desk tickets automatically escalate and track resolution times across your IT team.',
    benefits: [
      { text: 'IT Asset tracking registers and monitors laptops, warranties, and allocations', stat: 'Real-time' },
      { text: 'Help Desk tickets calculate response SLA durations dynamically', stat: 'SLA+' },
      { text: 'Hardware returns flag automatically when employee exits cascade', stat: 'Auto' },
    ],
    badgeColor: 'icon-badge-violet',
  },
  {
    title: 'Retail & Healthcare Services',
    icon: HeartPulse,
    accent: 'rose',
    accentHex: '#f43f5e',
    tagline: 'Manage multi-location shift calendars and attendance check-ins.',
    description: 'GPS geofencing ensures accurate attendance across multiple physical locations. Shift registers, grace period configurations, and corrections queues all route to the right approvers instantly.',
    benefits: [
      { text: 'GPS geochecking verifies daily attendance clock-in coordinates', stat: 'GPS' },
      { text: 'Shift registers allocate office-timing windows and grace periods', stat: 'Multi-site' },
      { text: 'Corrections queue routes approvals to department managers instantly', stat: 'Instant' },
    ],
    badgeColor: 'icon-badge-rose',
  },
];

const processSteps = [
  { icon: Users, title: 'Discovery Call', desc: 'We map your org structure, current tools, and compliance requirements.', color: 'icon-badge-indigo' },
  { icon: Building2, title: 'Configuration', desc: 'We configure departments, roles, and workflows to match your processes exactly.', color: 'icon-badge-violet' },
  { icon: Zap, title: 'AI Activation', desc: 'Your company policies get indexed into the AI RAG layer for instant employee answers.', color: 'icon-badge-emerald' },
  { icon: BarChart3, title: 'Go Live', desc: 'Launch with full data migration, training, and 24/7 dedicated support included.', color: 'icon-badge-cyan' },
];

export default function Solutions() {
  const [activeVertical, setActiveVertical] = useState(0);
  const v = verticals[activeVertical];

  return (
    <div className="relative min-h-screen bg-slate-950 overflow-hidden">
      {/* Background */}
      <div className="cyber-orb-indigo top-[-100px] left-[-100px]" />
      <div className="cyber-orb-emerald bottom-[-100px] right-[-100px]" />
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 pt-16 pb-24">

        {/* Header */}
        <div className="text-center mb-16 space-y-4">
          <span className="badge-pill inline-flex">
            <Building2 size={11} />
            Industry Verticals
          </span>
          <h1 className="text-4xl sm:text-6xl font-black text-slate-100 leading-tight">
            Tailored for every<br />
            <span className="gradient-text">industry sector</span>
          </h1>
          <p className="max-w-xl mx-auto text-slate-400 text-base leading-relaxed">
            Discover how EWMP simplifies workflows, protects sensitive information, and saves administrative time — whatever your sector.
          </p>
        </div>

        {/* Vertical selector tabs */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {verticals.map((v, i) => (
            <button
              key={i}
              onClick={() => setActiveVertical(i)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border transition-all duration-200 cursor-pointer ${
                activeVertical === i
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-glow-indigo'
                  : 'bg-slate-900/50 border-white/8 text-slate-400 hover:text-slate-200 hover:border-white/15'
              }`}
            >
              <v.icon size={14} />
              <span className="hidden sm:inline">{v.title.split(' ')[0]}</span>
              <span className="sm:hidden">{v.title.split(' ')[0]}</span>
            </button>
          ))}
        </div>

        {/* Active vertical detail — hero card */}
        <div
          key={activeVertical}
          className="glass-card rounded-3xl p-8 sm:p-12 mb-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center animate-slide-up"
        >
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className={`p-4 rounded-2xl ${v.badgeColor}`}>
                <v.icon size={28} />
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 leading-tight">{v.title}</h2>
                <p className="text-sm text-slate-500 mt-1">{v.tagline}</p>
              </div>
            </div>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">{v.description}</p>

            <div className="space-y-3">
              {v.benefits.map((b, bi) => (
                <div key={bi} className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    <CheckCircle size={16} className="text-emerald-400" />
                  </div>
                  <div className="flex-1">
                    <span className="text-sm text-slate-300">{b.text}</span>
                  </div>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex-shrink-0">
                    {b.stat}
                  </span>
                </div>
              ))}
            </div>

            <Link
              to="/register"
              className="inline-flex items-center gap-2 btn-primary px-6 py-2.5 rounded-xl text-sm font-bold"
            >
              Explore {v.title.split(' ')[0]} Solution
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* Right side metrics */}
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Setup Time', val: '<24hrs', icon: Zap, color: 'text-amber-400' },
              { label: 'Data Isolation', val: '100%', icon: Shield, color: 'text-emerald-400' },
              { label: 'Roles Supported', val: '8 Roles', icon: Users, color: 'text-indigo-400' },
              { label: 'Uptime SLA', val: '99.5%', icon: BarChart3, color: 'text-violet-400' },
            ].map((m, mi) => (
              <div key={mi} className="bg-slate-950/60 border border-white/6 rounded-2xl p-5 text-center">
                <m.icon size={20} className={`${m.color} mx-auto mb-2`} />
                <p className={`text-2xl font-black ${m.color} font-mono`}>{m.val}</p>
                <p className="text-[11px] text-slate-500 mt-1 uppercase tracking-wider font-semibold">{m.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* All verticals grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-20">
          {verticals.map((vert, i) => (
            <button
              key={i}
              onClick={() => setActiveVertical(i)}
              className={`glass-card gradient-border rounded-2xl p-5 text-left transition-all duration-300 cursor-pointer group ${
                activeVertical === i ? 'border-indigo-500/40 bg-indigo-500/5' : ''
              }`}
            >
              <div className={`p-2.5 rounded-xl w-fit mb-3 ${vert.badgeColor} group-hover:scale-110 transition-transform`}>
                <vert.icon size={18} />
              </div>
              <h3 className="font-bold text-slate-200 text-sm leading-tight mb-1">{vert.title}</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">{vert.tagline}</p>
              <div className={`flex items-center gap-1 mt-3 text-[11px] font-semibold transition-all ${activeVertical === i ? 'text-indigo-400' : 'text-slate-600 group-hover:text-slate-400'}`}>
                Learn more <ChevronRight size={11} />
              </div>
            </button>
          ))}
        </div>

        {/* ── How it works ── */}
        <div className="section-divider mb-16" />

        <div className="text-center mb-12 space-y-3">
          <span className="badge-pill-emerald badge-pill inline-flex">
            <Zap size={11} />
            Implementation
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-100">
            From contract to <span className="gradient-text">go-live in 4 steps</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {processSteps.map((step, i) => (
            <div key={i} className="glass-card rounded-2xl p-6 text-center relative group">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-slate-900 border border-indigo-500/40 flex items-center justify-center text-[10px] font-black text-indigo-400">
                {i + 1}
              </div>
              <div className={`p-3 rounded-xl w-fit mx-auto my-4 ${step.color} group-hover:scale-110 transition-transform`}>
                <step.icon size={20} />
              </div>
              <h3 className="font-bold text-slate-200 mb-2">{step.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-16 space-y-4">
          <h3 className="text-2xl font-extrabold text-slate-100">Ready to get started?</h3>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/pricing" className="btn-primary flex items-center gap-2 px-7 py-3 rounded-xl text-sm font-bold shadow-glow-indigo">
              View Pricing <ArrowRight size={14} />
            </Link>
            <Link to="/contact" className="btn-secondary flex items-center gap-2 px-7 py-3 rounded-xl text-sm font-semibold">
              Schedule Demo
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
