import React from 'react';
import Sidebar from './Sidebar';
import { useTheme } from '../../context/ThemeContext';

export default function DashboardLayout({ children }) {
  const { tokens } = useTheme();

  return (
    <div className={`flex ${tokens.workspaceBg} min-h-[calc(100vh-60px)] relative overflow-hidden`}>
      {/* Visual Design Background Elements */}
      <div className="absolute inset-0 cyber-mesh pointer-events-none z-0 opacity-50"></div>
      <div className="cyber-orb-indigo top-10 left-10 opacity-70"></div>
      <div className="cyber-orb-emerald bottom-10 right-10 opacity-60"></div>
      <div className="cyber-orb-violet top-1/3 left-1/4 opacity-50"></div>

      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Workspace Frame */}
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto relative z-10">
        {children}
      </main>
    </div>
  );
}
