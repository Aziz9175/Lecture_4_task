import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sun, 
  Wind, 
  Droplet, 
  Flame, 
  Atom, 
  Leaf, 
  Battery, 
  Cog, 
  Plug, 
  Zap, 
  Check, 
  CheckCircle, 
  Award, 
  BookOpen, 
  Shield,
  Clock, 
  Lock, 
  Unlock, 
  ListRestart, 
  ArrowRight, 
  Play, 
  Menu, 
  Book, 
  FileText, 
  Trophy, 
  TrendingUp, 
  BarChart, 
  Compass, 
  HelpCircle, 
  Activity, 
  Database, 
  Cpu, 
  Layers, 
  ChevronRight,
  Info,
  Volume2,
  VolumeX
} from "lucide-react";
import { ENERGY_SOURCES, EnergySource } from "../data";

// Type definitions
interface CentralEnergyHubProps {
  onSelectSource: (sourceId: string) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  completedSources: string[];
  onResetProgress: () => void;
  quizScore: number;
}

// Icon mappings for safe lookup
const IconMap: { [key: string]: React.ComponentType<any> } = {
  Sun,
  Wind,
  Droplet,
  Flame,
  Atom,
  Leaf,
  Battery,
  Cog,
  Plug
};

// Fun educational facts for "Did You Know?"
const DID_YOU_KNOW_FACTS = [
  {
    text: "Hydroelectric power is the most widely used renewable energy source in the world, providing about 16% of the world's electricity.",
    tag: "Hydroelectric"
  },
  {
    text: "A single wind turbine can generate enough electricity to power up to 1,500 average households for an entire year.",
    tag: "Wind Turbines"
  },
  {
    text: "Silicon solar cells convert photons directly into clean electricity, losing no power to mechanical turbine frictional drag.",
    tag: "Solar PV"
  },
  {
    text: "Nuclear fission produces massive heat from microscopic fuel mass: one uranium pellet equals raw energy of 1 ton of coal.",
    tag: "Nuclear Fission"
  },
  {
    text: "Heavy step-up electrical transformers raise voltages as high as 500,000 Volts to minimize kinetic resistance losses.",
    tag: "Grid Transmission"
  },
  {
    text: "Biomass is highly circular; it combusts solid organic plant tissue while recapturing carbon reserves in local regrowth crops.",
    tag: "Biomass Circularity"
  }
];

