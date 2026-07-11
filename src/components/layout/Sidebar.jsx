import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { 
  LayoutDashboard, Users, UserCheck, Calendar, Coffee, Banknote, 
  FolderGit2, Monitor, HelpCircle, FileText, BarChart3, Shield, Settings,
  Clock, ShieldAlert
} from 'lucide-react';

export default function Sidebar() {
  const { user } = useAuth();
  const { isDark, tokens } = useTheme();
  const role = user?.role || 'EMPLOYEE';

  const hasAccess = (module) => {
    if (role === 'SUPER_ADMIN') return true;
    switch (module) {
      case 'dashboard': return true;
      case 'employees': return ['SUPER_ADMIN', 'HR_MANAGER', 'MANAGER'].includes(role);
      case 'recruitment': return ['SUPER_ADMIN', 'HR_MANAGER'].includes(role);
      case 'attendance': return ['SUPER_ADMIN', 'HR_MANAGER', 'MANAGER', 'TEAM_LEAD', 'EMPLOYEE', 'FINANCE', 'IT_ADMIN', 'AUDITOR'].includes(role);
      case 'leave': return ['SUPER_ADMIN', 'HR_MANAGER', 'MANAGER', 'TEAM_LEAD', 'EMPLOYEE'].includes(role);
      case 'payroll': return ['SUPER_ADMIN', 'FINANCE', 'EMPLOYEE'].includes(role);
      case 'projects': return ['SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD', 'EMPLOYEE'].includes(role);
      case 'assets': return ['SUPER_ADMIN', 'IT_ADMIN', 'EMPLOYEE'].includes(role);
      case 'helpdesk': return ['SUPER_ADMIN', 'IT_ADMIN', 'HR_MANAGER', 'MANAGER', 'TEAM_LEAD', 'EMPLOYEE'].includes(role);
      case 'documents': return ['SUPER_ADMIN', 'HR_MANAGER', 'MANAGER', 'TEAM_LEAD', 'EMPLOYEE', 'FINANCE', 'IT_ADMIN', 'AUDITOR'].includes(role);
      case 'reports': return ['SUPER_ADMIN', 'HR_MANAGER', 'MANAGER', 'FINANCE'].includes(role);
      case 'audit': return ['SUPER_ADMIN', 'AUDITOR'].includes(role);
      case 'admin': return ['SUPER_ADMIN'].includes(role);
      default: return false;
    }
  };

  const menuItems = [
    { name: 'Dashboard Home', path: '/dashboard', icon: LayoutDashboard, module: 'dashboard' },
    { name: 'Employee Directory', path: '/dashboard/employees', icon: Users, module: 'employees' },
    { name: 'Recruitment Funnel', path: '/dashboard/recruitment', icon: UserCheck, module: 'recruitment' },
    { name: 'Attendance Ledger', path: '/dashboard/attendance', icon: Clock, module: 'attendance' },
    { name: 'Leave Ledger', path: '/dashboard/leave', icon: Coffee, module: 'leave' },
    { name: 'Payroll & Payslips', path: '/dashboard/payroll', icon: Banknote, module: 'payroll' },
    { name: 'Projects & Tasks', path: '/dashboard/projects', icon: FolderGit2, module: 'projects' },
    { name: 'Asset Registry', path: '/dashboard/assets', icon: Monitor, module: 'assets' },
    { name: 'Help Desk Queue', path: '/dashboard/helpdesk', icon: HelpCircle, module: 'helpdesk' },
    { name: 'Document Library', path: '/dashboard/documents', icon: FileText, module: 'documents' },
    { name: 'Reports & Analytics', path: '/dashboard/reports', icon: BarChart3, module: 'reports' },
    { name: 'Audit Log Console', path: '/dashboard/audit', icon: Shield, module: 'audit' },
    { name: 'Admin Console', path: '/dashboard/admin', icon: Settings, module: 'admin' },
  ];

  // Theme-aware class helpers using central tokens
  const sidebarBg = isDark
    ? 'bg-zinc-900 border-r border-zinc-800'
    : 'bg-white border-r border-zinc-200';

  const userCardBg = isDark
    ? 'bg-zinc-950 border border-zinc-800'
    : 'bg-zinc-50 border border-zinc-200';

  const userNameClass = tokens.textPrimary;
  const userRoleClass = isDark ? 'text-indigo-400' : 'text-indigo-600';

  const navInactive = isDark
    ? 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100'
    : 'text-zinc-650 hover:bg-zinc-100 hover:text-zinc-900';

  const navActive = isDark
    ? 'bg-indigo-600 text-white shadow-glow-indigo'
    : 'bg-indigo-600 text-white shadow-sm';

  const footerClass = isDark
    ? 'border-t border-zinc-800 text-zinc-500'
    : 'border-t border-zinc-200 text-zinc-400';

  return (
    <aside className={`w-64 ${sidebarBg} min-h-[calc(100vh-60px)] flex flex-col justify-between p-4 flex-shrink-0 relative z-20 transition-colors duration-300`}>
      <div className="space-y-6">
        {/* User Scoped Details Card */}
        <div className={`p-3 ${userCardBg} rounded-xl flex items-center gap-3 transition-colors`}>
          <div className="w-9 h-9 bg-indigo-600 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0">
            {user?.name?.charAt(0)}
          </div>
          <div className="min-w-0">
            <h4 className={`text-xs font-semibold ${userNameClass} truncate transition-colors`}>{user?.name}</h4>
            <p className={`text-[9px] ${userRoleClass} font-semibold tracking-wider mt-0.5 truncate uppercase transition-colors`}>
              {role.replace('_', ' ')}
            </p>
          </div>
        </div>

        {/* Dynamic Navigation Menu */}
        <nav className="space-y-1">
          {menuItems
            .filter(item => hasAccess(item.module))
            .map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === '/dashboard'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive ? navActive : navInactive
                  }`
                }
              >
                <item.icon size={15} />
                <span>{item.name}</span>
              </NavLink>
            ))}
        </nav>
      </div>

      {/* Footer Info */}
      <div className={`pt-4 ${footerClass} text-[10px] space-y-1 font-mono transition-colors`}>
        <p>Tenant: EWM Corp</p>
        <p>Auth Mode: JWT + Cookie</p>
      </div>
    </aside>
  );
}
