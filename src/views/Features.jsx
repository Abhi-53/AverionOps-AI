import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Sparkles, Key, Landmark, User, Search, CheckCircle2,
  Clock, Coffee, Banknote, FolderGit2, ShieldAlert,
  Monitor, HelpCircle, FileText, BarChart3, Bell, BrainCircuit,
  ChevronRight, Database, Cpu, Zap
} from 'lucide-react';

const categories = ['Core HR', 'Daily Operations', 'Finance & Assets', 'AI & Intelligence'];

const modules = [
  { id: 'auth-user-mgmt', name: 'Authentication & User Mgmt', icon: Key, category: 'Core HR', summary: 'Secure login, JWT sessions, and dynamic role mapping.', features: ['bcrypt password hashing', 'Account lock after 5 attempts', 'Refresh token rotation'], rules: ['Password ≥ 8 chars with upper, lower, number, special', 'User accounts created only by HR/Admin'], db: 'users, auditLogs', badge: 'Security', badgeColor: 'icon-badge-indigo', accent: 'text-indigo-400', glow: 'rgba(99,102,241,0.12)' },
  { id: 'org-mgmt', name: 'Organization Management', icon: Landmark, category: 'Core HR', summary: 'Manage tenant details, departments, designations, shifts, and holiday calendars.', features: ['Nested department hierarchies', 'GPS attendance geofences', 'Shift calendars'], rules: ['Department codes must be unique per org', 'Each department has exactly one manager'], db: 'organizations, departments, designations, shifts', badge: 'Core', badgeColor: 'icon-badge-violet', accent: 'text-violet-400', glow: 'rgba(139,92,246,0.12)' },
  { id: 'employee-mgmt', name: 'Employee Management', icon: User, category: 'Core HR', summary: 'Master registry of employee identities, professional records, and lifecycles.', features: ['Lifecycle timeline tracking', 'Auto-generated EMP#### IDs', 'CSV data export'], rules: ['Joining dates cannot be future dates', 'Salary fields restricted to HR/Finance'], db: 'employees', badge: 'HR', badgeColor: 'icon-badge-emerald', accent: 'text-emerald-400', glow: 'rgba(16,185,129,0.12)' },
  { id: 'recruitment-pipeline', name: 'Recruitment Pipeline', icon: Search, category: 'Core HR', summary: 'Candidate pipelines, interview coordination, and structured feedback.', features: ['Kanban pipeline columns', 'AI-assisted resume screening', 'Offer letter generation'], rules: ['Resume upload mandatory before screening', 'Candidates auto-convert to employees'], db: 'candidates, interviews, offers', badge: 'Talent', badgeColor: 'icon-badge-cyan', accent: 'text-cyan-400', glow: 'rgba(6,182,212,0.12)' },
  { id: 'attendance-geolocation', name: 'Attendance & Geolocation', icon: Clock, category: 'Daily Operations', summary: 'Track check-ins/outs, log locations, compute working hours, and track overtime.', features: ['GPS verification geochecks', 'Attendance correction workflow', 'Late arrival triggers'], rules: ['One attendance record per employee per day', 'Overtime starts after configured shift hours'], db: 'attendances', badge: 'Ops', badgeColor: 'icon-badge-amber', accent: 'text-amber-400', glow: 'rgba(245,158,11,0.12)' },
  { id: 'leave-mgmt', name: 'Leave Management', icon: Coffee, category: 'Daily Operations', summary: 'Leave applications, automatic balances, and approval routing.', features: ['Quota tracking by leave type', 'Calendar synchronization', 'Leave cancellation workflow'], rules: ['Leave balances can never go negative', 'Leave cannot be applied for past dates'], db: 'leavePolicies, leaveBalances, leaveRequests', badge: 'Ops', badgeColor: 'icon-badge-indigo', accent: 'text-indigo-400', glow: 'rgba(99,102,241,0.12)' },
  { id: 'project-task-mgmt', name: 'Project & Task Management', icon: FolderGit2, category: 'Daily Operations', summary: 'Track tasks, status boards (Kanban), and calculate productivity inputs.', features: ['Kanban status columns', 'Task commenting & attachments', 'Time log tracking'], rules: ['Each task has exactly one owner', 'Deadline mandatory for every task'], db: 'projects, tasks', badge: 'Productivity', badgeColor: 'icon-badge-violet', accent: 'text-violet-400', glow: 'rgba(139,92,246,0.12)' },
  { id: 'help-desk-sys', name: 'Help Desk System', icon: HelpCircle, category: 'Daily Operations', summary: 'Internal ticketing for IT and HR support with SLA tracking.', features: ['Category & priority routing', 'SLA timers', 'Threaded comment updates'], rules: ['Tickets require subject/priority', 'Only IT/HR agents can close tickets'], db: 'tickets', badge: 'Support', badgeColor: 'icon-badge-cyan', accent: 'text-cyan-400', glow: 'rgba(6,182,212,0.12)' },
  { id: 'notifications', name: 'Notifications', icon: Bell, category: 'Daily Operations', summary: 'Real-time notification hub syncing email and web sessions.', features: ['Socket.IO live push', 'Nodemailer SMTP integration', 'Preference config panels'], rules: ['Suspicious login & payroll always trigger email', 'Channel dispatch is centralized'], db: 'notifications', badge: 'Realtime', badgeColor: 'icon-badge-emerald', accent: 'text-emerald-400', glow: 'rgba(16,185,129,0.12)' },
  { id: 'automated-payroll', name: 'Automated Payroll', icon: Banknote, category: 'Finance & Assets', summary: 'Monthly payroll computation, HRA/allowances, tax calculations, and payslips.', features: ['Attendance-integrated LOP', 'Overtime earnings', 'Payslip PDF output'], rules: ['Payroll generated once per calendar month', 'Attendance must be finalized first'], db: 'salaryStructures, payrollRuns, payslips', badge: 'Finance', badgeColor: 'icon-badge-amber', accent: 'text-amber-400', glow: 'rgba(245,158,11,0.12)' },
  { id: 'it-asset-registry', name: 'IT Asset Registry', icon: Monitor, category: 'Finance & Assets', summary: 'Asset registry (laptops, phones, monitors), assignment history, and returns.', features: ['Asset tagging system', 'Assign/return flow with condition checks', 'Repair logs'], rules: ['Asset tag must be unique', 'Assets auto-flag for return on exit'], db: 'assets, assetAssignments', badge: 'IT', badgeColor: 'icon-badge-rose', accent: 'text-rose-400', glow: 'rgba(244,63,94,0.12)' },
  { id: 'doc-mgmt', name: 'Document Management', icon: FileText, category: 'Finance & Assets', summary: 'Centralized cloud storage for policies, contracts, and certificates.', features: ['Cloudinary storage integration', 'Visibility scopes (Private, Dept, Org)', 'Version history control'], rules: ['Deletion restricted to Owner or Admin', 'Max upload size 10MB'], db: 'documents', badge: 'Storage', badgeColor: 'icon-badge-indigo', accent: 'text-indigo-400', glow: 'rgba(99,102,241,0.12)' },
  { id: 'ai-ops-assistant', name: 'AI Operations Assistant', icon: BrainCircuit, category: 'AI & Intelligence', summary: 'Role-aware conversational interface grounding answers in tenant database.', features: ['Contextual RAG prompting', 'Resume skill-gap reviews', 'SLA & attendance trend explainer'], rules: ['Enforces same RBAC restrictions as REST APIs', 'Queries rate-limited to prevent cost abuse'], db: 'aiConversations, aiQueryLogs', badge: 'AI Core', badgeColor: 'icon-badge-emerald', accent: 'text-emerald-400', glow: 'rgba(16,185,129,0.15)', popular: true },
  { id: 'reports-analytics', name: 'Reports & Analytics', icon: BarChart3, category: 'AI & Intelligence', summary: 'Visual dashboards for headcount, attrition, salary costs, and ticket SLA rates.', features: ['Aggregation pipelines', 'PDF report exports', 'Redis caching for fast load'], rules: ['Data reflects role-scoped permissions only', 'Heavy reports utilize index scoping'], db: 'Computed on demand', badge: 'Analytics', badgeColor: 'icon-badge-violet', accent: 'text-violet-400', glow: 'rgba(139,92,246,0.12)' },
  { id: 'audit-log-console', name: 'Audit Log Console', icon: ShieldAlert, category: 'AI & Intelligence', summary: 'Immutable logs tracking mutations on sensitive data objects.', features: ['Append-only collection', 'IP & User Agent logging', 'Manager approval history'], rules: ['No update/delete API exposed for audit collection', 'Auditor has read-only access'], db: 'auditLogs', badge: 'Compliance', badgeColor: 'icon-badge-rose', accent: 'text-rose-400', glow: 'rgba(244,63,94,0.12)' },
];

