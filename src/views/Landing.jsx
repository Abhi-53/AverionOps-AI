import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import heroIllustration from '../assets/hero.png';
import {
  Sparkles, ArrowRight, Shield, Clock, BrainCircuit, Play,
  CheckCircle2, Zap, Users, BarChart3, Lock, Globe,
  ChevronRight, Star, TrendingUp, Database, Cpu, FileText,
  Monitor, Bell, Award
} from 'lucide-react';

/* ── Animated counter hook ── */
function useCounter(target, duration = 1500, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return count;
}

/* ── Stats section with intersection observer ── */
function StatsSection() {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const modules = useCounter(15, 1200, visible);
  const deflection = useCounter(42, 1400, visible);
  const uptime = useCounter(99, 1600, visible);
  const latency = useCounter(480, 1800, visible);

  const stats = [
    { value: `${modules}+`, label: 'Integrated Modules', sub: 'HR · Finance · AI · IT', color: 'text-indigo-400' },
    { value: `${deflection}%`, label: 'AI Ticket Deflection', sub: 'Avg. across tenants', color: 'text-emerald-400' },
    { value: `${uptime}.5%`, label: 'Uptime SLA Target', sub: 'MongoDB Atlas replica', color: 'text-violet-400' },
    { value: `<${latency}ms`, label: 'API P95 Latency', sub: 'Globally distributed', color: 'text-cyan-400' },
  ];

  return (
    <section ref={ref} className="py-20 px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="stat-card group">
            <p className={`text-3xl sm:text-4xl font-black ${s.color} font-mono`}>{s.value}</p>
            <p className="text-sm font-semibold text-slate-200 mt-2">{s.label}</p>
            <p className="text-[11px] text-slate-500 mt-1">{s.sub}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── Testimonials ── */
const testimonials = [
  {
    quote: "EWMP replaced four separate HR tools. Payroll now runs in 20 minutes instead of two days, and the AI assistant answers employee queries instantly.",
    name: "Priya Sharma",
    role: "Chief HR Officer",
    company: "NovaTech Solutions",
    initials: "PS",
    color: "from-indigo-500 to-violet-600",
    stars: 5
  },
  {
    quote: "The RBAC system is genuinely enterprise-grade. Finance sees exactly what they need, nothing more. The immutable audit log gives our compliance team peace of mind.",
    name: "Arjun Mehta",
    role: "VP Engineering",
    company: "FinServe Capital",
    initials: "AM",
    color: "from-emerald-500 to-cyan-600",
    stars: 5
  },
  {
    quote: "We onboarded 300+ employees in our first month. The recruitment pipeline and auto-generated EMP IDs are a game changer for our hiring team.",
    name: "Sara Liu",
    role: "Head of People Ops",
    company: "ScaleUp Ventures",
    initials: "SL",
    color: "from-violet-500 to-pink-600",
    stars: 5
  }
];

/* ── Feature cards data ── */
const features = [
  { icon: Shield, title: 'Fine-Grained RBAC', desc: 'Server-side enforced at query level. Every user sees only the data their role permits — no exceptions.', badge: 'Security', badgeColor: 'icon-badge-indigo', color: 'text-indigo-400' },
  { icon: BrainCircuit, title: 'Grounded AI Assistant', desc: 'RAG-powered conversational AI grounded in your MongoDB collections. Policy-aware, hallucination-mitigated.', badge: 'AI + ML', badgeColor: 'icon-badge-emerald', color: 'text-emerald-400' },
  { icon: Clock, title: 'Overtime & Shift Engine', desc: 'Auto geo-check clock-ins and monthly attendance aggregation. Syncs instantly with payroll for pro-rata deductions.', badge: 'Payroll', badgeColor: 'icon-badge-violet', color: 'text-violet-400' },
  { icon: BarChart3, title: 'Real-Time Analytics', desc: 'Aggregation pipelines, live dashboards, PDF exports. Headcount, attrition, SLA rates — all scoped to your role.', badge: 'Reports', badgeColor: 'icon-badge-cyan', color: 'text-cyan-400' },
  { icon: Users, title: 'Hire-to-Exit Lifecycle', desc: 'From candidate pipeline to alumni offboarding. Every milestone auto-updates payroll, assets, and directory records.', badge: 'HR Core', badgeColor: 'icon-badge-amber', color: 'text-amber-400' },
  { icon: Lock, title: 'Immutable Audit Logs', desc: 'Append-only logs record every mutation with actor, IP, timestamp, and old/new values. Zero deletions exposed.', badge: 'Compliance', badgeColor: 'icon-badge-rose', color: 'text-rose-400' },
];

/* ── Integration stack ── */
const integrations = [
  { name: 'MongoDB Atlas', dot: '#00ed64' },
  { name: 'Node.js', dot: '#68a063' },
  { name: 'React 18', dot: '#61dafb' },
  { name: 'Socket.IO', dot: '#010101' },
  { name: 'Cloudinary', dot: '#3448c5' },
  { name: 'JWT Auth', dot: '#f79232' },
  { name: 'Express.js', dot: '#ffffff' },
  { name: 'bcrypt', dot: '#f97316' },
  { name: 'Nodemailer', dot: '#22c55e' },
  { name: 'OpenAI API', dot: '#74aa9c' },
  { name: 'TLS 1.3', dot: '#818cf8' },
  { name: 'OWASP Top 10', dot: '#ef4444' },
];

/* ── Company logos strip ── */
const companies = [
  'TechCorp Infra', 'FinServe Capital', 'NovaTech Solutions', 
  'ScaleUp Ventures', 'Meridian Health', 'Apex Industries',
  'CloudFirst Inc', 'DataSphere Ltd', 'Global Systems',
];

export default function Landing() {
  const [headcount, setHeadcount] = useState(150);
  const [avgSalary, setAvgSalary] = useState(600000);

  const adminHoursSaved = headcount * 36;
  const payrollDaysSaved = 12 * 2;
  const totalFinancialSavings = Math.round(adminHoursSaved * (avgSalary / 2000) + (payrollDaysSaved * 8 * 500));

  return (
    <div className="relative overflow-hidden">

      {/* ══════════════ HERO SECTION ══════════════ */}
      <section className="relative min-h-[95vh] flex flex-col items-center justify-center text-center px-6 lg:px-8 pt-8 pb-16 hero-mesh">
        {/* Background orbs */}
        <div className="cyber-orb-indigo top-[-200px] left-1/2 -translate-x-1/2" />
        <div className="cyber-orb-violet bottom-[-100px] right-[-100px]" />
        <div className="cyber-orb-emerald bottom-[0] left-[-100px]" />

        {/* Grid overlay */}
        <div className="absolute inset-0 cyber-grid opacity-25 pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-xs font-semibold text-indigo-300 mb-8 animate-slide-up">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <Sparkles size={11} />
            <span>Next-Generation Enterprise Workforce Platform</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-100 mb-6 leading-[1.08] animate-slide-up-delay-1">
            Smarter Workforce<br />
            <span className="gradient-text-hero">Augmented by AI</span>
          </h1>

          {/* Subhead */}
          <p className="max-w-2xl mx-auto text-lg sm:text-xl text-slate-400 mb-10 leading-relaxed animate-slide-up-delay-2">
            Unify employee records, attendance, payroll, performance, and IT assets in one secure platform — supercharged by a role-aware conversational AI Operations Assistant.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-slide-up-delay-3">
            <Link
              to="/register"
              className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-base font-bold shadow-glow-indigo"
            >
              <Zap size={16} />
              Start Free Trial
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/docs"
              className="btn-secondary w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-base font-semibold"
            >
              <FileText size={15} />
              View Documentation
            </Link>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] animate-slide-up-delay-4">
            {[
              { icon: Shield, text: 'SOC2 Type II', color: 'text-emerald-400' },
              { icon: Lock, text: 'TLS 1.3 Encrypted', color: 'text-indigo-400' },
              { icon: Globe, text: 'GDPR Compliant', color: 'text-violet-400' },
              { icon: Award, text: 'OWASP Hardened', color: 'text-cyan-400' },
            ].map((b, i) => (
              <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/4 border border-white/8 text-slate-400">
                <b.icon size={11} className={b.color} />
                {b.text}
              </span>
            ))}
          </div>
        </div>

        {/* Dashboard preview mockup */}
        <div className="relative z-10 mt-14 w-full max-w-5xl mx-auto animate-slide-up-delay-5">
          <div className="glass-panel-glow rounded-2xl overflow-hidden p-2 shadow-premium">
            <div className="bg-slate-950/90 rounded-xl overflow-hidden">
              {/* Fake browser chrome */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-slate-900/50">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-rose-500/60" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/60" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/60" />
                </div>
                <div className="flex-1 mx-4">
                  <div className="h-5 rounded-md bg-slate-800 border border-white/5 flex items-center px-3 gap-2 max-w-xs mx-auto">
                    <Lock size={9} className="text-emerald-500" />
                    <span className="text-[10px] text-slate-500">app.ewmplatform.com/dashboard</span>
                  </div>
                </div>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-mono font-semibold">LIVE</span>
              </div>

              {/* Mock dashboard content */}
              <div className="bg-slate-950/30 backdrop-blur-md relative flex items-center justify-center overflow-hidden p-6 sm:p-10 min-h-[300px]">
                <img 
                  src={heroIllustration} 
                  alt="Workforce Management Platform Illustration" 
                  className="w-full h-auto max-h-[460px] object-contain rounded-lg filter drop-shadow-2xl transition-transform duration-700 hover:scale-[1.02]"
                  loading="eager"
                />
              </div>
            </div>
          </div>

          {/* Launch overlay button */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <Link
              to="/login"
              className="pointer-events-auto flex flex-col items-center gap-2 opacity-0 group hover:opacity-100 transition-opacity duration-300"
              style={{ opacity: 1 }}
            >
              <div className="p-4 bg-indigo-600 hover:bg-indigo-500 rounded-2xl shadow-glow-indigo transition-all hover:scale-110 border border-indigo-400/30 backdrop-blur-sm">
                <Play size={22} fill="currentColor" className="text-white ml-0.5" />
              </div>
              <span className="text-xs font-bold text-slate-200 bg-slate-950/80 px-4 py-1.5 rounded-full border border-white/10 uppercase tracking-widest">
                Explore Live Demo
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════ COMPANIES STRIP ══════════════ */}
      <section className="py-10 border-y border-white/4 overflow-hidden bg-slate-950/50">
        <p className="text-center text-[11px] uppercase tracking-[0.2em] text-slate-600 font-semibold mb-6">Trusted by growing teams at</p>
        <div className="relative flex">
          <div className="animate-marquee flex gap-6 items-center pr-6">
            {[...companies, ...companies].map((co, i) => (
              <div key={i} className="logo-strip-item text-slate-600">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500/50" />
                {co}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════ STATS ══════════════ */}
      <StatsSection />

      {/* ══════════════ FEATURES GRID ══════════════ */}
      <section className="py-20 px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <span className="badge-pill mb-4 inline-flex">
            <Cpu size={11} />
            Platform Capabilities
          </span>
          <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-100 mt-4 mb-4 leading-tight">
            Everything your workforce<br />
            <span className="gradient-text">needs in one platform</span>
          </h2>
          <p className="max-w-xl mx-auto text-slate-400 text-base leading-relaxed">
            15 deeply integrated modules covering every stage of the employee lifecycle — from recruitment to retirement.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <div
              key={i}
              className="glass-card gradient-border rounded-2xl p-6 group"
            >
              <div className={`p-3 rounded-xl w-fit mb-4 ${f.badgeColor} group-hover:scale-110 transition-transform duration-300`}>
                <f.icon size={20} />
              </div>
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-bold text-slate-100 text-base">{f.title}</h3>
                <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${f.badgeColor}`}>
                  {f.badge}
                </span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              <Link
                to="/features"
                className={`flex items-center gap-1 text-xs font-semibold mt-4 ${f.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
              >
                Learn more <ChevronRight size={12} />
              </Link>
            </div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link
            to="/features"
            className="inline-flex items-center gap-2 btn-secondary px-6 py-2.5 rounded-xl text-sm font-semibold"
          >
            View All 15 Modules <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* ══════════════ DIVIDER ══════════════ */}
      <div className="section-divider mx-auto max-w-7xl" />

      {/* ══════════════ ROI CALCULATOR ══════════════ */}
      <section className="py-20 px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="badge-pill-emerald badge-pill mb-4 inline-flex">
              <TrendingUp size={11} />
              ROI Analytics
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-100 mt-4 mb-4 leading-tight">
              Calculate your operational<br />
              <span className="gradient-text">hours & budget savings</span>
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed mb-8">
              Our automated hire-to-exit lifecycle and AI-powered ticket deflections eliminate routine HR overhead. Drag the sliders to compute your savings.
            </p>

            <div className="space-y-8">
              <div className="space-y-3">
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-slate-300">Total Employees</span>
                  <span className="text-indigo-400 font-bold">{headcount.toLocaleString()} employees</span>
                </div>
                <input
                  type="range" min="50" max="2000" step="25" value={headcount}
                  onChange={(e) => setHeadcount(Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer h-2"
                />
                <div className="flex justify-between text-[10px] text-slate-600">
                  <span>50</span><span>2,000</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-slate-300">Average Annual Salary</span>
                  <span className="text-indigo-400 font-bold">₹{avgSalary.toLocaleString()}</span>
                </div>
                <input
                  type="range" min="300000" max="2000000" step="50000" value={avgSalary}
                  onChange={(e) => setAvgSalary(Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer h-2"
                />
                <div className="flex justify-between text-[10px] text-slate-600">
                  <span>₹3L</span><span>₹20L</span>
                </div>
              </div>
            </div>
          </div>

          {/* Results card */}
          <div className="glass-panel-glow rounded-3xl p-8 text-center space-y-6 relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-indigo-600/15 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

            <div className="relative">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Estimated Annual Savings</p>
              <p className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text mt-3"
                style={{ backgroundImage: 'linear-gradient(135deg, #818cf8, #34d399)' }}>
                ₹{totalFinancialSavings.toLocaleString()}
              </p>
              <div className="flex items-center justify-center gap-1.5 mt-2">
                <CheckCircle2 size={13} className="text-emerald-400" />
                <p className="text-xs text-emerald-400 font-semibold">From payroll audit & routine AI deflection</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-white/8 pt-6">
              <div className="text-left bg-slate-900/50 rounded-xl p-4">
                <p className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider">HR Admin Time Saved</p>
                <p className="text-xl font-black text-slate-100 mt-1 font-mono">{adminHoursSaved.toLocaleString()}</p>
                <p className="text-[10px] text-slate-400">hours / fiscal year</p>
              </div>
              <div className="text-left bg-slate-900/50 rounded-xl p-4">
                <p className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider">AI Ticket Deflection</p>
                <p className="text-xl font-black text-emerald-400 mt-1 font-mono">42%</p>
                <p className="text-[10px] text-slate-400">average deflection rate</p>
              </div>
            </div>

            <Link
              to="/pricing"
              className="block w-full text-center py-3 btn-primary rounded-xl text-sm font-bold"
            >
              See Pricing Plans <ArrowRight size={14} className="inline ml-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════ HOW IT WORKS ══════════════ */}
      <section className="py-20 px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <span className="badge-pill-violet badge-pill mb-4 inline-flex">
            <Zap size={11} />
            Quick Setup
          </span>
          <h2 className="text-4xl font-extrabold text-slate-100 mt-4 mb-4">
            Up and running in <span className="gradient-text">3 simple steps</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {/* connector lines */}
          <div className="hidden md:block absolute top-12 left-1/3 right-1/3 h-px"
            style={{ background: 'linear-gradient(90deg, rgba(99,102,241,0.4) 0%, rgba(139,92,246,0.4) 100%)' }} />

          {[
            { step: '01', icon: Users, title: 'Configure Your Org', desc: 'Set up departments, designations, shifts, and role assignments. Import existing employees via CSV.', color: 'icon-badge-indigo' },
            { step: '02', icon: Database, title: 'Connect Your Data', desc: 'MongoDB Atlas replica connects in minutes. Your data stays in your cloud region — fully isolated.', color: 'icon-badge-violet' },
            { step: '03', icon: BrainCircuit, title: 'Activate AI Layer', desc: 'The AI Operations Assistant auto-indexes your policies and connects to all 15 modules instantly.', color: 'icon-badge-emerald' },
          ].map((s, i) => (
            <div key={i} className="glass-card rounded-2xl p-7 text-center relative">
              <span className="text-[10px] font-black text-indigo-400/60 uppercase tracking-[0.3em] font-mono">{s.step}</span>
              <div className={`p-4 rounded-2xl w-fit mx-auto my-4 ${s.color}`}>
                <s.icon size={24} />
              </div>
              <h3 className="font-bold text-slate-100 text-lg mb-2">{s.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════ TESTIMONIALS ══════════════ */}
      <section className="py-20 px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <span className="badge-pill mb-4 inline-flex">
            <Star size={11} className="text-amber-400" />
            Customer Stories
          </span>
          <h2 className="text-4xl font-extrabold text-slate-100 mt-4">
            Teams that <span className="gradient-text">love EWMP</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <div key={i} className="testimonial-card">
              <div className="flex mb-3">
                {Array.from({ length: t.stars }).map((_, si) => (
                  <Star key={si} size={12} className="text-amber-400 fill-amber-400" />
                ))}
              </div>
              <p className="text-sm text-slate-300 leading-relaxed mb-6 relative z-10">{t.quote}</p>
              <div className="flex items-center gap-3 border-t border-white/6 pt-4">
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${t.color} flex items-center justify-center text-white text-xs font-black flex-shrink-0`}>
                  {t.initials}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-200">{t.name}</p>
                  <p className="text-[11px] text-slate-500">{t.role} · {t.company}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════ INTEGRATIONS ══════════════ */}
      <section className="py-20 px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <span className="badge-pill-emerald badge-pill mb-4 inline-flex">
          <Globe size={11} />
          Tech Stack
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-100 mt-4 mb-4">
          Built on a <span className="gradient-text">battle-tested stack</span>
        </h2>
        <p className="text-slate-400 text-sm mb-12 max-w-xl mx-auto">
          Every component is production-grade, open-source, and enterprise battle-tested.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          {integrations.map((intg, i) => (
            <div key={i} className="integration-chip">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: intg.dot, boxShadow: `0 0 6px ${intg.dot}` }} />
              {intg.name}
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════ CTA BANNER ══════════════ */}
      <section className="py-20 px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="cta-banner p-10 sm:p-16 text-center space-y-6">
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

          <span className="badge-pill mb-2 inline-flex">
            <Sparkles size={11} />
            Ready to Transform?
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-100 leading-tight">
            Start your workforce<br />
            <span className="gradient-text-hero">revolution today</span>
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            Test the complete system end-to-end. Swap between roles, mark attendance, approve leaves, run monthly payroll, and query the AI assistant — all in one platform.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              to="/register"
              className="btn-primary flex items-center gap-2 px-8 py-3.5 rounded-2xl text-base font-bold shadow-glow-indigo"
            >
              <Zap size={16} />
              Get Started Free
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/contact"
              className="btn-secondary flex items-center gap-2 px-8 py-3.5 rounded-2xl text-base font-semibold"
            >
              Schedule a Demo
            </Link>
          </div>
          <p className="text-[11px] text-slate-600 pt-2">No credit card required · Enterprise plans available · SOC2 Certified</p>
        </div>
      </section>

    </div>
  );
}
