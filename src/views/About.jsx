import React from 'react';
import { Link } from 'react-router-dom';
import {
  Layers, ShieldCheck, Cpu, Database, Users2, Code2,
  ArrowRight, Zap, Globe, Lock, BarChart3, GitBranch,
  Target, Award, Clock
} from 'lucide-react';

const values = [
  { title: 'Modular Architecture', icon: Layers, text: 'Each operational module communicates through clean internal API endpoints. Add or remove modules without disrupting the platform.', color: 'icon-badge-indigo' },
  { title: 'Stateless Horizontal Scaling', icon: Cpu, text: 'Stateless JWT authentication with Redis token caches allow horizontal instance replication with zero session-state dependencies.', color: 'icon-badge-violet' },
  { title: 'MERN Foundation', icon: Database, text: 'Engineered on MongoDB document schemas, Express.js middleware, React 18 views, and Node.js 20 for a consistent full-stack JavaScript experience.', color: 'icon-badge-emerald' },
  { title: 'Enterprise RBAC Security', icon: ShieldCheck, text: 'Role-Based Access Control enforced server-side on every request. Cross-role data leaks are architecturally impossible at the serializer layer.', color: 'icon-badge-cyan' },
];

const timeline = [
  { version: 'v0.1', label: 'Foundation', date: 'Q1 2025', desc: 'Core auth system, employee directory, and basic leave management.' },
  { version: 'v0.5', label: 'Operations', date: 'Q2 2025', desc: 'Payroll engine, attendance geolocation, and project Kanban boards.' },
  { version: 'v1.0', label: 'Intelligence', date: 'Q3 2025', desc: 'AI RAG Assistant, vector document search, and real-time analytics dashboards.' },
  { version: 'v1.5', label: 'Enterprise', date: 'Q4 2025', desc: 'Immutable audit logs, impersonation console, and multi-tenant isolation.' },
  { version: 'v2.0', label: 'Scale', date: 'Q1 2026', desc: 'Dedicated replica clusters, custom AI model integration, and global CDN deployment.' },
];

const techStack = [
  { name: 'MongoDB Atlas', desc: 'Document database with replica sets and vector search', icon: Database, color: 'text-emerald-400' },
  { name: 'Express.js', desc: 'RESTful API framework with RBAC middleware chain', icon: Code2, color: 'text-slate-300' },
  { name: 'React 18', desc: 'Component-based UI with concurrent rendering', icon: Globe, color: 'text-cyan-400' },
  { name: 'Node.js 20', desc: 'Event-driven runtime with worker thread support', icon: Cpu, color: 'text-emerald-400' },
  { name: 'Socket.IO', desc: 'Real-time bidirectional notification channels', icon: Zap, color: 'text-yellow-400' },
  { name: 'JWT + bcrypt', desc: 'Stateless auth with refresh token rotation', icon: Lock, color: 'text-indigo-400' },
];