export default function Features() {
  const [selectedCategory, setSelectedCategory] = useState('Core HR');
  const location = useLocation();

  useEffect(() => {
    const hash = location.hash;
    if (hash) {
      const targetId = hash.replace('#', '');
      const matched = modules.find((m) => m.id === targetId);
      if (matched) {
        setSelectedCategory(matched.category);
        setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.style.boxShadow = '0 0 0 2px rgba(99,102,241,0.6), 0 0 30px rgba(99,102,241,0.2)';
            setTimeout(() => { el.style.boxShadow = ''; }, 3000);
          }
        }, 150);
      }
    }
  }, [location.hash]);

  const filtered = modules.filter((m) => m.category === selectedCategory);

  const catIcons = {
    'Core HR': User,
    'Daily Operations': Clock,
    'Finance & Assets': Banknote,
    'AI & Intelligence': BrainCircuit,
  };

  return (
    <div className="relative min-h-screen bg-slate-950 overflow-hidden">
      {/* Background */}
      <div className="cyber-orb-indigo top-[-150px] right-[-100px]" />
      <div className="cyber-orb-violet bottom-[-100px] left-[-100px]" />
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 pt-16 pb-24">

        {/* Header */}
        <div className="text-center mb-14 space-y-4">
          <span className="badge-pill inline-flex">
            <Cpu size={11} />
            Enterprise Modules Directory
          </span>
          <h1 className="text-4xl sm:text-6xl font-black text-slate-100 leading-tight">
            Fully Integrated<br />
            <span className="gradient-text">Feature Blueprint</span>
          </h1>
          <p className="max-w-2xl mx-auto text-slate-400 text-base leading-relaxed">
            15 core operational modules in a single pane of glass, ensuring data consistency and workflow speed across your entire organization.
          </p>

          {/* Stats row */}
          <div className="flex flex-wrap justify-center gap-6 pt-4">
            {[
              { val: '15', label: 'Modules', icon: Cpu },
              { val: '4', label: 'Categories', icon: FolderGit2 },
              { val: '40+', label: 'API Endpoints', icon: Database },
              { val: '8', label: 'User Roles', icon: Key },
            ].map((s, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-slate-400 bg-slate-900/40 border border-white/6 px-4 py-2 rounded-full">
                <s.icon size={13} className="text-indigo-400" />
                <span className="font-black text-slate-200">{s.val}</span>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {categories.map((cat) => {
            const Icon = catIcons[cat];
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-glow-indigo'
                    : 'bg-slate-900/50 border-white/8 text-slate-400 hover:text-slate-200 hover:border-white/15 hover:bg-slate-900/70'
                }`}
              >
                <Icon size={14} />
                {cat}
                <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${active ? 'bg-white/20 text-white' : 'bg-white/5 text-slate-500'}`}>
                  {modules.filter(m => m.category === cat).length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Modules grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item, idx) => (
            <div
              key={item.id}
              id={item.id}
              className="glass-card gradient-border rounded-2xl p-6 flex flex-col justify-between space-y-5 scroll-mt-24 group transition-all duration-300"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className={`p-3 rounded-xl ${item.badgeColor} group-hover:scale-110 transition-transform duration-300`}>
                    <item.icon size={20} />
                  </div>
                  <div className="flex gap-2 items-center">
                    {item.popular && (
                      <span className="text-[9px] font-black uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/25 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Zap size={8} /> Popular
                      </span>
                    )}
                    <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-slate-100 text-base leading-tight">{item.name}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed mt-1">{item.summary}</p>
                </div>

                {/* Capabilities */}
                <div className="space-y-2">
                  <span className="text-[9px] font-black text-slate-600 uppercase tracking-[0.15em] block">Capabilities</span>
                  {item.features.map((feat, fi) => (
                    <div key={fi} className="flex items-center gap-2 text-xs text-slate-300">
                      <CheckCircle2 size={11} className="text-emerald-500 flex-shrink-0" />
                      {feat}
                    </div>
                  ))}
                </div>

                {/* Business rules */}
                <div className="space-y-1.5">
                  <span className="text-[9px] font-black text-slate-600 uppercase tracking-[0.15em] block">Enforced Rules</span>
                  {item.rules.map((rule, ri) => (
                    <p key={ri} className="text-[11px] text-slate-500 pl-3 border-l-2 border-indigo-500/25 leading-relaxed">
                      {rule}
                    </p>
                  ))}
                </div>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                <span className="text-[10px] text-slate-600 font-mono">DB: {item.db}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${item.badgeColor}`}>v1.0 API</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
