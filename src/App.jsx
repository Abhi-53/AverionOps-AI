import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import DashboardLayout from './components/layout/DashboardLayout';

// Marketing Views
import Landing from './views/Landing';
import Features from './views/Features';
import Solutions from './views/Solutions';
import Pricing from './views/Pricing';
import About from './views/About';
import Contact from './views/Contact';
import Documentation from './views/Documentation';

// Redesigned Auth Views
import Login from './auth/Login';
import Register from './auth/Register';
import OTP from './auth/OTP';
import ForgotPassword from './auth/ForgotPassword';
import ResetPassword from './auth/ResetPassword';

// Dashboard Views
import HomeDashboard from './views/Dashboard/HomeDashboard';
import EmployeeDirectory from './views/Dashboard/EmployeeDirectory';
import RecruitmentPipeline from './views/Dashboard/RecruitmentPipeline';
import AttendanceLedger from './views/Dashboard/AttendanceLedger';
import LeaveLedger from './views/Dashboard/LeaveLedger';
import PayrollOperations from './views/Dashboard/PayrollOperations';
import ITOperations from './views/Dashboard/ITOperations';
import ProjectsKanban from './views/Dashboard/ProjectsKanban';
import ComplianceConsole from './views/Dashboard/ComplianceConsole';
import CompanySetup from './views/Dashboard/CompanySetup';

// Route Wrappers
import ProtectedRoute from './routes/ProtectedRoute';
import PublicRoute from './routes/PublicRoute';
import RBACRoute from './routes/RBACRoute';

function AppContent() {
  const location = useLocation();
  const isDashboardRoute = location.pathname.startsWith('/dashboard');

  return (
    <div className="flex flex-col min-h-screen" style={{ backgroundColor: 'var(--color-bg-body)', transition: 'background-color 0.45s ease' }}>
      {/* Dynamic Navbar */}
      <Navbar />

      {/* Main Page Workspace */}
      <div className="flex-1">
        <Routes>
          {/* Public Marketing site */}
          <Route path="/" element={<Landing />} />
          <Route path="/features" element={<Features />} />
          <Route path="/solutions" element={<Solutions />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/docs" element={<Documentation />} />

          {/* Guest/Auth routes wrapped in PublicRoute */}
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/verify-otp" element={<PublicRoute><OTP /></PublicRoute>} />
          <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
          <Route path="/reset-password" element={<PublicRoute><ResetPassword /></PublicRoute>} />

          {/* Secure Dashboard Routes wrapped in ProtectedRoute */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardLayout><HomeDashboard /></DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Scoped Sub-Modules wrapped in RBACRoute */}
          <Route path="/dashboard/employees" element={
            <ProtectedRoute>
              <RBACRoute allowedRoles={['SUPER_ADMIN', 'HR_MANAGER', 'MANAGER']}>
                <DashboardLayout><EmployeeDirectory /></DashboardLayout>
              </RBACRoute>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/recruitment" element={
            <ProtectedRoute>
              <RBACRoute allowedRoles={['SUPER_ADMIN', 'HR_MANAGER']}>
                <DashboardLayout><RecruitmentPipeline /></DashboardLayout>
              </RBACRoute>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/attendance" element={
            <ProtectedRoute>
              <RBACRoute allowedRoles={['SUPER_ADMIN', 'HR_MANAGER', 'MANAGER', 'TEAM_LEAD', 'EMPLOYEE', 'FINANCE', 'IT_ADMIN', 'AUDITOR']}>
                <DashboardLayout><AttendanceLedger /></DashboardLayout>
              </RBACRoute>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/leave" element={
            <ProtectedRoute>
              <RBACRoute allowedRoles={['SUPER_ADMIN', 'HR_MANAGER', 'MANAGER', 'TEAM_LEAD', 'EMPLOYEE']}>
                <DashboardLayout><LeaveLedger /></DashboardLayout>
              </RBACRoute>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/payroll" element={
            <ProtectedRoute>
              <RBACRoute allowedRoles={['SUPER_ADMIN', 'FINANCE', 'EMPLOYEE']}>
                <DashboardLayout><PayrollOperations /></DashboardLayout>
              </RBACRoute>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/projects" element={
            <ProtectedRoute>
              <RBACRoute allowedRoles={['SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD', 'EMPLOYEE']}>
                <DashboardLayout><ProjectsKanban /></DashboardLayout>
              </RBACRoute>
            </ProtectedRoute>
          } />
          
          <Route path="/dashboard/assets" element={
            <ProtectedRoute>
              <RBACRoute allowedRoles={['SUPER_ADMIN', 'IT_ADMIN', 'EMPLOYEE']}>
                <DashboardLayout><ITOperations initialTab="assets" /></DashboardLayout>
              </RBACRoute>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/helpdesk" element={
            <ProtectedRoute>
              <RBACRoute allowedRoles={['SUPER_ADMIN', 'IT_ADMIN', 'HR_MANAGER', 'MANAGER', 'TEAM_LEAD', 'EMPLOYEE']}>
                <DashboardLayout><ITOperations initialTab="tickets" /></DashboardLayout>
              </RBACRoute>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/documents" element={
            <ProtectedRoute>
              <RBACRoute allowedRoles={['SUPER_ADMIN', 'HR_MANAGER', 'MANAGER', 'TEAM_LEAD', 'EMPLOYEE', 'FINANCE', 'IT_ADMIN', 'AUDITOR']}>
                <DashboardLayout><ComplianceConsole initialTab="documents" /></DashboardLayout>
              </RBACRoute>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/audit" element={
            <ProtectedRoute>
              <RBACRoute allowedRoles={['SUPER_ADMIN', 'AUDITOR']}>
                <DashboardLayout><ComplianceConsole initialTab="audit" /></DashboardLayout>
              </RBACRoute>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/reports" element={
            <ProtectedRoute>
              <RBACRoute allowedRoles={['SUPER_ADMIN', 'HR_MANAGER', 'MANAGER', 'FINANCE']}>
                <DashboardLayout><CompanySetup initialTab="reports" /></DashboardLayout>
              </RBACRoute>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/admin" element={
            <ProtectedRoute>
              <RBACRoute allowedRoles={['SUPER_ADMIN']}>
                <DashboardLayout><CompanySetup initialTab="admin" /></DashboardLayout>
              </RBACRoute>
            </ProtectedRoute>
          } />
        </Routes>
      </div>

      {/* Conditionally render marketing footer */}
      {!isDashboardRoute && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