export default function About() {
  return (
    <div className="relative min-h-screen bg-slate-950 overflow-hidden">
      {/* Background */}
      <div className="cyber-orb-indigo top-[-100px] left-[-100px]" />
      <div className="cyber-orb-violet bottom-[-100px] right-[-100px]" />
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 pt-16 pb-24">

        {/* Hero header */}
        <div className="text-center mb-16 space-y-4">
          <span className="badge-pill inline-flex">
            <Target size={11} />
            Our Mission
          </span>
          <h1 className="text-4xl sm:text-6xl font-black text-slate-100 leading-tight">
            Designed for scalability,<br />
            <span className="gradient-text">built for compliance</span>
          </h1>
          <p className="max-w-2xl mx-auto text-slate-400 text-base leading-relaxed">
            EWMP was built to solve fragmented spreadsheet operations by introducing automated workflows, localized data caches, and a secure single system of record — augmented by an AI that respects your data boundaries.
          </p>
        </div>

        {/* Philosophy + Stats */}
        <div className="glass-card rounded-3xl p-8 sm:p-12 mb-14 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl icon-badge-indigo">
                <Layers size={22} />
              </div>
              <h2 className="text-2xl font-extrabold text-white">Engineering Philosophy</h2>
            </div>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              We believe workforce management tools should be single-pane-of-glass applications. Our platform eliminates reconciliation issues between attendance lists, leave request emails, and payroll computation sheets.
            </p>
            <p className="text-slate-400 text-sm leading-relaxed">
              By nesting an AI RAG Assistant directly over permission-scoped collection data, we ensure employees get immediate answers while guaranteeing corporate confidentiality — the AI only knows what your role permits.
            </p>
            <Link
              to="/docs"
              className="inline-flex items-center gap-2 btn-secondary px-5 py-2.5 rounded-xl text-sm font-semibold"
            >
              Read Architecture Docs <ArrowRight size={13} />
            </Link>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-4">
            {[
              { val: '99.5%', label: 'Uptime SLA Target', color: 'text-indigo-400', icon: Award },
              { val: '<500ms', label: 'API P95 Response', color: 'text-emerald-400', icon: Zap },
              { val: '100%', label: 'NoSQL Injection Proof', color: 'text-violet-400', icon: ShieldCheck },
              { val: 'Zero', label: 'Direct LLM DB Access', color: 'text-cyan-400', icon: Lock },
            ].map((s, i) => (
              <div key={i} className="bg-slate-950/60 border border-white/6 rounded-2xl p-5 text-center group hover:border-indigo-500/20 transition-colors">
                <s.icon size={18} className={`${s.color} mx-auto mb-2`} />
                <p className={`text-2xl sm:text-3xl font-black ${s.color} font-mono`}>{s.val}</p>
                <p className="text-[10px] text-slate-500 uppercase mt-1 font-semibold tracking-wider">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Core Pillars */}
        <div className="mb-16">
          <div className="text-center mb-10 space-y-3">
            <h2 className="text-3xl font-extrabold text-white">Core Technical Pillars</h2>
            <p className="text-slate-400 text-sm">The architectural decisions that make EWMP enterprise-grade.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {values.map((v, idx) => (
              <div key={idx} className="glass-card gradient-border rounded-2xl p-6 space-y-4 group">
                <div className={`p-3 rounded-xl w-fit ${v.color} group-hover:scale-110 transition-transform`}>
                  <v.icon size={20} />
                </div>
                <h3 className="font-bold text-slate-200">{v.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{v.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tech Stack */}
        <div className="mb-16">
          <div className="text-center mb-10 space-y-3">
            <span className="badge-pill-emerald badge-pill inline-flex">
              <Code2 size={11} />
              MERN Stack
            </span>
            <h2 className="text-3xl font-extrabold text-white">Built on battle-tested technology</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {techStack.map((t, i) => (
              <div key={i} className="glass-card rounded-2xl p-5 flex items-start gap-4 group hover:border-indigo-500/20 transition-all">
                <div className="p-2.5 rounded-xl icon-badge-indigo flex-shrink-0 group-hover:scale-110 transition-transform">
                  <t.icon size={18} className={t.color} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-200 text-sm">{t.name}</h3>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{t.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline */}
        <div className="section-divider mb-16" />
        <div className="mb-16">
          <div className="text-center mb-12 space-y-3">
            <span className="badge-pill-violet badge-pill inline-flex">
              <GitBranch size={11} />
              Platform Roadmap
            </span>
            <h2 className="text-3xl font-extrabold text-white">
              Platform <span className="gradient-text">evolution timeline</span>
            </h2>
          </div>

          <div className="relative max-w-3xl mx-auto">
            {/* Center line */}
            <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-indigo-500/30 to-transparent" />

            <div className="space-y-8">
              {timeline.map((item, i) => (
                <div key={i} className="flex gap-8 items-start pl-14 relative">
                  {/* Dot */}
                  <div className="absolute left-0 top-1 w-12 h-12 rounded-full bg-slate-950 border-2 border-indigo-500/40 flex items-center justify-center flex-shrink-0">
                    <div className="w-3 h-3 rounded-full bg-indigo-500" />
                  </div>

                  <div className="glass-card rounded-2xl p-5 flex-1 group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black text-indigo-400 font-mono bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">{item.version}</span>
                        <h3 className="font-bold text-slate-200">{item.label}</h3>
                      </div>
                      <span className="text-[10px] text-slate-600 font-mono flex items-center gap-1">
                        <Clock size={10} /> {item.date}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center space-y-6">
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
            Join the next generation of<br />
            <span className="gradient-text">workforce management</span>
          </h3>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn-primary flex items-center gap-2 px-7 py-3 rounded-xl text-sm font-bold shadow-glow-indigo">
              <Zap size={14} /> Start Free Trial <ArrowRight size={14} />
            </Link>
            <Link to="/docs" className="btn-secondary flex items-center gap-2 px-7 py-3 rounded-xl text-sm font-semibold">
              Read the Docs
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
