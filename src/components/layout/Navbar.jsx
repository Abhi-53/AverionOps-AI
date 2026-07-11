import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationContext';
import {
  Sparkles, Bell, Menu, X, ArrowRight, BookOpen, Layers,
  LogOut, ShieldAlert, ChevronDown, Zap
} from 'lucide-react';
import AIAssistantDrawer from '../shared/AIAssistantDrawer';
import ThemeToggle from '../shared/ThemeToggle';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, stopImpersonation } = useAuth();
  const { isDark } = useTheme();
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useNotifications();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleExitImpersonation = async () => {
    await stopImpersonation();
    window.location.reload();
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Features', path: '/features' },
    { name: 'Solutions', path: '/solutions' },
    { name: 'Pricing', path: '/pricing' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  const isDashboardRoute = location.pathname.startsWith('/dashboard');
  const isActive = (path) => location.pathname === path;

  // Theme-aware text classes
  const logoTextClass = isDark ? 'text-white' : 'text-slate-900';
  const navLinkInactive = isDark
    ? 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80';
  const navLinkActiveClass = isDark
    ? 'text-indigo-300 bg-indigo-500/8'
    : 'text-indigo-600 bg-indigo-50';
  const iconMuted = isDark ? 'text-slate-500 hover:text-slate-200' : 'text-slate-400 hover:text-slate-700';
  const badgeBg = isDark
    ? 'bg-slate-900 border-slate-800 text-slate-500'
    : 'bg-slate-100 border-slate-200 text-slate-500';

  return (
    <>
      {/* Impersonation Banner */}
      {user?.impersonatedBy && (
        <div className="bg-amber-500/90 backdrop-blur-sm text-amber-950 text-xs px-4 py-2.5 text-center font-semibold flex items-center justify-center gap-2 relative z-50">
          <ShieldAlert size={14} className="animate-bounce" />
          <span>
            Impersonation Active — Viewing portal as <strong>{user.name}</strong> ({user.role.replace(/_/g, ' ')})
          </span>
          <button
            onClick={handleExitImpersonation}
            className="ml-3 bg-amber-900/20 hover:bg-amber-900/40 px-3 py-0.5 rounded-full text-[10px] uppercase font-black tracking-wider transition-colors cursor-pointer border border-amber-800/30"
          >
            Exit Session
          </button>
        </div>
      )}

      <nav
        className={`sticky top-0 z-40 transition-all duration-300 ${scrolled
          ? 'glass-nav shadow-lg shadow-black/10'
          : `bg-transparent border-b border-transparent`
          }`}
        style={scrolled ? {} : { borderBottom: '1px solid transparent' }}
      >
        {/* Animated gradient border at bottom when scrolled */}
        {scrolled && (
          <div className="absolute bottom-0 left-0 right-0 h-px"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(99,102,241,0.4) 30%, rgba(139,92,246,0.4) 70%, transparent 100%)'
            }}
          />
        )}

        <div className="w-full px-6 sm:px-8">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center h-16 w-full">

            {/* Zone Alpha (Left): Branding / Logo */}
            <div className="flex items-center justify-start">
              <Link
                to="/"
                className="flex items-center gap-3 flex-shrink-0 group"
              >
                {/* Logo Icon */}
                <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-200 bg-indigo-50 shadow-sm transition-all duration-300 group-hover:scale-105 dark:border-indigo-500/30 dark:bg-indigo-500/10">
                  <Layers
                    size={22}
                    className="text-indigo-600 dark:text-indigo-400 transition-transform duration-300 group-hover:rotate-6"
                  />
                </div>

                {/* Brand */}
                <div className="flex items-center gap-2">
                  <h1
                    className="text-[34px] font-extrabold tracking-tight"
                    style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                  >
                    AverionOps
                    <span style={{ color: "#6366f1" }}>AI</span>
                  </h1>

                  <span className="hidden md:flex items-center rounded-lg bg-slate-900 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                    Enterprise
                  </span>
                </div>
              </Link>
            </div>

            {/* Zone Beta (Center): Absolute Centered Navigation Links */}
            <div className="flex justify-center items-center w-full">
              {!isDashboardRoute && (
                <div className="hidden lg:flex items-center gap-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      to={link.path}
                      className={`nav-link-underline relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isActive(link.path)
                        ? navLinkActiveClass
                        : navLinkInactive
                        }`}
                    >
                      {link.name}
                      {isActive(link.path) && (
                        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-indigo-500" />
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Zone Gamma (Right): Action Controls */}
            <div className="flex items-center justify-end space-x-4">
              {/* Theme Toggle Slider */}
              <ThemeToggle />

              {/* Book/Documentation icon */}
              <Link
                to="/docs"
                title="API Documentation"
                className={`p-2 rounded-lg transition-all duration-200 ${iconMuted} ${isDark ? 'hover:bg-white/5' : 'hover:bg-slate-100'}`}
              >
                <BookOpen size={17} />
              </Link>

              {isAuthenticated ? (
                <>
                  {/* Notifications */}
                  <div className="relative">
                    <button
                      onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                      className={`relative p-2 rounded-lg transition-all duration-200 cursor-pointer ${iconMuted} ${isDark ? 'hover:bg-white/5' : 'hover:bg-slate-100'}`}
                    >
                      <Bell size={17} />
                      {unreadCount > 0 && (
                        <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
                      )}
                    </button>

                    {notifDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-80 glass-card rounded-2xl overflow-hidden z-50 shadow-2xl">
                        <div className={`p-3 border-b flex items-center justify-between ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                          <span className={`text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Notifications</span>
                          <button
                            onClick={markAllNotificationsRead}
                            className="text-[9px] text-indigo-500 hover:underline font-semibold cursor-pointer"
                          >
                            Mark all read
                          </button>
                        </div>
                        <div className={`max-h-64 overflow-y-auto divide-y ${isDark ? 'divide-white/5' : 'divide-slate-100'}`}>
                          {notifications.slice(0, 5).map((notif) => (
                            <div
                              key={notif.id}
                              onClick={() => { markNotificationRead(notif.id); setNotifDropdownOpen(false); }}
                              className={`p-3 cursor-pointer transition-colors ${!notif.isRead
                                ? (isDark ? 'bg-indigo-950/30 hover:bg-indigo-950/50' : 'bg-indigo-50 hover:bg-indigo-100/50')
                                : (isDark ? 'hover:bg-white/3' : 'hover:bg-slate-50')
                                }`}
                            >
                              <p className={`text-[11px] font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{notif.title}</p>
                              <p className={`text-[10px] mt-0.5 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{notif.message}</p>
                              <span className={`text-[9px] mt-1 block ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>{new Date(notif.createdAt).toLocaleTimeString()}</span>
                            </div>
                          ))}
                          {notifications.length === 0 && (
                            <div className={`p-6 text-center text-xs ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>No active alerts.</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* AI Assistant */}
                  <button
                    onClick={() => setAiDrawerOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-emerald-500/25 text-emerald-500 bg-emerald-500/8 hover:bg-emerald-500/15 hover:border-emerald-500/40 transition-all duration-200 cursor-pointer"
                    style={{ boxShadow: '0 0 12px rgba(16,185,129,0.1)' }}
                  >
                    <Sparkles size={13} className="animate-pulse" />
                    <span className="hidden sm:inline">Ask AI</span>
                  </button>

                  {/* Dashboard / Site toggle */}
                  {isDashboardRoute ? (
                    <Link
                      to="/"
                      className={`hidden md:inline-flex text-xs font-semibold transition-colors px-3 py-1.5 border rounded-lg ${isDark
                        ? 'text-slate-300 hover:text-white border-white/10 hover:border-white/20 hover:bg-white/5'
                        : 'text-slate-600 hover:text-slate-900 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                    >
                      Back to Site
                    </Link>
                  ) : (
                    <Link
                      to="/dashboard"
                      className="hidden md:inline-flex items-center gap-1 btn-primary text-xs font-semibold px-3.5 py-1.5 rounded-lg"
                    >
                      Dashboard
                      <ArrowRight size={11} />
                    </Link>
                  )}

                  {/* Logout */}
                  <button
                    onClick={handleLogout}
                    title="Sign Out"
                    className={`hidden md:flex items-center gap-1.5 p-2 rounded-lg border text-xs font-semibold cursor-pointer transition-all duration-200 ${isDark
                      ? 'border-white/8 hover:border-rose-500/30 hover:bg-rose-500/8 text-slate-500 hover:text-rose-400'
                      : 'border-slate-200 hover:border-rose-300 hover:bg-rose-50 text-slate-400 hover:text-rose-500'
                      }`}
                  >
                    <LogOut size={15} />
                    <span className="hidden lg:inline text-xs">Sign Out</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className={`hidden sm:inline-flex text-sm font-medium px-3 py-1.5 rounded-lg transition-all duration-200 ${isDark
                      ? 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="btn-primary flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-xl"
                  >
                    <Zap size={13} />
                    Get Started
                  </Link>
                </>
              )}

              {/* Mobile menu toggle */}
              {!isDashboardRoute && (
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className={`lg:hidden p-2 rounded-lg transition-all duration-200 ml-1 ${isDark
                    ? 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                >
                  {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && !isDashboardRoute && (
          <div className={`lg:hidden absolute top-full left-0 w-full glass-nav z-50 animate-slide-up ${isDark ? 'border-b border-white/5' : 'border-b border-slate-200'}`}>
            <div className="px-4 py-5 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive(link.path)
                    ? (isDark
                      ? 'text-indigo-300 bg-indigo-500/10 border border-indigo-500/20'
                      : 'text-indigo-600 bg-indigo-50 border border-indigo-200')
                    : (isDark
                      ? 'text-slate-300 hover:text-white hover:bg-white/5'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50')
                    }`}
                >
                  {link.name}
                </Link>
              ))}

              <div className={`pt-3 mt-3 space-y-2 border-t ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="btn-primary flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold"
                    >
                      Go to Dashboard <ArrowRight size={14} />
                    </Link>
                    <button
                      onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                      className={`w-full flex items-center justify-center gap-2 py-2.5 border rounded-xl font-semibold text-sm cursor-pointer transition-all ${isDark
                        ? 'border-white/10 hover:border-rose-500/30 text-rose-400'
                        : 'border-slate-200 hover:border-rose-300 text-rose-500'
                        }`}
                    >
                      <LogOut size={14} /> Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-center py-2.5 border rounded-xl font-semibold text-sm transition-all ${isDark
                        ? 'border-white/10 text-slate-300 hover:bg-white/5'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="btn-primary flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold"
                    >
                      <Zap size={13} /> Get Started Free
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* AI Drawer */}
      <AIAssistantDrawer isOpen={aiDrawerOpen} onClose={() => setAiDrawerOpen(false)} />
    </>
  );
}
