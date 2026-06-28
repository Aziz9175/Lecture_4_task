import { Sun, Moon, Volume2, VolumeX, Zap, Sparkles } from "lucide-react";

interface HeaderProps {
  isDarkMode: boolean;
  onToggleTheme: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  score: number;
}

export default function Header({
  isDarkMode,
  onToggleTheme,
  isMuted,
  onToggleMute,
  score,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl border-b bg-white/45 dark:bg-zinc-950/40 border-zinc-200/50 dark:border-white/10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center space-x-3" id="brand-logo">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-amber-400 dark:bg-amber-400 text-slate-900 shadow-[0_0_20px_rgba(251,191,36,0.3)] border border-amber-400/30">
            <Zap className="w-5 h-5 fill-slate-900" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-base sm:text-lg font-bold font-sans tracking-tight bg-gradient-to-r from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-400 bg-clip-text text-transparent">
              Energy to Light <span className="text-amber-500 dark:text-amber-400">Simulator</span>
            </h1>
          </div>
        </div>

        {/* Global Control Stats */}
        <div className="flex items-center space-x-3 md:space-x-4">
          {/* Efficiency Metric Emblem */}
          <div className="hidden md:flex items-center gap-2 bg-zinc-900/10 dark:bg-slate-900/50 px-3.5 py-1.5 rounded-full border border-zinc-200/50 dark:border-white/5">
            <span className="text-[10px] uppercase tracking-widest text-zinc-500 dark:text-slate-400 font-bold">Grid Efficiency</span>
            <span className="text-xs text-amber-500 dark:text-amber-400 font-mono font-black">94.2%</span>
          </div>

          {/* Quiz Score Badge */}
          {score > 0 && (
            <div 
              id="quiz-score-badge"
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400 border border-indigo-500/20 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 animate-spin-slow" />
              <span>Quiz: {score} pts</span>
            </div>
          )}

          {/* Mute Toggle */}
          <button
            id="mute-toggle-btn"
            onClick={onToggleMute}
            className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/20 dark:bg-white/5 text-zinc-600 dark:text-zinc-400 hover:bg-white/30 dark:hover:bg-white/10 border border-zinc-200/50 dark:border-white/10 transition-all duration-200 cursor-pointer"
            aria-label={isMuted ? "Unmute sounds" : "Mute sounds"}
            title={isMuted ? "Unmute sound effects" : "Mute sound effects"}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-rose-500" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-500" />
            )}
          </button>

          {/* Theme Toggle */}
          <div className="flex gap-1 bg-zinc-900/10 dark:bg-white/5 p-1 rounded-full border border-zinc-200/50 dark:border-white/10">
            <button 
              onClick={() => onToggleTheme()}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all duration-300 cursor-pointer ${!isDarkMode ? "bg-white text-zinc-900 shadow-md" : "text-zinc-400 hover:text-zinc-200"}`}
            >
              Light
            </button>
            <button 
              onClick={() => onToggleTheme()}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all duration-300 cursor-pointer ${isDarkMode ? "bg-indigo-600 text-white shadow-lg" : "text-zinc-500 hover:text-zinc-800"}`}
            >
              Dark
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
