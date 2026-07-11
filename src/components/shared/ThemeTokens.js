export function getThemeTokens(isDark) {
  return {
    // Backgrounds
    workspaceBg: isDark ? "bg-zinc-950" : "bg-zinc-50",
    card: isDark 
      ? "glass-panel p-5 rounded-2xl border border-zinc-800/50" 
      : "bg-white border border-zinc-200 p-5 rounded-2xl shadow-sm",
    cardHeader: isDark 
      ? "p-4 border-b border-zinc-800/80 bg-zinc-900/25 flex items-center justify-between" 
      : "p-4 border-b border-zinc-200 bg-zinc-50 flex items-center justify-between",
    cardTitle: isDark 
      ? "text-xs font-bold uppercase tracking-wider text-zinc-300" 
      : "text-xs font-bold uppercase tracking-wider text-zinc-800",
    cardDesc: isDark 
      ? "text-[10px] text-zinc-500" 
      : "text-[10px] text-zinc-500",

    // Typography
    textPrimary: isDark ? "text-zinc-100" : "text-zinc-900",
    textSecondary: isDark ? "text-zinc-400" : "text-zinc-700",
    textMuted: isDark ? "text-zinc-500" : "text-zinc-500",
    textMutedSub: isDark ? "text-zinc-650" : "text-zinc-400",

    // Form Controls
    label: isDark ? "text-[10px] text-zinc-500 font-bold" : "text-[10px] text-zinc-600 font-bold",
    input: isDark 
      ? "w-full px-3 py-2 bg-zinc-955 border border-zinc-800 rounded-lg text-zinc-200 focus:outline-none" 
      : "w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-zinc-800 focus:outline-none",

    // Buttons
    buttonPrimary: "w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold shadow-sm transition-all cursor-pointer",
    buttonSecondary: isDark 
      ? "flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-350 hover:text-white border border-zinc-800/80 rounded-lg text-xs font-semibold transition-all cursor-pointer" 
      : "flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-zinc-100 text-zinc-700 hover:text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-sm",

    // Badges
    badgeNeutral: isDark 
      ? "bg-zinc-900 border border-zinc-800 text-zinc-400 font-mono px-2 py-0.5 rounded text-[10px]" 
      : "bg-zinc-100 border border-zinc-200 text-zinc-650 font-mono px-2 py-0.5 rounded text-[10px]",
    badgeInfo: isDark 
      ? "bg-indigo-500/10 border border-indigo-500/20 text-indigo-400" 
      : "bg-indigo-50 border border-indigo-200 text-indigo-700",
    badgeSuccess: isDark 
      ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" 
      : "bg-emerald-50 border border-emerald-200 text-emerald-700",
    badgeWarning: isDark 
      ? "bg-amber-500/10 border border-amber-500/20 text-amber-400" 
      : "bg-amber-50 border border-amber-200 text-amber-700",
    badgeError: isDark 
      ? "bg-rose-500/10 border border-rose-500/20 text-rose-400" 
      : "bg-rose-50 border border-rose-200 text-rose-700",

    // Tables & Dividers
    tableHeader: isDark 
      ? "text-zinc-500 uppercase text-[9px] tracking-wider border-b border-zinc-800" 
      : "text-zinc-600 uppercase text-[9px] tracking-wider border-b border-zinc-300",
    tableRow: isDark ? "hover:bg-zinc-900/30 transition-colors" : "hover:bg-zinc-50 transition-colors",
    tableBorder: isDark ? "border-zinc-850" : "border-zinc-200",
    divide: isDark ? "divide-zinc-850" : "divide-zinc-200",
    border: isDark ? "border-zinc-800" : "border-zinc-200",

    // SVG Chart Elements
    chartGrid: isDark ? "#27272a" : "#e4e4e7",
    chartLabel: isDark ? "#71717a" : "#4b5563"
  };
}
