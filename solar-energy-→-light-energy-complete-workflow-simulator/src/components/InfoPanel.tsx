import { 
  ChevronRight, 
  Check, 
  AlertCircle, 
  TrendingUp, 
  ThumbsUp, 
  ThumbsDown, 
  BookOpen,
  Zap,
  Info,
  Clock
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { EnergySource } from "../data";

interface InfoPanelProps {
  activeSource: EnergySource | null;
  currentStageIndex: number;
  stageProgress: number;
}

export default function InfoPanel({ 
  activeSource, 
  currentStageIndex,
  stageProgress 
}: InfoPanelProps) {
  if (!activeSource) {
    return (
      <div 
        id="info-panel-empty-state"
        className="h-full flex flex-col items-center justify-center p-8 rounded-2xl bg-white/20 dark:bg-white/5 border border-zinc-200/50 dark:border-white/10 backdrop-blur-xl text-center text-zinc-500 dark:text-zinc-400"
      >
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          className="w-14 h-14 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-500 dark:text-indigo-400 flex items-center justify-center mb-4 border border-indigo-500/20"
        >
          <BookOpen className="w-7 h-7" />
        </motion.div>
        <h3 className="font-semibold text-lg text-zinc-800 dark:text-zinc-200">
          Transform Your Energy Source
        </h3>
        <p className="text-sm max-w-sm mt-2 text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">
          Select any of the <b>9 energy sources</b> from the list to witness physical particle flows, trigger synthetic chimes, and explore comprehensive thermodynamics conversions.
        </p>
      </div>
    );
  }

  return (
    <div 
      id="info-panel-content"
      className="rounded-2xl bg-white/20 dark:bg-white/5 border border-zinc-200/50 dark:border-white/10 backdrop-blur-xl p-5 sm:p-6 shadow-md transition-all duration-300 flex flex-col space-y-6"
    >
      {/* Title Header Block */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-zinc-200/50 dark:border-zinc-800/50 gap-4">
        <div className="flex items-center space-x-3">
          <span 
            className="w-2.5 h-10 rounded-full"
            style={{ backgroundColor: activeSource.glowColor }}
          />
          <div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
              {activeSource.name} Science Breakdown
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono mt-0.5">
              Source ID: {activeSource.id.toUpperCase()} • 8-Stage Sequential Conversion
            </p>
          </div>
        </div>

        {/* Relative Efficiency Metric Badge */}
        <div className="flex flex-col items-start sm:items-end">
          <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
            Yield Peak
          </span>
          <span 
            className="text-lg sm:text-xl font-black font-mono"
            style={{ color: activeSource.glowColor.replace("0.8", "1") }}
          >
            {activeSource.efficiency}
          </span>
        </div>
      </div>

      {/* Intro Description */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center space-x-1.5">
          <Clock className="w-3.5 h-3.5 text-indigo-500" />
          <span>General Thermodynamics</span>
        </h3>
        <p className="text-sm text-zinc-650 dark:text-slate-350 leading-relaxed font-sans">
          {activeSource.description} {activeSource.name} goes through exactly 8 highly precise mechanical, thermodynamics, or quantum stages to stimulate electronic currents of different amplitudes, culminating in visible illuminated electromagnetic waves inside the recipient lightbulb.
        </p>
      </div>

      {/* 8-Stage Sequential Highlighting grid layout details */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold text-zinc-400 dark:text-slate-500 uppercase tracking-widest flex items-center justify-between">
          <span>Active Pipeline Progression</span>
          <span className="text-indigo-500 font-mono text-[10px] lowercase text-right">
            (Highlighted rows sync with simulation player in real time!)
          </span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3" id="educational-5-stages-grid">
          {activeSource.stages.map((stage, idx) => {
            const isPassed = currentStageIndex > idx;
            const isCurrent = currentStageIndex === idx;
            const isPending = currentStageIndex < idx;

            return (
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.2 }}
                className={`
                  p-3.5 rounded-xl border transition-all duration-300 relative overflow-hidden flex flex-col justify-between
                  ${isCurrent 
                    ? "bg-white/80 dark:bg-zinc-900/70 border-white/40 shadow-md"
                    : isPassed
                      ? "bg-white/40 dark:bg-zinc-950/20 border-zinc-200/40 dark:border-white/5 opacity-85"
                      : "bg-white/10 dark:bg-white/5 border-zinc-200/20 dark:border-white/5 opacity-40 hover:opacity-60"
                  }
                `}
                style={{
                  borderColor: isCurrent ? activeSource.glowColor : undefined,
                  boxShadow: isCurrent ? `0 0 15px ${activeSource.glowColor}25` : undefined
                }}
              >
                {/* Active progress strip overlay on currently illuminated stage card */}
                {isCurrent && (
                  <div 
                    className="absolute top-0 left-0 bottom-0 w-[4px] transition-all duration-100 ease-out"
                    style={{ backgroundColor: activeSource.glowColor }}
                  />
                )}

                <div className="space-y-1.5 relative z-10 pl-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span 
                      className={`text-[9px] font-mono px-2 py-0.5 rounded-md font-black uppercase ${
                        isCurrent 
                          ? "bg-zinc-900 text-white dark:bg-white/15 text-slate-200" 
                          : isPassed 
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "bg-zinc-100 dark:bg-zinc-850 text-zinc-500"
                      }`}
                      style={{
                        color: isCurrent ? activeSource.glowColor : undefined
                      }}
                    >
                      Stage {idx + 1}
                    </span>
                    {isCurrent && (
                      <span className="text-[8px] font-mono text-indigo-500 dark:text-amber-400 font-extrabold animate-pulse uppercase tracking-wider">
                        CHARGING {Math.round(stageProgress)}%
                      </span>
                    )}
                    {isPassed && (
                      <span className="text-[8px] font-mono text-emerald-500 font-bold uppercase tracking-wider flex items-center gap-1">
                        <Check className="w-2.5 h-2.5 stroke-[3px]" /> Completed
                      </span>
                    )}
                  </div>

                  <h4 className={`text-xs font-black tracking-tight font-display transition-colors ${
                    isCurrent 
                      ? "text-zinc-900 dark:text-white" 
                      : "text-zinc-850 dark:text-zinc-200"
                  }`}>
                    {stage.title}
                  </h4>
                  <p className="text-[11px] text-zinc-500 dark:text-slate-400 leading-normal font-sans">
                    {stage.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Pro & Con dual pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Pros section */}
        <div className="p-4 rounded-xl border border-emerald-500/10 bg-emerald-500/5 dark:bg-emerald-950/10 space-y-2.5">
          <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest flex items-center space-x-1.5">
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>Ecological Pros</span>
          </h4>
          <ul className="space-y-2">
            {activeSource.pros.map((pro, index) => (
              <li key={index} className="flex items-start text-xs text-zinc-650 dark:text-zinc-300 leading-snug">
                <Check className="w-3.5 h-3.5 text-emerald-500 mr-2 shrink-0 mt-0.5" />
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Cons section */}
        <div className="p-4 rounded-xl border border-rose-500/10 bg-rose-500/5 dark:bg-rose-950/10 space-y-2.5">
          <h4 className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-widest flex items-center space-x-1.5">
            <ThumbsDown className="w-3.5 h-3.5" />
            <span>Ecological Cons</span>
          </h4>
          <ul className="space-y-2">
            {activeSource.cons.map((con, index) => (
              <li key={index} className="flex items-start text-xs text-zinc-650 dark:text-zinc-300 leading-snug">
                <AlertCircle className="w-3.5 h-3.5 text-rose-500 mr-2 shrink-0 mt-0.5" />
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Simple comparison gauge progress relative efficiency against direct transmission limit */}
      <div className="space-y-2 pb-1 bg-zinc-500/5 dark:bg-zinc-950/20 p-4 rounded-xl border border-zinc-200/30 dark:border-zinc-800/30">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs text-zinc-500 dark:text-zinc-400 font-mono gap-1">
          <span className="flex items-center space-x-1">
            <TrendingUp className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
            <span>Relative Conversion Yield:</span>
          </span>
          <span className="font-extrabold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider">
            {activeSource.name}: {activeSource.efficiencyVal}% Thermodynamical Effectiveness
          </span>
        </div>
        
        <div className="relative w-full h-3 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden p-0.5 border border-zinc-300/30 dark:border-zinc-700/50">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${activeSource.efficiencyVal}%` }}
            transition={{ type: "spring", stiffness: 60, damping: 15 }}
            className="h-full rounded-full transition-all"
            style={{
              backgroundColor: activeSource.glowColor,
              boxShadow: `0 0 10px ${activeSource.glowColor}`
            }}
          />
        </div>
        <div className="flex items-center justify-between text-[9px] font-mono text-zinc-400">
          <span>0% Pure Loss</span>
          <span>25% Gas Cycle</span>
          <span>50% Mid mechanical</span>
          <span>75% Chemical Reaction</span>
          <span>100% Ideal Potential</span>
        </div>
      </div>
    </div>
  );
}
