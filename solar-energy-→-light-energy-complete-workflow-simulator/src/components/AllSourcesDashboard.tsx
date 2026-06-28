import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Check, 
  HelpCircle, 
  Sparkles, 
  Zap, 
  Settings, 
  SlidersHorizontal,
  Activity,
  ArrowRight,
  Info
} from "lucide-react";
import { ENERGY_SOURCES, EnergySource } from "../data";
import StageIllustration from "./StageIllustration";

interface AllSourcesDashboardProps {
  onSelectSource: (sourceId: string) => void;
  activeSourceId: string | null;
  isPlayingGlobal: boolean;
  playbackSpeed: number;
}

// Color theme / legend mapper for connection pipes based on energy source type
const getPipeFlowStyle = (sourceId: string, stageIndex: number) => {
  // Return trace styles matching the color legend
  // Mechanical Flow: Grey trace
  // Thermal Flow: Orange/Red trace
  // Electrical Flow: Blue/Cyan trace
  // Light Output: Yellow trace at the end
  if (stageIndex === 6) {
    return { color: "rgba(251, 191, 36, 0.7)", type: "Light Output" }; // Lead to bulb is ALWAYS light prep-current
  }

  switch (sourceId) {
    case "solar":
    case "chemical":
      return { color: "rgba(6, 182, 212, 0.7)", type: "Electrical Flow" }; // Electrical Flow (Blue/Cyan)
    
    case "wind":
    case "mechanical":
      if (stageIndex < 3) {
        return { color: "rgba(148, 163, 184, 0.7)", type: "Mechanical Flow" }; // Mechanical Flow (Grey)
      }
      return { color: "rgba(6, 182, 212, 0.7)", type: "Electrical Flow" };

    case "hydro":
      if (stageIndex < 3) {
        return { color: "rgba(59, 130, 246, 0.7)", type: "Mechanical Flow" }; // Fluid/Mechanical Flow (Blue-Grey)
      }
      return { color: "rgba(6, 182, 212, 0.7)", type: "Electrical Flow" };

    case "thermal":
    case "nuclear":
    case "biomass":
      if (stageIndex === 0) {
        return { color: "rgba(239, 68, 68, 0.7)", type: "Thermal Flow" }; // Thermal Flow (Red/Orange)
      } else if (stageIndex === 1 || stageIndex === 2 || stageIndex === 3) {
        return { color: "rgba(148, 163, 184, 0.7)", type: "Mechanical Flow" }; // Steam rotation
      }
      return { color: "rgba(6, 182, 212, 0.7)", type: "Electrical Flow" };

    case "electrical":
    default:
      return { color: "rgba(6, 182, 212, 0.7)", type: "Electrical Flow" };
  }
};

