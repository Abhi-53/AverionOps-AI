import React from 'react';
import { useAuth } from '../../context/AuthContext';

// Import Scoped Dashboards
import SuperAdmin from '../../dashboards/SuperAdmin';
import HR from '../../dashboards/HR';
import Manager from '../../dashboards/Manager';
import TeamLead from '../../dashboards/TeamLead';
import Employee from '../../dashboards/Employee';
import Finance from '../../dashboards/Finance';
import IT from '../../dashboards/IT';
import Auditor from '../../dashboards/Auditor';

export default function HomeDashboard() {
  const { user } = useAuth();
  const role = user?.role || 'EMPLOYEE';

  switch (role) {
    case 'SUPER_ADMIN':
      return <SuperAdmin />;
    case 'HR_MANAGER':
      return <HR />;
    case 'MANAGER':
      return <Manager />;
    case 'TEAM_LEAD':
      return <TeamLead />;
    case 'EMPLOYEE':
      return <Employee />;
    case 'FINANCE':
      return <Finance />;
    case 'IT_ADMIN':
      return <IT />;
    case 'AUDITOR':
      return <Auditor />;
    default:
      return <Employee />;
  }
}
