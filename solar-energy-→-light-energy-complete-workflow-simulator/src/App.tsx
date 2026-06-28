import { useState, useEffect } from "react";
import { 
  BookOpen, 
  HelpCircle, 
  Lightbulb, 
  Sparkles, 
  LayoutGrid, 
  Sun, 
  Wind, 
  Droplet, 
  Flame, 
  Activity, 
  Leaf, 
  FlaskConical, 
  Cog, 
  Zap,
  Compass,
  Home,
  CheckCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import { ENERGY_SOURCES, EnergySource } from "./data";
import { playEnergyChime } from "./utils/audio";
import Header from "./components/Header";
import EnergyCard from "./components/EnergyCard";
import EnergyBulb from "./components/EnergyBulb";
import InfoPanel from "./components/InfoPanel";
import QuizPanel from "./components/QuizPanel";
import AllSourcesDashboard from "./components/AllSourcesDashboard";
import SolarWorkflowSimulator from "./components/SolarWorkflowSimulator";
import WindWorkflowSimulator from "./components/WindWorkflowSimulator";
import HydroWorkflowSimulator from "./components/HydroWorkflowSimulator";
import ThermalWorkflowSimulator from "./components/ThermalWorkflowSimulator";
import NuclearWorkflowSimulator from "./components/NuclearWorkflowSimulator";
import BiomassWorkflowSimulator from "./components/BiomassWorkflowSimulator";
import ChemicalWorkflowSimulator from "./components/ChemicalWorkflowSimulator";
import MechanicalWorkflowSimulator from "./components/MechanicalWorkflowSimulator";
import ElectricalWorkflowSimulator from "./components/ElectricalWorkflowSimulator";
import CentralEnergyHub from "./components/CentralEnergyHub";

export default function App() {
  const [activeSourceId, setActiveSourceId] = useState<string | null>("hydro");
  const [isMuted, setIsMuted] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [quizScore, setQuizScore] = useState(0);
  const [activeTab, setActiveTab] = useState<"info" | "quiz">("info");
  
  // Persisted completed simulations
  const [completedSources, setCompletedSources] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem("energy_transformation_completed");
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  });

  // Segmented view control
  const [viewMode, setViewMode] = useState<"central-hub" | "electrical-simulation" | "mechanical-simulation" | "chemical-simulation" | "biomass-simulation" | "nuclear-simulation" | "thermal-simulation" | "hydro-simulation" | "wind-simulation" | "solar-simulation" | "dashboard" | "lab">("central-hub");

  // Sync state with local storage
  useEffect(() => {
    try {
      localStorage.setItem("energy_transformation_completed", JSON.stringify(completedSources));
    } catch (e) {}
  }, [completedSources]);


  // Dynamic Sequential Simulation State variables
  const [currentStageIndex, setCurrentStageIndex] = useState<number>(0);
  const [stageProgress, setStageProgress] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.5); // 0.5, 1, 2 or similar

  // Sync darkmode with document.documentElement
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDarkMode]);

  // Handle active source details retrieval
  const activeSource = ENERGY_SOURCES.find((s) => s.id === activeSourceId) || null;

  const handleSourceClick = (id: string) => {
    setActiveSourceId(id);
    // Restart animation flow from stage 0
    setCurrentStageIndex(0);
    setStageProgress(0);
    setIsPlaying(true);
    // Force switch to science information tab so user immediately sees instructions
    setActiveTab("info");
  };

  const handleActivation = (sourceId: string) => {
    // Play Web Audio chime on activation completion
    playEnergyChime(sourceId, isMuted);
  };

  const handleSelectFromDashboard = (sourceId: string) => {
    setActiveSourceId(sourceId);
    setCurrentStageIndex(0);
    setStageProgress(0);
    setIsPlaying(true);
    setActiveTab("info");
    
    // Direct workspace routing
    if (sourceId === "solar") setViewMode("solar-simulation");
    else if (sourceId === "wind") setViewMode("wind-simulation");
    else if (sourceId === "hydro") setViewMode("hydro-simulation");
    else if (sourceId === "thermal") setViewMode("thermal-simulation");
    else if (sourceId === "nuclear") setViewMode("nuclear-simulation");
    else if (sourceId === "biomass") setViewMode("biomass-simulation");
    else if (sourceId === "chemical") setViewMode("chemical-simulation");
    else if (sourceId === "mechanical") setViewMode("mechanical-simulation");
    else if (sourceId === "electrical") setViewMode("electrical-simulation");
    else setViewMode("lab");

    playEnergyChime(sourceId, isMuted);
  };

  const handleResetProgress = () => {
    setCompletedSources([]);
    setQuizScore(0);
    try {
      localStorage.removeItem("energy_transformation_completed");
    } catch (e) {}
  };

  const renderWorkspaceSpecs = (title: string, sourceId: string) => {
    const isCompleted = completedSources.includes(sourceId);
    return (
      <div className="mb-6 p-4 rounded-2xl border border-blue-900/40 bg-slate-900/60 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3 text-center sm:text-left">
          <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center animate-pulse border border-blue-500/20">
            <Zap className="w-4 h-4 animate-bounce" />
          </div>
          <div>
            <h4 className="text-[10px] font-black uppercase font-mono text-[#38bdf8] tracking-widest leading-none">ACTIVE LAB ENVIRONMENT</h4>
            <span className="text-[13px] font-bold text-white mt-1 block">{title} Workflow Simulation</span>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              if (isCompleted) {
                setCompletedSources(prev => prev.filter(x => x !== sourceId));
              } else {
                setCompletedSources(prev => [...prev, sourceId]);
                playEnergyChime(sourceId, isMuted);
              }
            }}
            className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold font-mono transition-all cursor-pointer flex items-center space-x-1.5 ${
              isCompleted 
                ? "bg-emerald-950/25 border-emerald-500/30 text-emerald-400"
                : "bg-slate-950/80 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            <span>{isCompleted ? "Exercise Completed ✓" : "Mark as Completed"}</span>
          </button>
          
          <button
            onClick={() => {
              setViewMode("central-hub");
              playEnergyChime("hydro", isMuted);
            }}
            className="px-3.5 py-1.5 rounded-xl border border-amber-400/20 bg-amber-400/10 hover:bg-amber-400/25 text-amber-300 font-bold font-mono text-xs transition-all cursor-pointer flex items-center space-x-1"
          >
            <span>🏠 Exit to Control Center</span>
          </button>
        </div>
      </div>
    );
  };


  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans relative overflow-hidden">
      
      {/* Dynamic Background Atmospheric Orbs */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Soft violet blips */}
        <div className="absolute top-[-5%] left-[10%] w-[500px] h-[500px] rounded-full bg-indigo-500/10 filter blur-[120px] animate-pulse" style={{ animationDuration: "8s" }} />
        {/* Soft amber/orange warm blips */}
        <div className="absolute top-[35%] right-[-5%] w-[600px] h-[600px] rounded-full bg-amber-500/5 filter blur-[150px] animate-pulse" style={{ animationDuration: "12s" }} />
        {/* Cool cyan blips */}
        <div className="absolute bottom-[5%] left-[15%] w-[550px] h-[550px] rounded-full bg-emerald-500/5 filter blur-[130px] animate-pulse" style={{ animationDuration: "10s" }} />
      </div>

      <AnimatePresence mode="wait">
        {viewMode === "central-hub" ? (
          <motion.div
            key="central-hub-wrapper"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10"
          >
            <CentralEnergyHub 
              onSelectSource={handleSelectFromDashboard}
              isMuted={isMuted}
              onToggleMute={() => setIsMuted(!isMuted)}
              completedSources={completedSources}
              onResetProgress={handleResetProgress}
              quizScore={quizScore}
            />
          </motion.div>
        ) : (
          <motion.div
            key="simulation-wrapper"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 min-h-screen flex flex-col"
          >
            {/* Unified Dark Header for active simulator nodes */}
            <header className="relative border-b border-blue-900/40 pb-4 mb-6 flex flex-col md:flex-row items-center justify-between gap-4 pt-6 px-4 md:px-8 max-w-7xl mx-auto w-full">
              <div className="flex items-center space-x-3 bg-blue-950/20 px-4 py-2 rounded-2xl border border-blue-900/30">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center border border-blue-400/30">
                  <svg className="w-4.5 h-4.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.11a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="text-white font-black text-[11px] tracking-wider uppercase font-mono">Interactive Physics Lab</span>
                    <span className="bg-blue-500/15 text-blue-400 border border-blue-400/20 rounded px-1 text-[8px] font-mono">v2.0</span>
                  </div>
                  <p className="text-[9px] text-slate-400">Simulation Control Console</p>
                </div>
              </div>

              {/* Back to Core button */}
              <button
                onClick={() => {
                  setViewMode("central-hub");
                  playEnergyChime("hydro", isMuted);
                }}
                className="px-4 py-2 rounded-xl border border-blue-500/30 bg-blue-950/20 hover:bg-blue-950/40 text-blue-400 hover:text-white font-bold font-mono text-xs transition-all cursor-pointer flex items-center space-x-1.5"
              >
                <span>🏠 Return to Central Hub Core</span>
              </button>
            </header>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 pb-12">
              <AnimatePresence mode="wait">
                {viewMode === "electrical-simulation" ? (
                  <motion.div
                    key="electrical-simulation-view"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.3 }}
                  >
                    {renderWorkspaceSpecs("Electrical Transmission Grid", "electrical")}
                    <ElectricalWorkflowSimulator />
                  </motion.div>
                ) : viewMode === "mechanical-simulation" ? (
                  <motion.div
                    key="mechanical-simulation-view"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.3 }}
                  >
                    {renderWorkspaceSpecs("Mechanical Hand Crank Dynamo", "mechanical")}
                    <MechanicalWorkflowSimulator />
                  </motion.div>
                ) : viewMode === "chemical-simulation" ? (
                  <motion.div
                    key="chemical-simulation-view"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.3 }}
                  >
                    {renderWorkspaceSpecs("Electrochemical Battery Storage Cell", "chemical")}
                    <ChemicalWorkflowSimulator />
                  </motion.div>
                ) : viewMode === "biomass-simulation" ? (
                  <motion.div
                    key="biomass-simulation-view"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.3 }}
                  >
                    {renderWorkspaceSpecs("Biomass Solid Organic Combustion Steam Boiler", "biomass")}
                    <BiomassWorkflowSimulator />
                  </motion.div>
                ) : viewMode === "nuclear-simulation" ? (
                  <motion.div
                    key="nuclear-simulation-view"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.3 }}
                  >
                    {renderWorkspaceSpecs("Nuclear Atomic Isotope Core Fission", "nuclear")}
                    <NuclearWorkflowSimulator />
                  </motion.div>
                ) : viewMode === "thermal-simulation" ? (
                  <motion.div
                    key="thermal-simulation-view"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.3 }}
                  >
                    {renderWorkspaceSpecs("Thermal Combustible Fuel Steam Superheater", "thermal")}
                    <ThermalWorkflowSimulator />
                  </motion.div>
                ) : viewMode === "hydro-simulation" ? (
                  <motion.div
                    key="hydro-simulation-view"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.3 }}
                  >
                    {renderWorkspaceSpecs("Hydroelectric Gravity Head Reservoir Turbine", "hydro")}
                    <HydroWorkflowSimulator />
                  </motion.div>
                ) : viewMode === "wind-simulation" ? (
                  <motion.div
                    key="wind-simulation-view"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.3 }}
                  >
                    {renderWorkspaceSpecs("Aerodynamic Wind Kinetic Rotor Torque Lift", "wind")}
                    <WindWorkflowSimulator />
                  </motion.div>
                ) : (
                  <motion.div
                    key="solar-simulation-view"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.3 }}
                  >
                    {renderWorkspaceSpecs("Solar Photon Silicon Semiconductor Junction", "solar")}
                    <SolarWorkflowSimulator />
                  </motion.div>
                )}
              </AnimatePresence>
            </main>

            <footer className="border-t border-slate-900 bg-slate-950/60 py-6 text-center text-xs text-slate-500">
              <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono">
                <p>© 2026 Interactive Physics Laboratory. All rights secured.</p>
                <div className="flex items-center space-x-4">
                  <span className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping mr-1" />
                    <span>Offline Ready</span>
                  </span>
                  <span>Standard Web Audio Synthesizers</span>
                </div>
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