export default function AllSourcesDashboard({
  onSelectSource,
  activeSourceId,
  isPlayingGlobal,
  playbackSpeed
}: AllSourcesDashboardProps) {
  // Let's keep local simulation timing states so that every board panel animates independently!
  const [localTimes, setLocalTimes] = useState<{ [key: string]: { stageIdx: number, progress: number } }>({});

  useEffect(() => {
    let lastTime = performance.now();
    let frameId: number;

    const tick = (now: number) => {
      const elapsed = now - lastTime;
      lastTime = now;

      setLocalTimes((prev) => {
        const next = { ...prev };
        ENERGY_SOURCES.forEach((src) => {
          const current = prev[src.id] || { stageIdx: 0, progress: 0 };
          const duration = 1600 / playbackSpeed;
          const delta = (elapsed / duration) * 100;

          let nextProgress = current.progress + delta;
          let nextStageIdx = current.stageIdx;

          if (nextProgress >= 100) {
            nextStageIdx = (current.stageIdx + 1) % 8;
            nextProgress = 0;
          }

          next[src.id] = { stageIdx: nextStageIdx, progress: nextProgress };
        });
        return next;
      });

      frameId = requestAnimationFrame(tick);
    };

    if (isPlayingGlobal) {
      frameId = requestAnimationFrame(tick);
    }

    return () => cancelAnimationFrame(frameId);
  }, [isPlayingGlobal, playbackSpeed]);

  // Formulas subtitle text from original image
  const getFormulaText = (id: string) => {
    switch (id) {
      case "solar": return "Sunlight to Light";
      case "wind": return "Wind to Light";
      case "hydro": return "Water to Light";
      case "thermal": return "Heat to Light";
      case "nuclear": return "Nuclear Fission to Light";
      case "biomass": return "Biomass to Light";
      case "chemical": return "Battery to Light";
      case "mechanical": return "Motion to Light";
      case "electrical": return "Grid Electricity to Light";
      default: return "";
    }
  };

  return (
    <div className="space-y-8" id="all-sources-picture-dashboard">
      
      {/* 9-Panel Responsive Science Grid Overlay */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {ENERGY_SOURCES.map((source, index) => {
          const lTime = localTimes[source.id] || { stageIdx: 0, progress: 0 };
          const isSelected = activeSourceId === source.id;
          const formula = getFormulaText(source.id);

          return (
            <motion.div
              key={source.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
              whileHover={{ y: -4, boxShadow: `0 8px 24px ${source.glowColor}15` }}
              onClick={() => onSelectSource(source.id)}
              className={`
                relative h-auto p-5 rounded-2xl border flex flex-col justify-between cursor-pointer overflow-hidden backdrop-blur-xl transition-all duration-300
                ${isSelected 
                  ? "bg-zinc-900/90 dark:bg-zinc-900/95 text-white border-yellow-400/40 shadow-xl scale-[1.01]" 
                  : "bg-white/70 dark:bg-zinc-900/30 text-zinc-900 dark:text-zinc-100 hover:bg-white/90 dark:hover:bg-zinc-900/50 border-zinc-200/40 dark:border-white/10"
                }
              `}
              id={`dashboard-card-${source.id}`}
            >
              
              {/* Header Title Formula */}
              <div className="flex items-start justify-between z-10 pb-3 border-b border-zinc-200/20">
                <div className="space-y-0.5">
                  <h4 className="text-sm font-black font-display tracking-tight uppercase flex items-center space-x-1.5">
                    <span 
                      className="inline-block w-2.5 h-2.5 rounded-full" 
                      style={{ backgroundColor: source.glowColor }} 
                    />
                    <span>{index + 1}. {source.name}</span>
                  </h4>
                  <p className="text-[11px] font-bold font-mono tracking-wide opacity-82" style={{ color: source.glowColor }}>
                    {formula}
                  </p>
                </div>
                <div className="text-[10px] font-black font-mono tracking-wider px-2 py-0.5 rounded bg-zinc-400/10 dark:bg-white/10 opacity-75">
                  ACTIVE
                </div>
              </div>

              {/* Graphical Line-Run Pipeline (5 Stages in Picture Format) */}
              <div className="relative py-7 my-3 flex items-center justify-between gap-1 z-10 select-none">
                {source.stages.map((stage, sIdx) => {
                  const isActiveStage = lTime.stageIdx === sIdx;
                  const isPassedStage = lTime.stageIdx > sIdx;
                  const isPendingStage = lTime.stageIdx < sIdx;

                  // Render pipes between stages (excluding the last step)
                  const showPipe = sIdx < 7;
                  const pipeStyle = showPipe ? getPipeFlowStyle(source.id, sIdx) : null;

                  return (
                    <React.Fragment key={stage.id}>
                      {/* Node block containing visual icon */}
                      <div className="relative flex flex-col items-center flex-1">
                        <div 
                          className={`
                            w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center border transition-all duration-300 relative z-20 
                            ${isActiveStage 
                              ? "bg-white dark:bg-zinc-900 shadow-md scale-110" 
                              : isPassedStage 
                                ? "bg-white/50 dark:bg-zinc-800/40" 
                                : "bg-zinc-100/40 dark:bg-white/5 opacity-40 hover:opacity-100"
                            }
                          `}
                          style={{
                            borderColor: isActiveStage 
                              ? source.glowColor 
                              : isPassedStage 
                                ? source.glowColor.replace("0.8", "0.35") 
                                : "rgba(148, 163, 184, 0.2)"
                          }}
                        >
                          <StageIllustration 
                            sourceId={source.id} 
                            stageId={stage.id} 
                            active={isActiveStage || isPassedStage} 
                            animate={isPlayingGlobal}
                            glowColor={source.glowColor} 
                            className="w-7 h-7 sm:w-8 sm:h-8"
                          />

                          {/* Float visual active indicator ring */}
                          {isActiveStage && (
                            <span 
                              className="absolute inset-0 rounded-xl border border-dashed animate-spin" 
                              style={{ 
                                borderColor: source.glowColor,
                                animationDuration: "10s"
                              }} 
                            />
                          )}
                        </div>

                        {/* Title text and Sub-label under graphic icon inside picture form */}
                        <div className="text-center mt-2 w-full max-w-[70px] overflow-visible">
                          <h5 className="text-[10px] font-black leading-tight text-zinc-950 dark:text-zinc-100 tracking-tight truncate">
                            {stage.title}
                          </h5>
                          <span className="text-[9px] font-mono text-zinc-400 dark:text-zinc-500 block truncate">
                            {stage.sub}
                          </span>
                        </div>
                      </div>

                      {/* Animated connecting flow pipelines */}
                      {showPipe && pipeStyle && (
                        <div className="h-[3px] bg-zinc-200 dark:bg-zinc-800/85 relative flex-1 z-10 translate-y-[-12px]">
                          {/* Colored tracing fill depending on connection flow speed */}
                          <div 
                            className="h-full absolute left-0 right-0 top-0 transition-colors duration-300 rounded"
                            style={{ 
                              backgroundColor: isPassedStage || isActiveStage 
                                ? pipeStyle.color 
                                : "rgba(148, 163, 184, 0.15)",
                              boxShadow: isPassedStage || isActiveStage 
                                ? `0 0 6px ${pipeStyle.color}` 
                                : "none"
                            }}
                          />

                          {/* micro energy particles moving horizontally */}
                          {(isActiveStage || isPassedStage) && isPlayingGlobal && (
                            <motion.span 
                              animate={{ left: ["0%", "100%"] }}
                              transition={{ 
                                repeat: Infinity, 
                                duration: 1.2 / playbackSpeed,
                                ease: "linear",
                                delay: (sIdx * 0.15)
                              }}
                              className="absolute w-2 h-2 rounded-full -top-1 shadow-[0_0_8px_currentColor]"
                              style={{ 
                                backgroundColor: pipeStyle.color,
                                color: pipeStyle.color
                              }}
                            />
                          )}
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Bottom short descriptive subtitle */}
              <div className="z-10 text-[11px] text-zinc-500 dark:text-slate-400 font-sans mt-1 bg-zinc-100/50 dark:bg-zinc-950/20 p-2.5 rounded-lg border border-zinc-200/10 leading-normal min-h-[46px] line-clamp-3">
                {source.description}
              </div>

              {/* 100% Powered Status Strip Footer Badge */}
              <div className="flex items-center justify-between z-10 pt-3 border-t border-zinc-200/10 mt-3 text-[11px] font-mono">
                <span className="font-extrabold flex items-center space-x-1" style={{ color: source.glowColor }}>
                  <Activity className="w-3.5 h-3.5" />
                  <span>Eff: {source.efficiency}</span>
                </span>
                
                <span className="flex items-center space-x-1.5 font-bold text-emerald-500 dark:text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="uppercase tracking-wider">100% Powered</span>
                </span>
              </div>

            </motion.div>
          );
        })}
      </div>

      {/* ENERGY TRANSFORMATION MASTER SUMMARY CHIP ROW */}
      <div 
        className="p-5 sm:p-6 rounded-2xl bg-white/25 dark:bg-zinc-900/30 border border-zinc-200/50 dark:border-white/10 backdrop-blur-xl space-y-4 shadow-md mt-6"
        id="transformation-master-summary-panel"
      >
        <div className="flex items-center space-x-2 pb-2.5 border-b border-zinc-200/20">
          <Zap className="w-5 h-5 text-amber-500" />
          <h3 className="font-black text-sm uppercase tracking-widest text-zinc-900 dark:text-zinc-50 font-mono">
            ENERGY TRANSFORMATION SUMMARY
          </h3>
        </div>

        {/* Modular flowchart layout */}
        <div className="flex flex-wrap items-center justify-center gap-3 md:gap-5 text-xs font-mono py-2 text-center" id="summary-flowchart-road">
          
          <div className="flex items-center space-x-2 bg-zinc-100 dark:bg-white/5 py-2 px-3 rounded-xl border border-zinc-200/20">
            <Zap className="w-4 h-4 text-orange-500" />
            <span className="font-black uppercase text-zinc-800 dark:text-zinc-200">Source Energy</span>
          </div>

          <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0" />

          <div className="flex items-center space-x-2 bg-zinc-100 dark:bg-white/5 py-2 px-3 rounded-xl border border-zinc-200/20">
            <SlidersHorizontal className="w-4 h-4 text-yellow-500" />
            <span className="font-black uppercase text-zinc-800 dark:text-zinc-200">Intermediate Stage(s)</span>
          </div>

          <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0" />

          <div className="flex items-center space-x-2 bg-zinc-100 dark:bg-white/5 py-2 px-3 rounded-xl border border-zinc-200/20">
            <Activity className="w-4 h-4 text-indigo-500" />
            <span className="font-black uppercase text-zinc-800 dark:text-zinc-200">Electricity Generation</span>
          </div>

          <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0" />

          <div className="flex items-center space-x-2 bg-zinc-100 dark:bg-white/5 py-2 px-3 rounded-xl border border-zinc-200/20">
            <Settings className="w-4 h-4 text-cyan-500" strokeWidth={2.5} />
            <span className="font-black uppercase text-zinc-800 dark:text-zinc-200">AC Electricity</span>
          </div>

          <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0" />

          <div className="flex items-center space-x-2 bg-zinc-100 dark:bg-white/5 py-2 px-3 rounded-xl border border-zinc-200/20 animate-pulse">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span className="font-black uppercase text-zinc-800 dark:text-zinc-200">Light Energy (Lumens)</span>
          </div>

        </div>
      </div>

      {/* KEY INSIGHTS & COLOR FLOW LEGEND TWIN PILLARS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
        
        {/* Key Insights Panel */}
        <div 
          className="p-5 rounded-2xl bg-white/20 dark:bg-zinc-900/25 border border-zinc-200/50 dark:border-white/10 backdrop-blur-xl space-y-4 shadow-sm"
          id="insights-checklist-container"
        >
          <h4 className="text-xs font-black uppercase tracking-widest text-[#a855f7] flex items-center space-x-2">
            <span className="inline-block w-2.5 h-2.5 bg-purple-500 rounded-full" />
            <span>KEY INSIGHTS</span>
          </h4>
          <ul className="space-y-3 font-sans text-xs sm:text-sm font-medium text-zinc-700 dark:text-slate-300">
            <li className="flex items-start">
              <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-500 dark:text-emerald-400 border border-emerald-500/25 shrink-0 flex items-center justify-center mr-3 mt-0.5">
                <Check className="w-3 h-3 stroke-[3px]" />
              </span>
              <span>All energy sources are converted to <b>electricity</b> before producing light.</span>
            </li>
            <li className="flex items-start">
              <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-500 dark:text-emerald-400 border border-emerald-500/25 shrink-0 flex items-center justify-center mr-3 mt-0.5">
                <Check className="w-3 h-3 stroke-[3px]" />
              </span>
              <span>Energy cannot be created or destroyed, <b>only transformed</b> (1st Law of Thermodynamics).</span>
            </li>
            <li className="flex items-start">
              <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-500 dark:text-emerald-400 border border-emerald-500/25 shrink-0 flex items-center justify-center mr-3 mt-0.5">
                <Check className="w-3 h-3 stroke-[3px]" />
              </span>
              <span>Different physical and quantum sources, same final result – <b>Light!</b></span>
            </li>
          </ul>
        </div>

        {/* Master Color Legend Panel */}
        <div 
          className="p-5 rounded-2xl bg-white/20 dark:bg-zinc-900/25 border border-zinc-200/50 dark:border-white/10 backdrop-blur-xl space-y-4 shadow-sm"
          id="legends-color-conduits-container"
        >
          <h4 className="text-xs font-black uppercase tracking-widest text-orange-500 flex items-center space-x-2">
            <span className="inline-block w-2.5 h-2.5 bg-orange-500 rounded-full" />
            <span>COLOR FLOW LEGEND</span>
          </h4>
          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="flex items-center space-x-2 bg-zinc-200/30 dark:bg-white/5 p-2 rounded-lg border border-zinc-200/10">
              <span className="w-4 h-[4px] rounded bg-slate-400 inline-block shrink-0 shadow-[0_0_4px_#94a3b8]" />
              <span className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">Mechanical Flow</span>
            </div>
            <div className="flex items-center space-x-2 bg-zinc-200/30 dark:bg-white/5 p-2 rounded-lg border border-zinc-200/10">
              <span className="w-4 h-[4px] rounded bg-red-500 inline-block shrink-0 shadow-[0_0_4px_#ef4444]" />
              <span className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">Thermal Flow</span>
            </div>
            <div className="flex items-center space-x-2 bg-zinc-200/30 dark:bg-white/5 p-2 rounded-lg border border-zinc-200/10">
              <span className="w-4 h-[4px] rounded bg-cyan-400 inline-block shrink-0 shadow-[0_0_4px_#06b6d4]" />
              <span className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">Electrical Flow</span>
            </div>
            <div className="flex items-center space-x-2 bg-zinc-200/30 dark:bg-white/5 p-2 rounded-lg border border-zinc-200/10">
              <span className="w-4 h-[4px] rounded bg-amber-400 inline-block shrink-0 shadow-[0_0_4px_#fbbf24]" />
              <span className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">Light Output</span>
            </div>
          </div>
          <div className="text-[10px] text-zinc-400 dark:text-zinc-500 font-sans leading-normal">
            *Conduits and moving glowing particles are color-coded in real-time according to their current thermodynamics state!
          </div>
        </div>

      </div>

    </div>
  );
}