export default function CentralEnergyHub({
  onSelectSource,
  isMuted,
  onToggleMute,
  completedSources,
  onResetProgress,
  quizScore
}: CentralEnergyHubProps) {
  // Navigation & Interactive states
  const [hoveredSourceId, setHoveredSourceId] = useState<string | null>(null);
  const [selectedQuickAction, setSelectedQuickAction] = useState<string | null>(null);
  const [currentFactIndex, setCurrentFactIndex] = useState(0);
  const [timeSpentSeconds, setTimeSpentSeconds] = useState(5280); // 01:28:00 default
  const [quizzesCompleted, setQuizzesCompleted] = useState(4);
  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  // Clock dynamic ticker effect
  useEffect(() => {
    const clockTimer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(clockTimer);
  }, []);

  // Rotate facts periodically
  useEffect(() => {
    const factInterval = setInterval(() => {
      setCurrentFactIndex((prev) => (prev + 1) % DID_YOU_KNOW_FACTS.length);
    }, 7000);
    return () => clearInterval(factInterval);
  }, []);

  // Update study clock
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeSpentSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format total scientific time: HH:MM:SS
  const formatTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Determine actual mastery grade
  const getProgressPercentage = () => {
    return Math.round((completedSources.length / 9) * 100);
  };

  const getMasteryLevel = () => {
    const count = completedSources.length;
    if (count === 0) return "Novice Cadet";
    if (count <= 2) return "Acolyte Technician";
    if (count <= 5) return "Systems Eng.";
    if (count <= 8) return "Plasma Physics Officer";
    return "Grand Lab Master";
  };

  // Trigger audio feedback chime
  const playInteractionChime = (frequency: number) => {
    if (isMuted) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.25);
    } catch (e) {}
  };

  // Determine active displayed source for the "PATHWAY" widget
  const activeFocusSource = hoveredSourceId 
    ? ENERGY_SOURCES.find((s) => s.id === hoveredSourceId) 
    : ENERGY_SOURCES.find((s) => s.id === "solar"); // default solar

  return (
    <div className="bg-slate-950 text-white min-h-screen relative p-4 lg:p-6 select-none font-sans overflow-x-hidden" id="stem-classroom-dashboard">
      
      {/* BACKGROUND SCI-FI VECTOR LINES */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/15 via-slate-950 to-slate-950 pointer-events-none z-0" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#020617_1px,transparent_1px),linear-gradient(to_bottom,#020617_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-25 pointer-events-none z-0" />

      {/* DYNAMIC HEADER BAR */}
      <header className="relative z-10 flex flex-col md:flex-row items-center justify-between border-b border-blue-900/40 pb-5 mb-6 gap-4">
        
        {/* Left side brand */}
        <div className="flex items-center space-x-3 bg-blue-950/20 px-4 py-2 rounded-2xl border border-blue-900/30">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 border border-blue-400/30">
            {/* Beaker Lab Flask */}
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.11a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-white font-black text-xs tracking-wider uppercase font-mono">Interactive Physics Lab</span>
              <span className="bg-blue-500/15 text-blue-400 border border-blue-400/20 rounded px-1 text-[9px] font-mono">v2.0</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Explore • Learn • Simulate • Understand</p>
          </div>
        </div>

        {/* Center platform marquee */}
        <div className="text-center md:absolute md:left-1/2 md:-translate-x-1/2">
          <div className="relative inline-block">
            <h1 className="text-2xl md:text-3.5xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-blue-400 font-sans leading-none">
              ENERGY TRANSFORMATION LABORATORY
            </h1>
            <div className="absolute -inset-1 bg-blue-500/10 blur opacity-30 -z-10 rounded-lg animate-pulse" />
          </div>
          <div className="flex items-center justify-center space-x-2 mt-1.5">
            <span className="h-[1px] w-8 bg-gradient-to-r from-transparent to-blue-500" />
            <span className="text-[10px] uppercase font-mono tracking-widest text-blue-400 text-center">EXPLORE • LEARN • SIMULATE • UNDERSTAND</span>
            <span className="h-[1px] w-8 bg-gradient-to-l from-transparent to-blue-500" />
          </div>
        </div>

        {/* Right side clocks & utilities */}
        <div className="flex items-center space-x-4">
          <div className="text-right hidden sm:block">
            <span className="text-[10px] font-mono text-slate-400 block tracking-widest uppercase">
              {currentDateTime.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "short", year: "numeric" })}
            </span>
            <span className="text-sm font-mono font-black text-blue-400 tracking-wider">
              {currentDateTime.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true })}
            </span>
          </div>
          <button 
            onClick={() => {
              onToggleMute();
              playInteractionChime(580);
            }}
            title={isMuted ? "Unmute physics hums & chimes" : "Mute physics hums & chimes"}
            className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 flex items-center justify-center text-blue-400 hover:text-white transition-all cursor-pointer shadow-lg shadow-black/40"
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5 text-red-500" />
            ) : (
              <Volume2 className="w-5 h-5 text-emerald-400 animate-pulse" />
            )}
          </button>
        </div>

      </header>

      {/* CORE COLUMN CONTENT (Grid elements matching layout) */}
      <main className="grid grid-cols-1 xl:grid-cols-12 gap-5 relative z-10 items-stretch">
        
        {/* COLUMN 1: LEFT SIDE "ENERGY SIMULATORS" (4/12 Span) */}
        <div className="xl:col-span-3 flex flex-col space-y-4">
          
          <div className="bg-slate-900/60 rounded-3xl p-4.5 border border-slate-850/70 flex flex-col justify-between flex-1 relative shadow-2xl backdrop-blur-md">
            
            {/* Glowing border top */}
            <div className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-blue-500/25 to-transparent" />

            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-850 mb-4">
                <span className="font-extrabold text-[11.5px] uppercase tracking-widest font-mono text-slate-300 flex items-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 mr-2.5 shadow-[0_0_8px_rgba(59,130,246,0.5)] animate-ping" />
                  <span>ENERGY SIMULATORS</span>
                </span>
                <span className="text-[10px] font-mono text-blue-400 font-extrabold bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/15">9 STATIONS</span>
              </div>

              {/* LIST OF 9 INTERACTIVE SYSTEM CARDS */}
              <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1 select-none">
                {ENERGY_SOURCES.map((source, index) => {
                  const CardIcon = IconMap[source.iconName] || Plug;
                  const isCompleted = completedSources.includes(source.id);
                  const isHovered = hoveredSourceId === source.id;

                  // Unique styling color classes for each card based on dynamic indexes
                  const getAccentBorderClass = () => {
                    if (isHovered) {
                      switch (source.id) {
                        case "solar": return "border-amber-400 bg-amber-950/20 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.15)]";
                        case "wind": return "border-cyan-400 bg-cyan-950/20 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.15)]";
                        case "hydro": return "border-blue-400 bg-blue-950/20 text-blue-300 shadow-[0_0_12px_rgba(59,130,246,0.15)]";
                        case "thermal": return "border-red-400 bg-red-950/20 text-red-300 shadow-[0_0_12px_rgba(239,68,68,0.15)]";
                        case "nuclear": return "border-emerald-400 bg-emerald-950/20 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.15)]";
                        case "biomass": return "border-green-400 bg-green-950/20 text-green-300 shadow-[0_0_12px_rgba(34,197,94,0.15)]";
                        case "chemical": return "border-purple-400 bg-purple-950/20 text-purple-300 shadow-[0_0_12px_rgba(168,85,247,0.15)]";
                        case "mechanical": return "border-yellow-400 bg-yellow-950/20 text-yellow-300 shadow-[0_0_12px_rgba(234,179,8,0.15)]";
                        case "electrical": return "border-pink-400 bg-pink-950/20 text-pink-300 shadow-[0_0_12px_rgba(236,72,153,0.15)]";
                        default: return "border-slate-400 bg-slate-900";
                      }
                    }
                    return "border-slate-800 bg-slate-950/50 text-slate-340";
                  };

                  const getThemeColors = () => {
                    switch (source.id) {
                      case "solar": return { text: "text-amber-400", badgeBg: "bg-amber-400/20", glow: "rgba(245, 158, 11, 0.4)" };
                      case "wind": return { text: "text-cyan-400", badgeBg: "bg-cyan-400/20", glow: "rgba(6, 182, 212, 0.4)" };
                      case "hydro": return { text: "text-blue-400", badgeBg: "bg-blue-400/20", glow: "rgba(59, 130, 246, 0.4)" };
                      case "thermal": return { text: "text-red-400", badgeBg: "bg-red-400/20", glow: "rgba(239, 68, 68, 0.4)" };
                      case "nuclear": return { text: "text-emerald-400", badgeBg: "bg-emerald-400/20", glow: "rgba(16, 185, 129, 0.4)" };
                      case "biomass": return { text: "text-green-400", badgeBg: "bg-green-400/20", glow: "rgba(34, 197, 94, 0.4)" };
                      case "chemical": return { text: "text-purple-400", badgeBg: "bg-purple-400/20", glow: "rgba(168, 85, 247, 0.4)" };
                      case "mechanical": return { text: "text-yellow-400", badgeBg: "bg-yellow-400/20", glow: "rgba(234, 179, 8, 0.4)" };
                      case "electrical": return { text: "text-pink-400", badgeBg: "bg-pink-400/20", glow: "rgba(236, 72, 153, 0.4)" };
                      default: return { text: "text-white", badgeBg: "bg-slate-800", glow: "rgba(255,255,255,0.2)" };
                    }
                  };

                  const colors = getThemeColors();

                  const getCardDescText = (id: string) => {
                    switch (id) {
                      case "solar": return "Sunlight to Electricity to Light";
                      case "wind": return "Wind to Electricity to Light";
                      case "hydro": return "Water Flow to Electricity to Light";
                      case "thermal": return "Heat to Steam to Electricity to Light";
                      case "nuclear": return "Nuclear to Electricity to Light";
                      case "biomass": return "Biomass to Electricity to Light";
                      case "chemical": return "Chemical to Electricity to Light";
                      case "mechanical": return "Motion to Electricity to Light";
                      case "electrical": return "Electricity to Light";
                      default: return "Transforming raw potential to light";
                    }
                  };

                  return (
                    <div 
                      key={source.id}
                      onClick={() => {
                        playInteractionChime(500 + index * 30);
                        onSelectSource(source.id);
                      }}
                      onMouseEnter={() => setHoveredSourceId(source.id)}
                      onMouseLeave={() => setHoveredSourceId(null)}
                      className={`relative p-2.5 rounded-2xl border transition-all duration-300 flex items-center justify-between cursor-pointer group ${getAccentBorderClass()}`}
                    >
                      {/* Left Badge and Details */}
                      <div className="flex items-center space-x-3">
                        {/* Interactive dynamic icon wrapper */}
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${isHovered ? 'scale-105' : ''} ${colors.badgeBg} ${colors.text}`}>
                          <CardIcon className="w-5 h-5" />
                        </div>

                        {/* Station Number inside pill */}
                        <div className={`w-5.5 h-5.5 rounded-full font-mono text-[10px] font-black flex items-center justify-center border ${
                          isHovered 
                            ? "bg-white text-slate-900 border-white" 
                            : "bg-slate-900/60 text-slate-300 border-slate-800"
                        }`}>
                          {index + 1}
                        </div>

                        {/* Details */}
                        <div>
                          <h4 className="font-extrabold text-[11.5px] uppercase tracking-wide text-white group-hover:text-amber-200 transition-colors">
                            {source.name}
                          </h4>
                          <span className="text-[9px] text-slate-400 block font-mono">
                            {getCardDescText(source.id)}
                          </span>
                        </div>
                      </div>

                      {/* Right feedback and arrows */}
                      <div className="flex items-center space-x-2">
                        {isCompleted && (
                          <div className="w-4 h-4 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shadow-inner">
                            <Check className="w-2.5 h-2.5 text-emerald-400" />
                          </div>
                        )}
                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all ${
                          isHovered 
                            ? "bg-white/10 border-white/20 text-white translate-x-0.5" 
                            : "bg-slate-900/40 border-slate-800 text-slate-500"
                        }`}>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>

            </div>

          </div>

        </div>

        {/* COLUMN 2: CENTER "GLOBAL ENERGY HUB" (5/12 Span) */}
        <div className="xl:col-span-5 flex flex-col justify-between">
          
          <div className="border border-slate-850/80 bg-slate-900/50 rounded-3xl p-5 relative overflow-hidden flex flex-col justify-between items-center flex-1 shadow-2xl backdrop-blur-md min-h-[500px]">
            
            {/* Top diagnostic metadata */}
            <div className="w-full text-center z-10 pb-2 border-b border-slate-850">
              <h3 className="font-extrabold text-[12.5px] uppercase tracking-widest font-mono text-emerald-400">
                GLOBAL ENERGY HUB
              </h3>
              <p className="text-[10.5px] text-slate-400 font-mono mt-0.5">All Energy Forms • One Transformation</p>
            </div>

            {/* THE PLANETARY RECTOR SCHEMATIC AND DYNAMIC ORBITS */}
            <div className="relative w-full aspect-square max-w-[340px] md:max-w-[380px] flex items-center justify-center my-6">
              
              {/* Spinning decorative geometric orbits matching standard vector designs */}
              <div className="absolute inset-x-0 inset-y-0 border border-slate-800/20 rounded-full animate-spin-slow pointer-events-none" />
              <div className="absolute inset-x-8 inset-y-8 border border-dashed border-blue-900/10 rounded-full animate-spin pointer-events-none" style={{ animationDuration: "30s" }} />
              <div className="absolute inset-x-16 inset-y-16 border border-slate-800/30 rounded-full animate-spin-slow pointer-events-none" style={{ animationDirection: "reverse" }} />

              {/* CENTER HUB GLOWING LIGHTBULB */}
              <div className="relative w-28 h-28 rounded-full bg-slate-950/80 border-2 border-slate-800/90 shadow-[0_0_50px_rgba(245,158,11,0.15)] flex flex-col items-center justify-center p-3 text-center z-10 transition-all duration-300">
                
                {/* Radial golden backing lights */}
                <div className="absolute inset-2 rounded-full bg-gradient-to-br from-amber-500/10 to-orange-500/5 animate-pulse" />
                
                {/* Visual Bulb Filament glow */}
                <div className="w-14 h-14 rounded-full bg-amber-500/20 absolute -top-1 filter blur-md animate-ping opacity-60" />

                <div className="relative z-10 flex flex-col items-center justify-center">
                  <Zap className="w-8 h-8 text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.8)] animate-bounce mb-1" />
                  <span className="text-[10px] font-black font-mono tracking-widest text-[#38bdf8] uppercase">LIGHT ENERGY</span>
                  <span className="text-[8.5px] font-mono text-slate-500 font-bold mt-0.5 uppercase tracking-tight">LED Lumens Output</span>
                </div>

                {/* Concentric neon orbital flow connections */}
                <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(56, 189, 248, 0.04)" strokeWidth="1" />
                  <circle cx="50" cy="50" r="47" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="12 188" className="animate-spin-slow" />
                </svg>
              </div>

              {/* 9 CIRCULAR ORBITING PLANETARY NODES (Arranged in a Perfect Circle) */}
              {ENERGY_SOURCES.map((source, index) => {
                const totalNodes = 9;
                const radius = 120; // distance from center bulb
                // Calculate angles for perfect spatial layout
                const angleRad = (index / totalNodes) * 2 * Math.PI - Math.PI / 2;
                const x = Math.round(Math.cos(angleRad) * radius);
                const y = Math.round(Math.sin(angleRad) * radius);

                const NodeIcon = IconMap[source.iconName] || Plug;
                const isCompleted = completedSources.includes(source.id);
                const isSelected = hoveredSourceId === source.id;

                // Color mappings
                const getColors = () => {
                  switch (source.id) {
                    case "solar": return "border-amber-500 bg-slate-950 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.5)]";
                    case "wind": return "border-cyan-500 bg-slate-950 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.5)]";
                    case "hydro": return "border-blue-500 bg-slate-950 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.5)]";
                    case "thermal": return "border-red-500 bg-slate-950 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.5)]";
                    case "nuclear": return "border-emerald-500 bg-slate-950 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.5)]";
                    case "biomass": return "border-green-500 bg-slate-950 text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.5)]";
                    case "chemical": return "border-purple-500 bg-slate-950 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.5)]";
                    case "mechanical": return "border-yellow-500 bg-slate-950 text-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.5)]";
                    case "electrical": return "border-pink-500 bg-slate-950 text-pink-400 shadow-[0_0_15px_rgba(236,72,153,0.5)]";
                    default: return "border-slate-700 bg-slate-950 text-white";
                  }
                };

                const getNodeRingStyles = () => {
                  switch (source.id) {
                    case "solar": return "#f59e0b";
                    case "wind": return "#06b6d4";
                    case "hydro": return "#3b82f6";
                    case "thermal": return "#ef4444";
                    case "nuclear": return "#10b981";
                    case "biomass": return "#22c55e";
                    case "chemical": return "#a855f7";
                    case "mechanical": return "#eab308";
                    case "electrical": return "#ec4899";
                    default: return "#ffffff";
                  }
                };

                const activeBorderColor = getNodeRingStyles();

                return (
                  <div
                    key={source.id}
                    onMouseEnter={() => setHoveredSourceId(source.id)}
                    onMouseLeave={() => setHoveredSourceId(null)}
                    onClick={() => {
                      playInteractionChime(640);
                      onSelectSource(source.id);
                    }}
                    style={{
                      transform: `translate(${x}px, ${y}px)`,
                      borderColor: isSelected ? activeBorderColor : "rgba(30, 41, 59, 15)",
                    }}
                    className={`absolute w-12 h-12 md:w-14 md:h-14 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all duration-300 z-10 bg-slate-950/90 leading-none ${
                      isSelected 
                        ? getColors() + " scale-110 border-4" 
                        : "border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {/* Node Number Badge offset */}
                    <div className="absolute -top-1.5 -right-1 flex w-4 h-4 bg-slate-900 border border-slate-750 rounded-full font-mono text-[8px] font-black items-center justify-center text-slate-300 leading-none">
                      {index + 1}
                    </div>

                    {/* Node Interior Icon */}
                    <NodeIcon className="w-5 h-5 md:w-6 md:h-6" />

                    {/* Animated linking tracer line to centerpiece */}
                    {isSelected && (
                      <div className="absolute -z-10 bg-gradient-to-r from-transparent via-blue-500/40 to-transparent pointer-events-none animate-pulse w-[150px] rotate-[180deg]" />
                    )}
                  </div>
                );
              })}

            </div>

            {/* BOTTOM SELECTION CALL-TO-ACTION PILL */}
            <div className="relative z-10 w-full mt-2">
              <div className="mx-auto max-w-sm border border-blue-500/25 bg-blue-950/20 py-2.5 px-4 rounded-xl text-center shadow-lg shadow-blue-550/5">
                <span className="text-[10px] font-black tracking-widest font-mono text-blue-400 block uppercase animate-pulse">
                  SELECT ANY ENERGY SOURCE
                </span>
                <span className="text-[9px] font-mono text-slate-400 mt-0.5 block">TO LAUNCH INTERACTIVE SIMULATION</span>
              </div>
            </div>

          </div>

        </div>

        {/* COLUMN 3: RIGHT SIDE COMPACT WIDGETS (3/12 Span) */}
        <div className="xl:col-span-4 flex flex-col space-y-4">
          
          {/* WIDGET 1: ENERGY TRANSFORMATION PATH */}
          <div className="bg-slate-900/60 rounded-3xl p-4.5 border border-slate-850/70 shadow-2xl backdrop-blur-md relative">
            <div className="absolute top-0 inset-y-0 right-8 w-[1px] bg-gradient-to-b from-transparent via-blue-500/10 to-transparent" />
            
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#38bdf8] block pb-2.5 border-b border-zinc-850/60">
              ENERGY TRANSFORMATION PATH
            </span>

            {/* HORIZONTAL CONDUIT FLOW ANIMATION */}
            <div className="flex items-center justify-between mt-3 bg-black/40 p-2.5 rounded-2xl border border-slate-850">
              
              {/* Step 1: Energy Source */}
              <div className="text-center flex-1">
                <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-emerald-400 mx-auto">
                  <Leaf className="w-4 h-4" />
                </div>
                <span className="text-[8px] font-mono text-slate-400 mt-1.5 block leading-tight">Energy Source</span>
              </div>

              {/* Arrow */}
              <div className="text-slate-600 font-black animate-pulse pb-2 text-xs">➔</div>

              {/* Step 2: Conversion Process */}
              <div className="text-center flex-1 py-1">
                <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-blue-400 mx-auto">
                  <Cog className="w-4 h-4 animate-spin-slow" />
                </div>
                <span className="text-[8px] font-mono text-slate-400 mt-1.5 block leading-tight">Conversion Process</span>
              </div>

              {/* Arrow */}
              <div className="text-slate-600 font-black animate-pulse pb-2 text-xs">➔</div>

              {/* Step 3: Electricity */}
              <div className="text-center flex-1">
                <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-amber-400 mx-auto">
                  <Zap className="w-4 h-4 animate-bounce" />
                </div>
                <span className="text-[8px] font-mono text-slate-400 mt-1.5 block leading-tight">Electricity</span>
              </div>

              {/* Arrow */}
              <div className="text-slate-600 font-black animate-pulse pb-2 text-xs">➔</div>

              {/* Step 4: Light Energy */}
              <div className="text-center flex-1">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-300 mx-auto">
                  <Sun className="w-4 h-4 animate-spin-slow" />
                </div>
                <span className="text-[8px] font-mono text-amber-300 font-bold mt-1.5 block leading-tight">Light Energy</span>
              </div>

            </div>
          </div>

          {/* WIDGET 2: LEARNING PROGRESS CARD */}
          <div className="bg-slate-900/60 rounded-3xl p-4.5 border border-slate-850/70 shadow-2xl backdrop-blur-md relative">
            
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-slate-300 block pb-2.5 border-b border-zinc-850/60 mb-3.5">
              LEARNING PROGRESS
            </span>

            {/* Split row content exactly like the photo */}
            <div className="grid grid-cols-12 gap-3 items-center">
              
              {/* Radial circle representation */}
              <div className="col-span-4 flex justify-center flex-col items-center">
                <div className="relative w-18 h-18 rounded-full border border-slate-800 flex flex-col items-center justify-center bg-black/35 shadow-inner">
                  {/* Glowing perimeter border */}
                  <div className="absolute inset-x-0.5 inset-y-0.5 rounded-full border-2 border-dashed border-emerald-500/20 animate-spin-slow" />
                  <span className="text-sm font-mono font-black text-emerald-400 block leading-none">{getProgressPercentage()}%</span>
                  <span className="text-[7.5px] uppercase font-mono text-slate-500 tracking-wider mt-0.5 block">COMPLETE</span>
                </div>
              </div>

              {/* Info text listings */}
              <div className="col-span-8 space-y-2.5 text-[10px] font-mono pl-1.5">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-850/40">
                  <span className="text-slate-400 flex items-center">
                    <CheckCircle className="w-3.5 h-3.5 text-blue-400 mr-2" />
                    <span>Simulations Completed:</span>
                  </span>
                  <span className="text-white font-extrabold">{completedSources.length} / 9</span>
                </div>

                <div className="flex items-center justify-between pb-1.5 border-b border-slate-850/40">
                  <span className="text-slate-400 flex items-center">
                    <Shield className="w-3.5 h-3.5 text-teal-400 mr-2" />
                    <span>Quizzes Completed:</span>
                  </span>
                  <span className="text-white font-extrabold">{quizzesCompleted} / 18</span>
                </div>

                <div className="flex items-center justify-between pb-1.5 border-b border-slate-850/40">
                  <span className="text-slate-400 flex items-center">
                    <Clock className="w-3.5 h-3.5 text-cyan-400 mr-2" />
                    <span>Total Study Time:</span>
                  </span>
                  <span className="text-white font-bold">{formatTime(timeSpentSeconds)}</span>
                </div>

                <div className="flex items-center justify-between pb-1">
                  <span className="text-slate-400 flex items-center">
                    <Award className="w-3.5 h-3.5 text-amber-400 mr-2" />
                    <span>Energy Mastery Level:</span>
                  </span>
                  <span className="text-amber-400 font-extrabold">{getMasteryLevel()}</span>
                </div>
              </div>

            </div>

          </div>

          {/* WIDGET 3: ACHIEVEMENTS WITH HOVER OR UNLOCK STATES */}
          <div className="bg-slate-900/60 rounded-3xl p-4.5 border border-slate-850/70 shadow-2xl backdrop-blur-md relative">
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#38bdf8] block pb-2.5 border-b border-zinc-850/60 mb-3.5">
              ACHIEVEMENTS
            </span>

            {/* Row of 5 medal items exactly matching structure of the png */}
            <div className="flex items-center justify-between gap-1">
              {[
                { id: "solar", title: "Solar Explorer", icon: Sun, pass: completedSources.includes("solar") },
                { id: "wind", title: "Wind Engineer", icon: Wind, pass: completedSources.includes("wind") },
                { id: "hydro", title: "Hydro Specialist", icon: Droplet, pass: completedSources.includes("hydro") },
                { id: "nuclear", title: "Energy Scientist", icon: Atom, pass: completedSources.includes("nuclear") || completedSources.includes("thermal") },
                { id: "master", title: "Master Achiever", icon: Award, pass: completedSources.length === 9 }
              ].map((badge) => {
                const MedalIcon = badge.icon;
                return (
                  <div 
                    key={badge.id}
                    title={`${badge.title}: ${badge.pass ? "UNLOCKED ✓" : "LOCKED 🔒 (Incomplete Simulation)"}`}
                    className="flex flex-col items-center flex-1 group"
                  >
                    <div className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-300 relative ${
                      badge.pass 
                        ? "bg-amber-500/10 border-amber-500/30 text-amber-400 scale-105 shadow-[0_0_8px_rgba(245,158,11,0.25)]" 
                        : "bg-slate-950/80 border-slate-800 text-slate-600"
                    }`}>
                      <MedalIcon className="w-4 h-4" />
                      {/* padlock lock badge inside locked badges */}
                      {!badge.pass && (
                        <div className="absolute -bottom-1 -right-1 bg-slate-950 p-0.5 border border-slate-800 rounded-full scale-90">
                          <Lock className="w-2.5 h-2.5 text-slate-600" />
                        </div>
                      )}
                    </div>
                    <span className="text-[7.5px] font-sans text-center mt-1.5 text-slate-400 block line-clamp-1 max-w-[50px]">
                      {badge.title.split(" ")[0]}
                    </span>
                  </div>
                );
              })}
            </div>

          </div>

          {/* WIDGET 4: QUICK ACTIONS DECK MODAL TRIGGERS */}
          <div className="bg-slate-900/60 rounded-3xl p-4.5 border border-slate-850/70 shadow-2xl backdrop-blur-md relative">
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-slate-300 block pb-2.5 border-b border-zinc-850/60 mb-3">
              QUICK ACTIONS
            </span>

            {/* 5 colored cards for quick interactive alerts / details */}
            <div className="grid grid-cols-5 gap-1.5 font-mono text-[9px] select-none text-center">
              
              {/* Action 1: Learn Mode */}
              <button 
                onClick={() => {
                  playInteractionChime(415);
                  setSelectedQuickAction("learn");
                }}
                className="p-1 rounded-xl bg-emerald-950/20 border border-emerald-500/20 hover:bg-emerald-950/40 text-emerald-400 flex flex-col items-center justify-center h-14 cursor-pointer transition-all"
              >
                <BookOpen className="w-4 h-4 mb-1" />
                <span className="line-clamp-1">Learn</span>
              </button>

              {/* Action 2: Quiz Mode */}
              <button 
                onClick={() => {
                  playInteractionChime(440);
                  setSelectedQuickAction("quiz");
                }}
                className="p-1 rounded-xl bg-teal-950/20 border border-teal-500/20 hover:bg-teal-950/40 text-teal-400 flex flex-col items-center justify-center h-14 cursor-pointer transition-all"
              >
                <Shield className="w-4 h-4 mb-1" />
                <span className="line-clamp-1">Quiz</span>
              </button>

              {/* Action 3: Comparison */}
              <button 
                onClick={() => {
                  playInteractionChime(466);
                  setSelectedQuickAction("comparison");
                }}
                className="p-1 rounded-xl bg-blue-950/20 border border-blue-500/20 hover:bg-blue-950/40 text-blue-400 flex flex-col items-center justify-center h-14 cursor-pointer transition-all"
              >
                <BarChart className="w-4 h-4 mb-1" />
                <span className="line-clamp-1">Compare</span>
              </button>

              {/* Action 4: Leaderboard */}
              <button 
                onClick={() => {
                  playInteractionChime(493);
                  setSelectedQuickAction("leaderboard");
                }}
                className="p-1 rounded-xl bg-yellow-950/20 border border-yellow-500/20 hover:bg-yellow-950/40 text-yellow-405 flex flex-col items-center justify-center h-14 cursor-pointer transition-all"
              >
                <Trophy className="w-4 h-4 mb-1" />
                <span className="line-clamp-1">Rank</span>
              </button>

              {/* Action 5: User Guide */}
              <button 
                onClick={() => {
                  playInteractionChime(523);
                  setSelectedQuickAction("guide");
                }}
                className="p-1 rounded-xl bg-red-950/20 border border-red-500/20 hover:bg-red-950/40 text-red-400 flex flex-col items-center justify-center h-14 cursor-pointer transition-all"
              >
                <FileText className="w-4 h-4 mb-1" />
                <span className="line-clamp-1">Guide</span>
              </button>

            </div>

          </div>

        </div>

      </main>

      {/* DYNAMIC BOTTOM ROW WIDGETS DECK PANEL (5 side-by-side modules) */}
      <footer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-10 gap-5 mt-5 relative z-10 font-sans">
        
        {/* MODULE 1: ENERGY COMPARISON PENTAGRAM (2/10 span) */}
        <div className="lg:col-span-2 bg-slate-900/60 rounded-3xl border border-slate-850/70 p-4 shrink-0 flex flex-col justify-between shadow-2xl backdrop-blur-md">
          <div className="pb-2 border-b border-slate-850 flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-300">
              ENERGY COMPARISON
            </span>
          </div>

          {/* Interactive Radar schematic SVG matching standard vector diagrams */}
          <div className="relative w-full aspect-square max-w-[130px] mx-auto py-1.5 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full text-blue-500/25">
              {/* Concentric grids circles */}
              <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="0.5" />
              <circle cx="50" cy="50" r="28" fill="none" stroke="currentColor" strokeWidth="0.5" />
              <circle cx="50" cy="50" r="16" fill="none" stroke="currentColor" strokeWidth="0.5" />
              
              {/* Axes lines */}
              <line x1="50" y1="10" x2="50" y2="90" stroke="currentColor" strokeWidth="0.5" />
              <line x1="10" y1="50" x2="90" y2="50" stroke="currentColor" strokeWidth="0.5" />

              {/* Dynamic filled radar shape */}
              <polygon 
                points="50,16 80,42 68,78 30,72 20,40" 
                fill="rgba(56, 189, 248, 0.25)" 
                stroke="#38bdf8" 
                strokeWidth="1" 
              />
              
              {/* Dot points */}
              <circle cx="50" cy="16" r="1.5" fill="#f59e0b" />
              <circle cx="80" cy="42" r="1.5" fill="#10b981" />
              <circle cx="68" cy="78" r="1.5" fill="#3b82f6" />
              <circle cx="30" cy="72" r="1.5" fill="#ec4899" />
              <circle cx="20" cy="40" r="1.5" fill="#a855f7" />
            </svg>
          </div>

          <div className="text-[8px] font-mono text-slate-400 mt-2 space-y-1">
            <div className="flex items-center justify-between">
              <span className="flex items-center"><span className="w-1.5 p-1.5 bg-[#38bdf8] mr-1.5 rounded" />Efficiency</span>
              <span className="text-white">High</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center"><span className="w-1.5 p-1.5 bg-[#ec4899] mr-1.5 rounded" />Availability</span>
              <span className="text-white">Active</span>
            </div>
          </div>
        </div>

        {/* MODULE 2: VERTICAL BAR RATINGS CHART (2/10 span) */}
        <div className="lg:col-span-2 bg-slate-900/60 rounded-3xl border border-slate-850/70 p-4 flex flex-col justify-between shadow-2xl backdrop-blur-md">
          <div className="pb-2 border-b border-slate-850 mb-2">
            <span className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-300 block">
              ENERGY OUTPUT
            </span>
            <span className="text-[7.5px] font-mono text-slate-500 block uppercase mt-0.5">Typical Efficiencies (1-9)</span>
          </div>

          {/* COLORFUL GRADIENT VERTICAL BARS */}
          <div className="h-24 flex items-end justify-between px-1 gap-1 my-1 select-none">
            {[22, 45, 85, 35, 34, 22, 75, 60, 97].map((val, idx) => {
              const bgColors = [
                "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.3)]", 
                "bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.3)]", 
                "bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.3)]", 
                "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.3)]", 
                "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]", 
                "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.3)]", 
                "bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.3)]", 
                "bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.3)]", 
                "bg-pink-500 shadow-[0_0_8px_rgba(236,72,153,0.3)]"
              ];
              return (
                <div key={idx} className="flex-1 flex flex-col items-center group cursor-help" title={`Module ID: ${idx+1} | Rating Value: ${val}%`}>
                  <div className="text-[7px] font-mono text-slate-400 group-hover:text-white mb-1">{val}%</div>
                  <div 
                    style={{ height: `${Math.max(val * 0.7, 10)}px` }}
                    className={`w-full rounded-t-sm transition-all group-hover:opacity-80 ${bgColors[idx]}`} 
                  />
                  <span className="text-[8px] font-mono text-slate-500 mt-1">{idx + 1}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* MODULE 3: TODAY'S CLINICAL RESEARCH SUMMARY (2/10 span) */}
        <div className="lg:col-span-2 bg-slate-900/60 rounded-3xl border border-slate-850/70 p-4 flex flex-col justify-between shadow-2xl backdrop-blur-md">
          <div className="pb-2 border-b border-slate-850 mb-2">
            <span className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-300 block">
              TODAY'S SUMMARY
            </span>
          </div>

          <div className="space-y-1.5 font-mono text-[9px] text-slate-400">
            <div className="flex items-center justify-between py-0.5 border-b border-slate-850/30">
              <span>● Sessions</span>
              <span className="text-white font-extrabold">1</span>
            </div>
            <div className="flex items-center justify-between py-0.5 border-b border-slate-850/30">
              <span>● Time Spent</span>
              <span className="text-white font-bold">{formatTime(timeSpentSeconds)}</span>
            </div>
            <div className="flex items-center justify-between py-0.5 border-b border-slate-850/30">
              <span>● Simulations Run</span>
              <span className="text-white font-extrabold">{completedSources.length}</span>
            </div>
            <div className="flex items-center justify-between py-0.5 border-b border-slate-850/30">
              <span>● Quizzes Attempted</span>
              <span className="text-white font-bold">{quizScore > 0 ? "5" : "0"}</span>
            </div>
            <div className="flex items-center justify-between py-0.5">
              <span>● Best Score</span>
              <span className="text-emerald-400 font-black">{quizScore * 20}%</span>
            </div>
          </div>
        </div>

        {/* MODULE 4: "DID YOU KNOW" WITH MINI-WATERFALL ILLUSTRATION (2/10 span) */}
        <div className="lg:col-span-2 bg-slate-900/60 rounded-3xl border border-slate-850/70 p-4 flex flex-col justify-between shadow-2xl backdrop-blur-md relative overflow-hidden group">
          
          <div className="absolute top-0 inset-y-0 right-0 w-[44px] bg-gradient-to-l from-blue-500/10 to-transparent opacity-80" />

          <div className="pb-1.5 border-b border-slate-850 flex items-center justify-between mb-1.5">
            <span className="text-[9.5px] font-mono font-black uppercase tracking-wider text-slate-300">
              DID YOU KNOW?
            </span>
            <span className="text-[7px] font-mono px-1.5 py-0.5 bg-blue-500/15 border border-blue-500/35 rounded text-blue-300">
              {DID_YOU_KNOW_FACTS[currentFactIndex].tag}
            </span>
          </div>

          <div className="flex-1 py-1 flex items-center">
            <p className="text-[10px] text-slate-300 italic font-sans leading-normal line-clamp-4 select-none">
              "{DID_YOU_KNOW_FACTS[currentFactIndex].text}"
            </p>
          </div>

          <div className="mt-1 flex items-center justify-between z-10">
            <span className="text-[7.5px] text-slate-500 font-mono">Rotating scientific fact</span>
            <div className="flex space-x-1">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <span 
                  key={idx} 
                  className={`w-1 h-1 rounded-full ${idx === currentFactIndex ? "bg-blue-400" : "bg-slate-800"}`} 
                />
              ))}
            </div>
          </div>

        </div>

        {/* MODULE 5: SYSTEM CHECK LIST WITH SPINNING ELECTRON QUANTUM ATOM (2/10 span) */}
        <div className="lg:col-span-2 bg-slate-900/60 rounded-3xl border border-slate-850/70 p-4 flex flex-col justify-between shadow-2xl backdrop-blur-md relative overflow-hidden">
          
          <div className="pb-2 border-b border-slate-850 mb-2">
            <span className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-300 block">
              SYSTEM STATUS
            </span>
          </div>

          {/* Row layout with diagnostics on left, electron orbit on right */}
          <div className="grid grid-cols-12 gap-1 items-center">
            
            {/* Checked metrics */}
            <div className="col-span-8 text-[8px] font-mono text-slate-350 space-y-1 pr-1 leading-normal select-none">
              <div className="flex items-center text-emerald-400 font-extrabold">
                <span className="mr-1.5">✓</span>
                <span>Systems Online</span>
              </div>
              <div className="flex items-center text-emerald-400 font-extrabold">
                <span className="mr-1.5">✓</span>
                <span>All Sim Ready</span>
              </div>
              <div className="flex items-center text-emerald-400 font-bold">
                <span className="mr-1.5">✓</span>
                <span>Physics Active</span>
              </div>
              <div className="flex items-center text-emerald-400 font-bold">
                <span className="mr-1.5">✓</span>
                <span>Data Sync Ok</span>
              </div>
            </div>

            {/* SPINNING SCI-FI ELECTRON QUANTUM ATOM ORBIT VECTOR GRAPHIC */}
            <div className="col-span-4 flex items-center justify-center relative w-10 h-10">
              <svg viewBox="0 0 100 100" className="w-full h-full text-blue-400 absolute">
                {/* Nucleus */}
                <circle cx="50" cy="50" r="8" fill="#eab308" />
                
                {/* Orbit 1 */}
                <ellipse cx="50" cy="50" rx="42" ry="14" fill="none" stroke="currentColor" strokeWidth="2.5" transform="rotate(30 50 50)" className="animate-pulse" />
                {/* Orbit 2 */}
                <ellipse cx="50" cy="50" rx="42" ry="14" fill="none" stroke="currentColor" strokeWidth="2.5" transform="rotate(90 50 50)" />
                {/* Orbit 3 */}
                <ellipse cx="50" cy="50" rx="42" ry="14" fill="none" stroke="currentColor" strokeWidth="2.5" transform="rotate(150 50 50)" />
              </svg>
            </div>

          </div>

        </div>

      </footer>

      {/* REVOLUTIONARY PERSISTENT LAB RESET CONTROL */}
      <div className="flex items-center justify-between p-3.5 mt-5 rounded-2xl bg-slate-900/40 border border-slate-850 text-slate-400 font-mono text-[9px] uppercase tracking-wider relative z-10">
        <span className="flex items-center">
          <Info className="w-4 h-4 mr-2 text-blue-400 animate-pulse" />
          <span>Need to run molecular calculations from absolute zero? Click to reset data logs.</span>
        </span>
        <button 
          onClick={() => {
            if (confirm("Are you absolutely sure you want to clear your interactive STEM history and quiz achievements?")) {
              onResetProgress();
              playInteractionChime(150);
            }
          }}
          className="px-3 py-1 rounded bg-red-950/20 hover:bg-red-950/40 border border-red-500/20 text-red-400 hover:text-white font-extrabold cursor-pointer transition-all flex items-center space-x-1"
        >
          <ListRestart className="w-3.5 h-3.5" />
          <span>Reset Lab Log</span>
        </button>
      </div>

      {/* THE BOTTOM FOOTER MARQUEE */}
      <footer className="border-t border-slate-850 mt-6 pt-4 text-center text-slate-500 font-mono text-[8.5px] uppercase tracking-widest flex flex-col sm:flex-row items-center justify-between gap-2.5 relative z-10 pb-2">
        <span>ENERGY POWERS THE WORLD • KNOWLEDGE POWERS THE FUTURE</span>
        <span className="flex items-center space-x-2">
          <span>Interactive Physics Lab v2.0</span>
          <svg className="w-3.5 h-3.5 text-blue-500 inline-block" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.11a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
        </span>
      </footer>

      {/* QUICK ACTIONS INTERACTIVE MODALS */}
      <AnimatePresence>
        {selectedQuickAction && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 30 }} 
              animate={{ scale: 1, y: 0 }} 
              exit={{ scale: 0.9, y: 30 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full relative overflow-hidden"
            >
              
              {/* Glow backdrops */}
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-500/10 rounded-full filter blur-2xl pointer-events-none" />

              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                <span className="font-mono text-xs font-black uppercase text-blue-400 tracking-wider flex items-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 mr-2 animate-ping" />
                  {selectedQuickAction === "learn" && "Interactive Learn System"}
                  {selectedQuickAction === "quiz" && "Science Acumen Quiz"}
                  {selectedQuickAction === "comparison" && "Comprehensive Matrix stats"}
                  {selectedQuickAction === "leaderboard" && "Simulated Physics Arena Leaderboard"}
                  {selectedQuickAction === "guide" && "STEM Labs Instructions Manual"}
                </span>
                <button 
                  onClick={() => {
                    playInteractionChime(370);
                    setSelectedQuickAction(null);
                  }}
                  className="w-8 h-8 rounded-full bg-slate-950 border border-slate-850 hover:border-slate-755 hover:text-white text-slate-400 flex items-center justify-center text-sm cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* MODAL 1: LEARN MODE OVERVIEW */}
              {selectedQuickAction === "learn" && (
                <div className="space-y-3 text-xs leading-relaxed text-slate-300">
                  <p>
                    Every active panel maps the physical energy pathways matching natural constants:
                  </p>
                  <div className="bg-black/35 p-3.5 rounded-2xl border border-slate-850 space-y-2">
                    <p className="font-mono text-[#38bdf8] font-bold">● THERMODYNAMICS & KINETICS</p>
                    <p className="text-[11px] text-slate-400">
                      Nuclear, biomass, and fossil combustion systems rely on boiling pressurized water loops to expand dry steam turbines to translate molecular thermodynamics into rotation.
                    </p>
                  </div>
                  <div className="bg-black/35 p-3.5 rounded-2xl border border-slate-850 space-y-2">
                    <p className="font-mono text-purple-400 font-bold">● PHOTOVOLTAIC SEMICONDUCTORS</p>
                    <p className="text-[11px] text-slate-400">
                      Solar photon radiation triggers quantum charge migrations inside high-purity silicon layer junctions, directly creating Direct Current with no rotating turbines.
                    </p>
                  </div>
                  <p className="text-[10.5px] italic text-slate-500 text-center">
                    Launch any simulator in our workspace to explore the complete 8-stage kinetic flow.
                  </p>
                </div>
              )}

              {/* MODAL 2: RAPID QUIZ REVIEW */}
              {selectedQuickAction === "quiz" && (
                <div className="space-y-4 text-xs">
                  <p className="text-slate-300 text-center leading-normal">
                    Quizzes are embedded directly within each interactive simulator! Complete each 8-stage simulator study material and test your physics achievements directly.
                  </p>
                  <div className="bg-black/40 p-4 rounded-2xl border border-slate-850/80 text-center text-slate-400 space-y-2">
                    <span className="font-black font-mono text-sm block text-[#38bdf8]">Active Quiz Status</span>
                    <span className="text-2xl font-mono font-black text-white block">{quizScore} / 5 Score</span>
                    <p className="text-[10px] text-slate-500">
                      (Start any individual simulation to trigger questions and earn progress badges!)
                    </p>
                  </div>
                </div>
              )}

              {/* MODAL 3: COMPOSITE RATINGS MATRIX */}
              {selectedQuickAction === "comparison" && (
                <div className="space-y-3.5 text-xs">
                  <p className="text-slate-300">Detailed conversion metrics and efficiencies comparison matrix:</p>
                  <div className="overflow-x-auto rounded-xl border border-slate-800 bg-black/40">
                    <table className="w-full text-left font-mono text-[10px]">
                      <thead>
                        <tr className="bg-slate-950 text-slate-400 border-b border-slate-850">
                          <th className="p-2">Energy Source</th>
                          <th className="p-2">Typical Eff.</th>
                          <th className="p-2">Renewable</th>
                          <th className="p-2">CO2 Index</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-850 text-slate-300">
                        {ENERGY_SOURCES.map((s) => (
                          <tr key={s.id} className="hover:bg-white/2 cursor-pointer" onClick={() => { onSelectSource(s.id); setSelectedQuickAction(null); }}>
                            <td className="p-2 font-bold text-white">{s.name}</td>
                            <td className="p-2 font-extrabold text-sky-400">{s.efficiency}</td>
                            <td className="p-2 text-slate-400">{s.id === "thermal" || s.id === "chemical" ? "No" : "Yes"}</td>
                            <td className="p-2 text-emerald-400">{s.id === "thermal" ? "820g" : "Clean"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* MODAL 4: SIMULATED PHYSICS LEADERBOARD */}
              {selectedQuickAction === "leaderboard" && (
                <div className="space-y-4 text-xs font-mono">
                  <p className="text-slate-400 leading-normal">
                    This global Simulated Physics Marquee ranks the highest educational science metrics logged:
                  </p>
                  <div className="space-y-2">
                    {[
                      { rank: "1st", user: "Dr. Rachel Chen - CERN Analyst", score: "100% Mastery", badge: "Gold Plaque" },
                      { rank: "2nd", user: "Prof. Marcus Vance - MIT Physics", score: "96% Mastery", badge: "Silver Plaque" },
                      { rank: "3rd", user: "You - STEM Lab Cadet", score: `${getProgressPercentage()}% Mastery`, badge: getMasteryLevel() }
                    ].map((entry, index) => (
                      <div key={index} className="flex items-center justify-between p-2.5 rounded bg-black/35 border border-slate-850">
                        <div className="flex items-center space-x-3">
                          <span className="font-extrabold text-[#38bdf8]">{entry.rank}</span>
                          <span className="text-white text-[11px] font-sans font-bold">{entry.user}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-amber-400 text-[10.5px] font-black block">{entry.score}</span>
                          <span className="text-slate-500 text-[9px] block uppercase">{entry.badge}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* MODAL 5: USER MANUAL GUIDE */}
              {selectedQuickAction === "guide" && (
                <div className="space-y-3.5 text-xs leading-relaxed text-slate-300">
                  <p className="font-bold text-white uppercase text-[11px]">⚡ QUICK START GUIDE</p>
                  <ol className="list-decimal list-inside space-y-2 text-slate-400 text-[11.5px]">
                    <li>Select any energy simulator from the left list or circular radar reactor core.</li>
                    <li>Click <span className="text-amber-400 font-bold">"Start Simulation"</span> to activate the 8-stage animated workflow pathway.</li>
                    <li>Review the scientific explanation on each milestone node tool.</li>
                    <li>Toggle the <span className="text-[#38bdf8] font-bold">"Quiz Mode"</span> tab to test your acumen and gain progress badges.</li>
                    <li>Click <span className="text-white font-bold">"Exit to Control Center"</span> to return here, compare metrics, and explore new simulators.</li>
                  </ol>
                </div>
              )}

              {/* Close footer button */}
              <div className="mt-5 pt-3 border-t border-slate-800 flex justify-end">
                <button 
                  onClick={() => {
                    playInteractionChime(370);
                    setSelectedQuickAction(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 hover:text-white font-mono font-bold transition-all text-[11px] tracking-wide cursor-pointer"
                >
                  Close Terminal
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
