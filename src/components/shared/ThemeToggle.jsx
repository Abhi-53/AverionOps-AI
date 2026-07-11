import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`theme-toggle-btn ${className}`}
      title={isDark ? 'Light Mode' : 'Dark Mode'}
    >
      <span className="theme-toggle-track" data-active={isDark ? 'dark' : 'light'}>
        {/* Sliding thumb */}
        <span className="theme-toggle-thumb">
          {isDark ? (
            <Moon size={11} className="theme-toggle-icon" />
          ) : (
            <Sun size={11} className="theme-toggle-icon" />
          )}
        </span>

        {/* Ambient icons for decoration */}
        <Sun size={10} className="theme-toggle-ambient-sun" />
        <Moon size={10} className="theme-toggle-ambient-moon" />
      </span>
    </button>
  );
}
