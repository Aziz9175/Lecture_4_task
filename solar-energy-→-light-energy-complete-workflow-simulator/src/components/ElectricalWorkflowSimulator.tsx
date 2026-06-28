import React, { useEffect, useRef, useState } from "react";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  Zap, 
  Volume2, 
  VolumeX, 
  BookOpen, 
  HelpCircle,
  TrendingUp,
  Settings,
  RefreshCw,
  Info,
  Layers,
  Thermometer,
  Gauge,
  CheckCircle,
  AlertCircle,
  Lightbulb,
  ShieldAlert,
  Sliders,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Web Audio sound synthesizer for grid load sounds and transformer hums
const playGridSynth = (freq: number, type: OscillatorType, duration: number, isMuted: boolean, gainVal = 0.05) => {
  if (isMuted) return;
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const subOsc = audioCtx.createOscillator(); // Add low hum
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    
    // Add realistic 50Hz/60Hz grid hum component
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(60, audioCtx.currentTime);
    
    gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    
    osc.connect(gain);
    subOsc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start();
    subOsc.start();
    osc.stop(audioCtx.currentTime + duration);
    subOsc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    console.warn("Audio Context blocked or unsupported:", e);
  }
};

// Toggle switch click sound effect
const playSwitchSound = (isMuted: boolean) => {
  if (isMuted) return;
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = "triangle";
    osc.frequency.setValueAtTime(120, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.08);
    
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
  } catch (e) {}
};

interface GridStage {
  id: number;
  title: string;
  sub: string;
  icon: string;
  energyType: string;
  nominalVoltage: string;
  description: string;
  glowColor: string;
  accentClass: string;
  statName: string;
  statUnit: string;
  getTelemetryVal: (progress: number, genFreq: number, wireConductance: number, gridLoad: number, switchOn: boolean) => string | number;
}

const GRID_STAGES: GridStage[] = [
  {
    id: 1,
    title: "Power Generation Station",
    sub: "Electricity generated at power station",
    icon: "🏭",
    energyType: "Kinetic-Mechanical to Alternating Current (AC)",
    nominalVoltage: "13,800 Volts (13.8 kV)",
    description: "Steam turbines or hydroelectric water pressure rotate massive copper rotors within dense three-phase magnetic fields at 3600 RPM. This electromagnetic induction converts rotational kinetic force into massive alternating current. High efficiency heat dissipation and reactive control systems maintain safe sync.",
    glowColor: "rgba(16, 185, 129, 0.95)", // Emerald green generator power
    accentClass: "border-emerald-500 bg-emerald-950/20 text-emerald-400",
    statName: "Stator Generation Capacity",
    statUnit: "Megawatts (MW)",
    getTelemetryVal: (progress, genFreq, wire, load) => {
      const basePower = 450 * (genFreq / 60);
      return (basePower + Math.sin(progress * 0.1) * 3).toFixed(1);
    }
  },
  {
    id: 2,
    title: "Step-Up Transformer",
    sub: "Voltage increased for long-distance transmission",
    icon: "⚡",
    energyType: "Electromagnetic Mutual Induction",
    nominalVoltage: "500,000 Volts (500 kV)",
    description: "The electricity enters the heavy step-up transformer system. Through dual core winding ratios (primary to secondary), mutual induction shoots the AC line potential sky-high while dropping electrical current. This massive trade-off reduces kinetic thermal heating and voltage drop along transmission pathways.",
    glowColor: "rgba(59, 130, 246, 0.95)", // Intense electric blue
    accentClass: "border-blue-500 bg-blue-950/20 text-blue-400",
    statName: "Primary Induction Potential",
    statUnit: "Kilovolts (kV RMS)",
    getTelemetryVal: (progress, genFreq) => {
      const thermalDev = Math.cos(progress * 0.05) * 1.5;
      return (500.0 + thermalDev).toFixed(1);
    }
  },
  {
    id: 3,
    title: "High-Voltage Transmission Lines",
    sub: "Electricity transmitted across long distances",
    icon: "🗼",
    energyType: "Guided High-Voltage Wave Drift",
    nominalVoltage: "500,000 Volts (500 kV)",
    description: "The electricity flows over massive high-voltage overhead wires supported by heavy structural towers. Thick multi-conductor bundles maximize surface area to repel skin effect issues, guiding megawatts of lightning-fast electromagnetic waves over thousands of linear miles.",
    glowColor: "rgba(6, 182, 212, 0.95)", // Cyan wave
    accentClass: "border-cyan-500 bg-cyan-950/20 text-cyan-400",
    statName: "Path Loss (Corona & Lead Impedance)",
    statUnit: "kW Loss per Mile",
    getTelemetryVal: (p, f, wire) => {
      // higher wire conductance = lower loss
      const baseLoss = 2.4 * (1 / (wire / 100));
      return (baseLoss + Math.sin(p * 0.15) * 0.08).toFixed(3);
    }
  },
  {
    id: 4,
    title: "Grid Substation",
    sub: "Electricity enters distribution network",
    icon: "🎛️",
    energyType: "Controlled Routing Network",
    nominalVoltage: "115,000 Volts (115 kV)",
    description: "The high voltage line reaches regional gateway stations. Autotransformers scale down the potential. Heavy oil circuit breakers, digital voltage telemetry, and automatic grid synchronizers manage electrical loads and route clean currents safely toward municipal avenues.",
    glowColor: "rgba(245, 158, 11, 0.95)", // Bright amber
    accentClass: "border-amber-500 bg-amber-950/20 text-amber-400",
    statName: "Active Substation Bus Load",
    statUnit: "MVA Reactive Flux",
    getTelemetryVal: (p, f, wire, load) => {
      return (112.5 * (load / 100) + Math.cos(p * 0.1) * 0.9).toFixed(1);
    }
  },
  {
    id: 5,
    title: "Step-Down Transformer",
    sub: "Voltage reduced for safe usage",
    icon: "🔌",
    energyType: "Secondary Magnetic Stepping",
    nominalVoltage: "12,470 Volts down to 120/240 Volts",
    description: "Local neighborhood sub-transformers receive distribution levels and magnetically scale voltage down further. High intensity electromagnetic induction step-down ratios make the AC waves perfectly safe for domestic, light commercial, and architectural use.",
    glowColor: "rgba(168, 85, 247, 0.95)", // Violet transformer step
    accentClass: "border-purple-500 bg-purple-950/20 text-purple-400",
    statName: "Local Secondary Step EMF",
    statUnit: "Volts (V)",
    getTelemetryVal: (progress, genFreq, wire, load) => {
      // Voltage drops slightly under high load
      const sag = (load / 100) * 4.2;
      return (240.8 - sag + Math.sin(progress * 0.2) * 0.4).toFixed(1);
    }
  },
  {
    id: 6,
    title: "Local Distribution Lines",
    sub: "Electricity distributed to homes",
    icon: "🪵",
    energyType: "Local Cable Feed Drifts",
    nominalVoltage: "120/240 Volts Single Phase",
    description: "Wooden utility poles or secure subterranean duct paths guide the final stepped-down voltage directly into residential areas. Electricity dances seamlessly between terminal neutrals and hot leads, ready to energize household circuitry on demand.",
    glowColor: "rgba(236, 72, 153, 0.95)", // Pink local flow
    accentClass: "border-pink-500 bg-pink-950/20 text-pink-400",
    statName: "Current Drift Through Utility Leads",
    statUnit: "Amperes (A RMS)",
    getTelemetryVal: (p, f, wire, load, switchOn) => {
      if (!switchOn) return "4.2"; // idle ambient leakage
      return (15.8 * (load / 100) + Math.sin(p * 0.2) * 0.3).toFixed(2);
    }
  },
  {
    id: 7,
    title: "Home Electrical Panel & Switch",
    sub: "Switch completes electrical circuit",
    icon: "🎚️",
    energyType: "Household Panel Conductor Path",
    nominalVoltage: "120 Volts (Line-to-Neutral)",
    description: "The service feeder lands on dual hot buses inside the residential circuit breaker box. When a user flips the wall switch ON, the metallic silver contacts touch physically, closing the gap in the hot wire line and forcing instant voltage alignment toward the bulb.",
    glowColor: "rgba(239, 68, 68, 0.95)", // Red hot terminal
    accentClass: "border-red-500 bg-red-950/20 text-red-400",
    statName: "Breaker Junction Safety Impedance",
    statUnit: "Ohms (Ω)",
    getTelemetryVal: (p, f, wire, load, switchOn) => {
      return switchOn ? "0.002" : "Infinity (Open Loop)";
    }
  },
  {
    id: 8,
    title: "House Wiring",
    sub: "Electricity delivered to lighting system",
    icon: "〰️",
    energyType: "Copper Conductor Electron Transfer",
    nominalVoltage: "120 Volts (Line-to-Neutral)",
    description: "Solid copper house conductor strands inside insulated Romex protective tubes carry electron drift waves deep into structural framing, routing the AC electrical force directly to the input terminals of the lighting module.",
    glowColor: "rgba(251, 191, 36, 0.95)", // Warm amber flow
    accentClass: "border-amber-400 bg-amber-950/20 text-amber-300",
    statName: "Sub-Conduit Wave Velocity",
    statUnit: "c % (Speed of light fraction)",
    getTelemetryVal: (p, f, wire, load, switchOn) => {
      if (!switchOn) return "0.0 %";
      return (82.4 + (wire * 0.05)).toFixed(1) + "%";
    }
  }
];

const KINETIC_QUIZ = [
  {
    id: 1,
    q: "Why is voltage stepped up to incredibly high potentials (e.g. 500 kV) for long-distance lines?",
    options: [
      "To prevent dangerous electrical shocks from escaping to clouds",
      "To decrease the current, drastically minimizing resistive heating (I²R losses) along wires",
      "To speed up chemical electrons, causing them to move at twice the speed of light",
      "To make the voltage low enough to prevent any local power outages"
    ],
    ans: 1,
    exp: "Correct! Heat loss in conductors is proportional to the square of current (I²R). Stepping up voltage reduces current for the same power, preventing massive kilowatt thermal wastage."
  },
  {
    id: 2,
    q: "What fundamental physics process enables the step-down utility transformers to modify voltage without contact?",
    options: [
      "Frictional physical energy rubbing inside transformer oil",
      "Gravitational deflection of heavy electrons inside the core",
      "Mutual electromagnetic induction across alternating magnetic fields",
      "Direct nuclear fusion of carbon elements in winding metals"
    ],
    ans: 2,
    exp: "Correct! The alternating current creates a changing magnetic flux in the steel core, inducing a corresponding safe voltage in the adjacent secondary coil winding."
  },
  {
    id: 3,
    q: "Why do transmission systems operate primarily using Alternating Current (AC) instead of Direct Current (DC) historically?",
    options: [
      "AC is easier to step up and down using simple, highly reliable transformers",
      "AC currents move physically faster through copper than standard lightspeed",
      "AC makes high-voltage wires completely cool and touch-safe",
      "AC energy does not require any home insulation layer"
    ],
    ans: 0,
    exp: "Correct! Historically, AC was adopted because transformers could easily and efficiently convert voltages to reduce line losses, whereas high-voltage solid-state DC conversion is complex."
  },
  {
    id: 4,
    q: "What role does the 'Switch' physically perform in a electrical circuit?",
    options: [
      "It absorbs extra electrons when the light gets too bright",
      "It alters the sound frequency of transmission lines",
      "It closes or opens a physical gap in the conductor to complete or disrupt the electron flow path",
      "It generates a tiny nuclear field to trigger secondary illumination steps"
    ],
    ans: 2,
    exp: "Correct! Flipping a switch physically bridges a metallic gap, allowing the electromotive force to distribute charge throughout the closed circuit loop."
  },
  {
    id: 5,
    q: "An LED bulb turns electricity into light through which physical mechanism?",
    options: [
      "Super-heating a tungsten filament to 3000° Kelvin to make it glow white hot",
      "Spontaneous combustion of gas particles in virtual vacuum chambers",
      "Electroluminescence as electrons recombine with holes, releasing photons of specific wavelengths",
      "Mechanical friction of copper atoms inside glass containers"
    ],
    ans: 2,
    exp: "Correct! LEDs work by electroluminescence in a semiconductor junction. This is much more efficient than incandescent bulbs, which waste 95% of input energy as heavy infra-red heat."
  }
];

export default function ElectricalWorkflowSimulator() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // Interactive Simulation Controls
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.5);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [activeStageId, setActiveStageId] = useState<number>(1);
  const [stageProgress, setStageProgress] = useState<number>(18);
  const [switchOn, setSwitchOn] = useState<boolean>(true);
  
  // STEM Parameters
  const [genFreq, setGenFreq] = useState<number>(60); // 45 to 75 Hz
  const [wireConductance, setWireConductance] = useState<number>(90); // 50 to 100%
  const [gridLoad, setGridLoad] = useState<number>(75); // 20 to 120%
  const [transformerPowerCoupling, setTransformerPowerCoupling] = useState<number>(98); // 80 to 100%
  const [ledEfficiency, setLedEfficiency] = useState<number>(85); // 40 to 100%
  
  // Tab control
  const [activePanelTab, setActivePanelTab] = useState<"telemetry" | "quiz" | "science">("telemetry");
  
  // Quiz states
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);

  // For tracking ticks
  const lastTimeRef = useRef<number>(0);
  const generatorRotAngle = useRef<number>(0);

  // Manual Stage Click
  const handleStageSelection = (id: number) => {
    setActiveStageId(id);
    setStageProgress(0);
    playGridSynth(300 + id * 50, "sine", 0.15, isMuted, 0.04);
  };

  // Toggle home wall switch
  const handleSwitchToggle = () => {
    setSwitchOn(prev => {
      const next = !prev;
      playSwitchSound(isMuted);
      return next;
    });
  };

  // Sound chime helper
  const triggerScienceBeep = () => {
    playGridSynth(440, "triangle", 0.25, isMuted, 0.04);
  };

  // Draw simulation on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;

    const animate = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const elapsed = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      // Handle pixel density
      const dpr = window.devicePixelRatio || 1;
      const cw = canvas.width / dpr;
      const ch = 400; // standard logical height

      // Deep dark sci-fi tech slate background
      ctx.fillStyle = "#0c0f16";
      ctx.fillRect(0, 0, cw, ch);

      // Simple grid pattern for engineering blue-print look
      ctx.strokeStyle = "rgba(255, 255, 255, 0.015)";
      ctx.lineWidth = 1;
      const gridSize = 25;
      for (let x = 0; x < cw; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, ch);
        ctx.stroke();
      }
      for (let y = 0; y < ch; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(cw, y);
        ctx.stroke();
      }

      // Timing and ticks
      const speedMultiplier = playbackSpeed * 0.75;
      if (isPlaying) {
        generatorRotAngle.current += (genFreq / 60) * 0.08 * speedMultiplier;
        
        setStageProgress((prev) => {
          // Automatic linear workflow scanning
          const next = prev + 0.3 * speedMultiplier;
          if (next >= 100) {
            setActiveStageId((prevId) => {
              if (prevId < 8) {
                return prevId + 1;
              } else {
                if (isLooping) return 1;
                setIsPlaying(false);
                return prevId;
              }
            });
            return 0; // reset progress
          }
          return next;
        });
      }

      // ----------------------------------------------------
      // DEFINING LOGICAL LAYOUT COORDS FOR CRITICAL ZONES
      // ----------------------------------------------------
      // LEFT POINT: Power Generation Station (Factory building & rotary rotor)
      const genX = cw * 0.08;
      const genY = ch * 0.52;
      
      // Stage 2: Step-up Transformer base
      const stepUpX = cw * 0.18;
      const stepUpY = ch * 0.54;

      // Stage 3-4 High Voltage Line Tower Coordinates
      const tower1X = cw * 0.28;
      const tower2X = cw * 0.40;
      const towerY = ch * 0.40;

      // Stage 4: Regional substation coordinates
      const subX = cw * 0.51;
      const subY = ch * 0.54;

      // Stage 5: Secondary Step-Down utility pole poles
      const distPoleX = cw * 0.63;
      const distPoleY = ch * 0.46;

      // Stage 7: Home breaker panel and physical wall switch
      const panelX = cw * 0.74;
      const panelY = ch * 0.55;

      // Stage 8: Internal Conduit Wiring paths
      const houseWiringX = cw * 0.82;
      
      // RIGHT POINT: Highly realistic structural LED bulb
      const bulbX = cw * 0.90;
      const bulbCenterY = ch * 0.52;

      // ----------------------------------------------------
      // POWER GENERATION (LEFT ZONE DRAWING) - STAGE 1
      // ----------------------------------------------------
      ctx.save();
      // Draw concrete base with shadows
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(genX - 45, genY + 30, 90, 25);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(genX - 45, genY + 30, 90, 25);

      // Power Station cooling towers outline
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.moveTo(genX - 40, genY + 30);
      ctx.lineTo(genX - 30, genY - 25);
      ctx.lineTo(genX - 10, genY - 25);
      ctx.lineTo(genX - 5, genY + 30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Plume of soft condenser moisture (animated)
      const moistureOffset = (timestamp * 0.05) % 30;
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      ctx.beginPath();
      ctx.arc(genX - 20, genY - 30 - moistureOffset, 8 + moistureOffset * 0.3, 0, Math.PI * 2);
      ctx.arc(genX - 15, genY - 45 - moistureOffset, 12, 0, Math.PI * 2);
      ctx.fill();

      // Generator building interior grid
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(genX + 2, genY - 12, 36, 42);
      ctx.strokeRect(genX + 2, genY - 12, 36, 42);

      // Continuously rotating turbine rotor magnet induction visual
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      const rotorRadius = 16;
      const rotorX = genX + 20;
      const rotorY = genY + 9;

      // Draw Stator boundary ring
      ctx.beginPath();
      ctx.arc(rotorX, rotorY, rotorRadius + 5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(71, 85, 105, 0.5)";
      ctx.stroke();

      // Three-phase field coils indicators with animated glowing sparks
      const coilsCount = 3;
      for (let i = 0; i < coilsCount; i++) {
        const coilAngle = (i * Math.PI * 2) / coilsCount;
        const coilX = rotorX + Math.cos(coilAngle) * (rotorRadius + 5);
        const coilY = rotorY + Math.sin(coilAngle) * (rotorRadius + 5);
        ctx.fillStyle = activeStageId >= 1 ? "#10b981" : "#475569";
        ctx.beginPath();
        ctx.arc(coilX, coilY, 3, 0, Math.PI * 2);
        ctx.fill();
        if (activeStageId >= 1 && isPlaying) {
          ctx.strokeStyle = "rgba(16, 185, 129, 0.4)";
          ctx.beginPath();
          ctx.arc(coilX, coilY, 5 + Math.sin(timestamp * 0.01 + i) * 3, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Draw spinning poles
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      const radialLineX1 = rotorX + Math.cos(generatorRotAngle.current) * rotorRadius;
      const radialLineY1 = rotorY + Math.sin(generatorRotAngle.current) * rotorRadius;
      const radialLineX2 = rotorX + Math.cos(generatorRotAngle.current + Math.PI) * rotorRadius;
      const radialLineY2 = rotorY + Math.sin(generatorRotAngle.current + Math.PI) * rotorRadius;
      ctx.moveTo(radialLineX1, radialLineY1);
      ctx.lineTo(radialLineX2, radialLineY2);
      ctx.stroke();

      // Core magnets
      ctx.fillStyle = "#ef4444"; // N Pole
      ctx.beginPath();
      ctx.arc(radialLineX1, radialLineY1, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#3b82f6"; // S Pole
      ctx.beginPath();
      ctx.arc(radialLineX2, radialLineY2, 4, 0, Math.PI * 2);
      ctx.fill();

      // Lab labels inside canvas for engineering mood
      ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
      ctx.font = "bold 9px monospace";
      ctx.fillText("TURBINE-GEN", genX - 35, genY + 50);
      ctx.fillStyle = "#10b981";
      ctx.fillText(`${(genFreq).toFixed(1)} Hz`, genX - 25, genY + 22);

      ctx.restore();

      // ----------------------------------------------------
      // STEP-UP TRANSFORMER (STAGE 2)
      // ----------------------------------------------------
      ctx.save();
      // Draw Transformer shell
      ctx.fillStyle = "#334155";
      ctx.fillRect(stepUpX - 18, stepUpY - 5, 36, 40);
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(stepUpX - 18, stepUpY - 5, 36, 40);

      // Cooling radiators ribs
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(stepUpX - 24, stepUpY + 5, 6, 20);
      ctx.strokeRect(stepUpX - 24, stepUpY + 5, 6, 20);
      ctx.fillRect(stepUpX + 18, stepUpY + 5, 6, 20);
      ctx.strokeRect(stepUpX + 18, stepUpY + 5, 6, 20);

      // Primary & Secondary Coils representation
      ctx.strokeStyle = "#ea580c"; // copper primary
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      // Draw a coiled spiral on the left inside transformer
      for (let cy = 0; cy < 25; cy += 4) {
        ctx.arc(stepUpX - 7, stepUpY + 5 + cy, 4, -Math.PI / 2, Math.PI / 2);
      }
      ctx.stroke();

      ctx.strokeStyle = "#38bdf8"; // high density secondary
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      // Tight thin spiral on the right
      for (let cy = 0; cy < 28; cy += 2.5) {
        ctx.arc(stepUpX + 7, stepUpY + 3 + cy, 4, -Math.PI / 2, Math.PI / 2);
      }
      ctx.stroke();

      // Winding magnetic coupling flux line simulation
      if (activeStageId >= 2) {
        ctx.strokeStyle = "rgba(59, 130, 246, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        const couplingFactor = (transformerPowerCoupling / 100);
        ctx.strokeRect(stepUpX - 10, stepUpY + 2, 20, 25);
        ctx.setLineDash([]);
      }

      ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
      ctx.font = "bold 9px monospace";
      ctx.fillText("STEP-UP", stepUpX - 18, stepUpY + 48);
      ctx.restore();

      // Wire connecting Gen Stator towards Step-Up
      ctx.strokeStyle = activeStageId >= 1 ? "rgba(16, 185, 129, 0.9)" : "#334155";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(rotorX + 5, rotorY);
      ctx.lineTo(stepUpX - 18, stepUpY + 15);
      ctx.stroke();

      // Moving charge pulses inside Stage 1 to 2 wire
      if (activeStageId >= 1 && isPlaying) {
        const segmentProgress = stageProgress / 100;
        const interpX = (rotorX + 5) + (stepUpX - 18 - (rotorX + 5)) * segmentProgress;
        const interpY = rotorY + (stepUpY + 15 - rotorY) * segmentProgress;
        ctx.fillStyle = "#34d399";
        ctx.beginPath();
        ctx.arc(interpX, interpY, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = "#10b981";
        ctx.shadowBlur = 6;
        ctx.fillText("13.8kV", interpX - 14, interpY - 7);
        ctx.shadowBlur = 0; // reset
      }

      // ----------------------------------------------------
      // HIGH-VOLTAGE TRANSMISSION TOWERS (STAGE 3)
      // ----------------------------------------------------
      ctx.save();
      const drawTower = (tx: number, ty: number, height: number) => {
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 1.5;
        // Base structure cross paths
        ctx.beginPath();
        ctx.moveTo(tx - 25, ty + 150);
        ctx.lineTo(tx + 25, ty + 150);
        ctx.lineTo(tx + 5, ty);
        ctx.lineTo(tx - 5, ty);
        ctx.closePath();
        ctx.stroke();

        // Inner support struts
        ctx.beginPath();
        ctx.moveTo(tx - 15, ty + 100);
        ctx.lineTo(tx + 15, ty + 100);
        ctx.moveTo(tx - 10, ty + 50);
        ctx.lineTo(tx + 10, ty + 50);
        ctx.moveTo(tx - 20, ty + 125);
        ctx.lineTo(tx + 10, ty + 50);
        ctx.moveTo(tx + 20, ty + 125);
        ctx.lineTo(tx - 10, ty + 50);
        ctx.stroke();

        // Cross arms for phase insulating glass discs links
        ctx.beginPath();
        ctx.moveTo(tx - 35, ty + 40);
        ctx.lineTo(tx + 35, ty + 40);
        ctx.moveTo(tx - 40, ty + 75);
        ctx.lineTo(tx + 40, ty + 75);
        ctx.stroke();

        // Glass insulator discs representations
        ctx.fillStyle = "rgba(6, 182, 212, 0.75)";
        ctx.fillRect(tx - 32, ty + 40, 4, 10);
        ctx.fillRect(tx + 28, ty + 40, 4, 10);
        ctx.fillRect(tx - 37, ty + 75, 4, 10);
        ctx.fillRect(tx + 33, ty + 75, 4, 10);
      };

      drawTower(tower1X, towerY, 140);
      drawTower(tower2X, towerY, 140);

      ctx.restore();

      // High voltage lines from Step-Up down to Tower 1 and Tower 2
      // Real AC line catenary curves! No static straight hard wires
      const drawCatenary = (x1: number, y1: number, x2: number, y2: number, active: boolean, color: string, thickness: number, offsetProgress = 0, label = "") => {
        ctx.beginPath();
        ctx.strokeStyle = active ? color : "rgba(30, 41, 59, 0.8)";
        ctx.lineWidth = thickness;
        
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2 + 15; // Catenary sag drop

        // Draw curve matching realistic electricity wires
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(midX, midY, x2, y2);
        ctx.stroke();

        // Draw shifting electrical carrier particles drifting inside
        if (active && isPlaying) {
          const t = ((stageProgress + offsetProgress) % 100) / 100;
          // De Casteljau's algorithm for quadratic curve point calculation
          const mtX = (1 - t) * x1 + t * midX;
          const mtY = (1 - t) * y1 + t * midY;
          const mbX = (1 - t) * midX + t * x2;
          const mbY = (1 - t) * midY + t * y2;
          
          const rx = (1 - t) * mtX + t * mbX;
          const ry = (1 - t) * mtY + t * mbY;

          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(rx, ry, thickness + 1.8, 0, Math.PI * 2);
          ctx.fill();
          
          if (label) {
            ctx.fillStyle = "#818cf8";
            ctx.font = "bold 8px monospace";
            ctx.fillText(label, rx - 10, ry - 7);
          }
        }
      };

      // String line from Step-Up secondary terminal up to Tower 1 upper insulator
      const isTransmissionActive = activeStageId >= 2;
      drawCatenary(stepUpX + 16, stepUpY + 12, tower1X - 30, towerY + 45, isTransmissionActive, "#3b82f6", 2, 0, "500kV");
      
      // Wire spans across long distance (Tower 1 to Tower 2) - Critical visualization of high voltage lines
      const pathLineActive = activeStageId >= 3;
      drawCatenary(tower1X - 30, towerY + 45, tower2X - 30, towerY + 45, pathLineActive, "#06b6d4", 1.8, 0, "");
      drawCatenary(tower1X + 30, towerY + 45, tower2X + 30, towerY + 45, pathLineActive, "#06b6d4", 1.8, 30, "");
      drawCatenary(tower1X - 35, towerY + 80, tower2X - 35, towerY + 80, pathLineActive, "#06b6d4", 1.8, 60, "");

      // ----------------------------------------------------
      // GRID SUBSTATION (STAGE 4 ENVIRONMENTAL VIEW)
      // ----------------------------------------------------
      ctx.save();
      // Wire from Tower 2 into substation gateway bus bar
      const isSubstationInputActive = activeStageId >= 4;
      drawCatenary(tower2X + 30, towerY + 45, subX - 25, subY + 5, isSubstationInputActive, "#f59e0b", 2, 0, "115kV");

      // Draw Substation base footprint
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(subX - 30, subY + 28, 60, 20);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1;
      ctx.strokeRect(subX - 30, subY + 28, 60, 20);

      // Substation Transformers, heavy switchgears, and lightning arrestors
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(subX - 22, subY + 5, 14, 23);
      ctx.strokeRect(subX - 22, subY + 5, 14, 23);
      ctx.fillRect(subX + 8, subY + 5, 14, 23);
      ctx.strokeRect(subX + 8, subY + 5, 14, 23);

      // Transformer active fan or ventilation
      ctx.strokeStyle = "#334155";
      ctx.beginPath();
      ctx.arc(subX - 15, subY + 16, 4, 0, Math.PI * 2);
      ctx.stroke();

      // Telemetry digital meter bar
      ctx.fillStyle = "#020617";
      ctx.fillRect(subX - 5, subY + 5, 10, 15);
      if (activeStageId >= 4) {
        ctx.fillStyle = "#eab308";
        const gridGlow = 2 + Math.abs(Math.sin(timestamp * 0.005) * 8);
        ctx.fillRect(subX - 4, subY + 6, 8, gridGlow);
      }

      ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
      ctx.font = "bold 9px monospace";
      ctx.fillText("SUBSTATION", subX - 26, subY + 45);
      ctx.restore();

      // ----------------------------------------------------
      // STAGE 5: LOCAL STEP-DOWN TRANSFORMER (ON LOCAL WOOD POLE)
      // ----------------------------------------------------
      ctx.save();
      // Wire from Substation down into Pole Transformer
      const isStepDownInputActive = activeStageId >= 4;
      drawCatenary(subX + 22, subY + 15, distPoleX - 2, distPoleY - 120 + 20, isStepDownInputActive, "#a855f7", 1.8, 10, "12.4kV");

      // Draw neighborhood utility pole
      ctx.strokeStyle = "#5c4033"; // Brown wood
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(distPoleX, distPoleY - 120);
      ctx.lineTo(distPoleX, distPoleY + 120);
      ctx.stroke();

      // High voltage cross arm
      ctx.strokeStyle = "#4a3525";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(distPoleX - 20, distPoleY - 105);
      ctx.lineTo(distPoleX + 20, distPoleY - 105);
      ctx.stroke();

      // Local Cylindrical step-down Transformer hung on wooden pole
      ctx.fillStyle = "#64748b"; // Metal cylinder
      ctx.beginPath();
      ctx.roundRect(distPoleX + 4, distPoleY - 95, 14, 25, 3);
      ctx.fill();
      ctx.strokeStyle = "#94a3b8";
      ctx.stroke();

      // Power connections to local residence lines
      ctx.fillStyle = "#334155";
      ctx.fillRect(distPoleX + 7, distPoleY - 98, 8, 3);

      ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
      ctx.font = "bold 9px monospace";
      ctx.fillText("STEP-DOWN", distPoleX - 25, distPoleY + 130);
      ctx.restore();

      // ----------------------------------------------------
      // STAGE 6: LOCAL NEIGHBORHOOD DISTRIBUTION LINES
      // ----------------------------------------------------
      // From cylindrical pole transformer down to house circuit terminal
      const isLocalDistributionActive = activeStageId >= 5;
      drawCatenary(distPoleX + 11, distPoleY - 73, panelX - 10, panelY - 55, isLocalDistributionActive, "#ec4899", 1.6, 20, "240V");

      // ----------------------------------------------------
      // STAGE 7: HOME BREAKER PANEL & WALL SWITCH
      // ----------------------------------------------------
      ctx.save();
      // Draw transparent overlay representing the residential walls
      ctx.fillStyle = "rgba(15, 23, 42, 0.65)";
      ctx.fillRect(panelX - 18, panelY - 70, cw * 0.28, 140);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.strokeRect(panelX - 18, panelY - 70, cw * 0.28, 140);

      // Label "SWEET HOME"
      ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
      ctx.font = "bold 8.5px monospace";
      ctx.fillText("RESIDENCE WIRING BACKBONE", panelX - 10, panelY - 58);

      // Main Breaker Panel outline
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(panelX - 5, panelY - 25, 22, 50);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(panelX - 5, panelY - 25, 22, 50);

      // Breaker slots
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(panelX - 2, panelY - 20, 16, 8);
      ctx.fillRect(panelX - 2, panelY - 8, 16, 8);

      // Active switch contacts (the wall switch)
      const switchContactX = panelX + 38;
      const switchContactY = panelY - 10;
      
      // Draw Switch Plate
      ctx.fillStyle = "#020617";
      ctx.fillRect(switchContactX - 10, switchContactY - 18, 20, 36);
      ctx.strokeStyle = "#334155";
      ctx.strokeRect(switchContactX - 10, switchContactY - 18, 20, 36);

      // Interactive Toggle lever representing physical action of completed circuit
      ctx.lineWidth = 3;
      if (switchOn) {
        // Lever UP (Closed Circuit)
        ctx.strokeStyle = "#ef4444"; // Warning circuit hot
        ctx.beginPath();
        ctx.moveTo(switchContactX, switchContactY);
        ctx.lineTo(switchContactX, switchContactY - 11);
        ctx.stroke();

        ctx.fillStyle = "#22c55e"; // indicator light
        ctx.beginPath();
        ctx.arc(switchContactX, switchContactY + 10, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Lever DOWN (Open Circuit - Gap)
        ctx.strokeStyle = "#475569";
        ctx.beginPath();
        ctx.moveTo(switchContactX, switchContactY);
        ctx.lineTo(switchContactX - 5, switchContactY + 11);
        ctx.stroke();

        ctx.fillStyle = "#ef4444"; // open red light
        ctx.beginPath();
        ctx.arc(switchContactX, switchContactY - 10, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
      ctx.font = "bold 8.5px monospace";
      ctx.fillText("SWITCH", switchContactX - 16, switchContactY + 28);
      ctx.restore();

      // Connection from panel bus bar to switch
      const isPathToSwitchActive = activeStageId >= 6;
      ctx.strokeStyle = isPathToSwitchActive ? "#ef4444" : "#1e293b";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(panelX + 17, panelY);
      ctx.lineTo(switchContactX - 10, switchContactY);
      ctx.stroke();

      // ----------------------------------------------------
      // STAGE 8: HOUSE CONDUIT WIRING
      // ----------------------------------------------------
      // Copper wire routing from switch contact to the glass bulb base
      // This is actual internal household wires
      const isHouseWiringActive = activeStageId >= 7 && switchOn;
      ctx.strokeStyle = isHouseWiringActive ? "#fbfb24" : "rgba(30, 41, 59, 1)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(switchContactX + 10, switchContactY);
      ctx.bezierCurveTo(
        houseWiringX, switchContactY,
        houseWiringX, bulbCenterY - 1,
        bulbX - 25, bulbCenterY
      );
      ctx.stroke();

      // Moving charge visual specifically for residential house wiring
      if (isHouseWiringActive && isPlaying) {
        const t = (stageProgress % 100) / 100;
        
        // Find bezier coordinate at parameter t
        const p0x = switchContactX + 10;
        const p0y = switchContactY;
        const p1x = houseWiringX;
        const p1y = switchContactY;
        const p2x = houseWiringX;
        const p2y = bulbCenterY - 1;
        const p3x = bulbX - 25;
        const p3y = bulbCenterY;

        const cx3 = (1 - t) ** 3 * p0x + 3 * (1 - t) ** 2 * t * p1x + 3 * (1 - t) * t ** 2 * p2x + t ** 3 * p3x;
        const cy3 = (1 - t) ** 3 * p0y + 3 * (1 - t) ** 2 * t * p1y + 3 * (1 - t) * t ** 2 * p2y + t ** 3 * p3y;

        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(cx3, cy3, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = "#fbfb24";
        ctx.shadowBlur = 4;
        ctx.font = "8px monospace";
        ctx.fillText("120V", cx3 - 10, cy3 - 8);
        ctx.shadowBlur = 0;
      }

      // Neutral return path wire (essential for closed electricity loop)
      ctx.strokeStyle = activeStageId >= 4 ? "#1e293b" : "rgba(15, 23, 42, 0.4)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(bulbX - 10, bulbCenterY + 16);
      ctx.lineTo(panelX + 4, panelY + 25);
      ctx.stroke();

      // ----------------------------------------------------
      // FINAL STAGE: LIGHT BULB (RIGHT ZONE)
      // ----------------------------------------------------
      ctx.save();
      // Draw modern socket base thread
      ctx.fillStyle = "#64748b"; // metallic socket base
      ctx.fillRect(bulbX - 16, bulbCenterY, 32, 10);
      ctx.fillStyle = "#475569";
      ctx.fillRect(bulbX - 12, bulbCenterY + 10, 24, 6);
      ctx.fillStyle = "#334155";
      ctx.fillRect(bulbX - 8, bulbCenterY + 16, 16, 3);

      // Gold brass base terminal connector
      ctx.fillStyle = "#d97706";
      ctx.fillRect(bulbX - 4, bulbCenterY + 19, 8, 2.5);

      // Glass bulb shell coordinates
      const glassRad = 24;
      const bulbCoreX = bulbX;
      const bulbCoreY = bulbCenterY - 20;

      // Draw Transparent glass shape
      ctx.fillStyle = "rgba(15, 23, 42, 0.5)";
      ctx.beginPath();
      ctx.arc(bulbCoreX, bulbCoreY, glassRad, Math.PI * 0.15, Math.PI * 0.85, true);
      ctx.lineTo(bulbX - 16, bulbCenterY);
      ctx.lineTo(bulbX + 16, bulbCenterY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Internal metal support leads (anode and cathode leads inside LED substrate)
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(bulbCoreX - 7, bulbCenterY);
      ctx.lineTo(bulbCoreX - 7, bulbCoreY - 4);
      ctx.moveTo(bulbCoreX + 7, bulbCenterY);
      ctx.lineTo(bulbCoreX + 7, bulbCoreY - 4);
      ctx.stroke();

      // Semiconductor aluminum micro-substrate platform
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(bulbCoreX - 13, bulbCoreY - 4, 26, 4);
      ctx.strokeStyle = "#475569";
      ctx.strokeRect(bulbCoreX - 13, bulbCoreY - 4, 26, 4);

      // Solid state LED chip structure (transparent yellow phosphor dome)
      ctx.fillStyle = "#eab308";
      ctx.beginPath();
      ctx.arc(bulbCoreX, bulbCoreY - 5, 4, Math.PI, 0);
      ctx.closePath();
      ctx.fill();

      // Light output rules: Calculate gradual illumination scale
      // Power reaches bulb only if all stages prior to it are energized, AND the home panel switch is fully closed!
      const bulbActivated = activeStageId >= 8 && switchOn;
      let targetBrightness = 0; // 0.0 to 1.0 scale
      
      if (bulbActivated) {
        // Base brightness ramps up smoothly based on active step progress
        const ramp = stageProgress / 100;
        const lossFactor = (wireConductance / 100) * (transformerPowerCoupling / 100);
        const efficiencyScale = (ledEfficiency / 100);
        targetBrightness = Math.min(1.0, ramp * lossFactor * efficiencyScale);
      } else if (activeStageId < 8 && activeStageId >= 1) {
        targetBrightness = 0; // completely un-energized
      }

      // --- ADVANCED ILLUMINATION (POINT LIGHT SIMULATION) ---
      // Behave like a real point light source per user constraints!
      // No visible light beams, lasers, glowing rays or arrows structure.
      // Ambient gradient spreads naturally and illuminates nearby surfaces.
      if (targetBrightness > 0.01) {
        ctx.save();
        
        // Dynamic Radial Gradient modeling exact point light formula: 1/d^2 glow factor
        const glowMaxRadius = 240 * targetBrightness;
        const pointLightGrad = ctx.createRadialGradient(
          bulbCoreX, bulbCoreY - 5, 2,        // Light source center origin
          bulbCoreX, bulbCoreY - 5, glowMaxRadius // Outer boundary
        );

        // Natural warm golden ambient falloff
        const baseColorOpacity = 0.58 * targetBrightness;
        pointLightGrad.addColorStop(0, `rgba(253, 224, 71, ${baseColorOpacity})`);
        pointLightGrad.addColorStop(0.18, `rgba(234, 179, 8, ${baseColorOpacity * 0.42})`);
        pointLightGrad.addColorStop(0.44, `rgba(234, 179, 8, ${baseColorOpacity * 0.12})`);
        pointLightGrad.addColorStop(0.80, `rgba(234, 179, 8, ${baseColorOpacity * 0.02})`);
        pointLightGrad.addColorStop(1, "rgba(234, 179, 8, 0)");

        // Composite underneath other layers so it feels like natural ambient illumination
        ctx.globalCompositeOperation = "screen";
        ctx.fillStyle = pointLightGrad;
        ctx.beginPath();
        ctx.arc(bulbCoreX, bulbCoreY - 5, glowMaxRadius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();

        // Illuminate the LED chip directly with high-intensity bloom effect
        ctx.save();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(bulbCoreX, bulbCoreY - 5, 3 + targetBrightness * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = "#eab308";
        ctx.shadowBlur = 15;
        ctx.strokeStyle = "rgba(253, 224, 71, 0.9)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();

        // Subtle reflection glare line on glass
        ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(bulbCoreX, bulbCoreY, glassRad - 3, -Math.PI * 0.6, -Math.PI * 0.3);
        ctx.stroke();
      }

      ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
      ctx.font = "bold 9px monospace";
      ctx.fillText("LED UNIT", bulbX - 22, bulbCenterY + 35);
      
      // Real-time lumen feedback overlay
      if (targetBrightness > 0.05) {
        ctx.fillStyle = "#fef08a";
        ctx.font = "bold 10px monospace";
        ctx.fillText(`${Math.round(targetBrightness * 1200 * (ledEfficiency / 100))} Lumens`, bulbX - 35, bulbCenterY - 52);
      }

      ctx.restore();

      // ----------------------------------------------------
      // STAGES CONNECTOR DOT LINE ON BOTTOM OF CANVAS
      // ----------------------------------------------------
      ctx.save();
      const dotLineY = ch - 22;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.07)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(30, dotLineY);
      ctx.lineTo(cw - 30, dotLineY);
      ctx.stroke();

      // Draw small indicators corresponding to the 8 stages
      GRID_STAGES.forEach((stage) => {
        const fraction = (stage.id - 1) / 7;
        const dotX = 40 + fraction * (cw - 80);
        
        const isCurrent = activeStageId === stage.id;
        const isPassed = activeStageId > stage.id;
        
        // Draw glow aura
        if (isCurrent) {
          ctx.beginPath();
          ctx.arc(dotX, dotLineY, 10, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(59, 130, 246, 0.15)";
          ctx.fill();
          ctx.strokeStyle = "rgba(59, 130, 246, 0.5)";
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(dotX, dotLineY, 5, 0, Math.PI * 2);
        ctx.fillStyle = isCurrent 
          ? "#3b82f6" 
          : isPassed 
            ? "#10b981" 
            : "#1e293b";
        ctx.fill();
        ctx.strokeStyle = "#020617";
        ctx.lineWidth = 1;
        ctx.stroke();

        // Stage number
        ctx.fillStyle = isCurrent ? "#ffffff" : "#64748b";
        ctx.font = "bold 8px monospace";
        ctx.fillText(stage.id.toString(), dotX - 2.5, dotLineY + 2.5);

        // Stage title underneath
        ctx.fillStyle = isCurrent ? "#3b82f6" : "rgba(255, 255, 255, 0.2)";
        ctx.font = "8px sans-serif";
        ctx.fillText(stage.icon, dotX - 5, dotLineY - 12);
      });
      ctx.restore();

      // Canvas trigger sound hum when values shift
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isPlaying, playbackSpeed, isLooping, activeStageId, stageProgress, switchOn, genFreq, wireConductance, gridLoad, transformerPowerCoupling, ledEfficiency]);

  // Handle Answers for educational check
  const checkAnswer = (selected: number) => {
    setSelectedAns(selected);
    setShowExplanation(true);
    if (selected === KINETIC_QUIZ[quizIndex].ans) {
      setQuizScore(prev => prev + 1);
      playGridSynth(650, "sine", 0.2, isMuted, 0.05);
    } else {
      playGridSynth(250, "sawtooth", 0.35, isMuted, 0.04);
    }
  };

  const handleNextQuiz = () => {
    setSelectedAns(null);
    setShowExplanation(false);
    if (quizIndex < KINETIC_QUIZ.length - 1) {
      setQuizIndex(prev => prev + 1);
    } else {
      setQuizCompleted(true);
    }
  };

  const resetQuiz = () => {
    setQuizIndex(0);
    setSelectedAns(null);
    setShowExplanation(false);
    setQuizScore(0);
    setQuizCompleted(false);
  };

  const currentStage = GRID_STAGES[activeStageId - 1];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl relative overflow-hidden text-slate-100">
      
      {/* Absolute Tech Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-slate-800 pb-5 mb-5 gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-3.5 bg-yellow-500/10 rounded-2xl border border-yellow-500/20 text-yellow-500 shadow-md">
            <Zap className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-widest text-slate-400 font-bold font-mono">COMPLETE WORKFLOW ENGINE</span>
            <h1 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
              Electrical Grid to Light Converters
            </h1>
          </div>
        </div>

        {/* Action Controls Panel */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 border cursor-pointer ${
              isPlaying 
                ? "bg-slate-800 text-yellow-400 border-slate-700 hover:bg-slate-750" 
                : "bg-yellow-500 text-slate-950 border-yellow-400 hover:bg-yellow-400"
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4 fill-current" />
                <span>Pause Grid</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Energize Loop</span>
              </>
            )}
          </button>

          <button
            onClick={() => {
              setStageProgress(0);
              setActiveStageId(1);
              setIsPlaying(true);
              triggerScienceBeep();
            }}
            title="Reset system workflow"
            className="p-2.5 bg-slate-800 rounded-xl hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <div className="h-6 w-[1px] bg-slate-800 hidden sm:block" />

          {/* Speed Modifier tabs */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            {["0.5x", "1.0x", "2.0x"].map((spd) => {
              const speedVal = parseFloat(spd);
              const isSelected = playbackSpeed === speedVal;
              return (
                <button
                  key={spd}
                  onClick={() => setPlaybackSpeed(speedVal)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer ${
                    isSelected ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {spd}
                </button>
              );
            })}
          </div>

          {/* Sound Synthesizer toggle */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            title={isMuted ? "Unmute Audio" : "Mute Audio"}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
              isMuted 
                ? "bg-slate-950 border-slate-900 text-slate-400" 
                : "bg-slate-800 border-slate-700 text-slate-200"
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Auto Loop Toggle */}
          <button
            onClick={() => setIsLooping(!isLooping)}
            title={isLooping ? "Auto Loop: ON" : "Auto Loop: OFF"}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center space-x-1.5 ${
              isLooping 
                ? "bg-slate-800 border-slate-700 text-cyan-400" 
                : "bg-slate-950 border-slate-900 text-slate-400"
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${isLooping && isPlaying ? "animate-spin" : ""}`} />
            <span className="text-[11px] font-mono font-bold hidden sm:inline">
              {isLooping ? "AUTO LOOP: ON" : "AUTO LOOP: OFF"}
            </span>
          </button>
        </div>
      </div>

      {/* Main Grid View Layout on top */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-6">
        
        {/* Simulation Canvas Container */}
        <div className="lg:col-span-8 flex flex-col bg-slate-950 border border-slate-800 rounded-2xl relative min-h-[420px]">
          
          {/* Header metadata bar */}
          <div className="flex items-center justify-between px-4 py-3 bg-slate-950/90 border-b border-slate-800/80 rounded-t-2xl z-20">
            <div className="flex items-center space-x-2 text-xs font-mono">
              <span className="flex h-2 w-2 relative">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isPlaying ? "bg-emerald-500" : "bg-red-500"}`} />
                <span className={`relative inline-flex rounded-full h-2 w-2 ${isPlaying ? "bg-emerald-500" : "bg-red-500"}`} />
              </span>
              <span className="text-slate-400 text-[10px] uppercase tracking-wider">Alternating Current Phase</span>
              <span className="text-emerald-400 font-bold">LIVE (60Hz Sinusoid)</span>
            </div>

            <div className="flex items-center space-x-3 text-xs">
              <div className="text-slate-400 text-[11px] uppercase tracking-wider font-mono">
                Current State: <span className="text-white font-bold">{currentStage.title}</span>
              </div>
            </div>
          </div>

          {/* Canvas Component */}
          <div className="relative flex-1">
            <canvas
              ref={canvasRef}
              width={820}
              height={400}
              className="w-full h-[400px] block cursor-pointer"
              onClick={(e) => {
                // Determine stage coordinate click map
                const canvas = canvasRef.current;
                if (!canvas) return;
                const rect = canvas.getBoundingClientRect();
                const scaleX = canvas.width / rect.width;
                const clickX = (e.clientX - rect.left) * scaleX;
                const logicalWidth = canvas.width / (window.devicePixelRatio || 1);
                
                // Switch button zone checking
                const switchLogicalX = logicalWidth * 0.74 + 38;
                const clickLogicalX = clickX / (window.devicePixelRatio || 1);
                
                // Toggle home switch on direct click of the switch zone coordinates
                if (Math.abs(clickLogicalX - switchLogicalX) < 25) {
                  handleSwitchToggle();
                  return;
                }

                // Stage bottom indicators click map
                GRID_STAGES.forEach((stage) => {
                  const fraction = (stage.id - 1) / 7;
                  const dotX = 40 + fraction * (logicalWidth - 80);
                  if (Math.abs(clickLogicalX - dotX) < 18) {
                    handleStageSelection(stage.id);
                  }
                });
              }}
            />

            {/* Float HUD of interactive indicators */}
            <div className="absolute top-14 left-4 p-3 rounded-xl bg-slate-900/90 border border-slate-800/80 backdrop-blur-md max-w-[200px] z-10 pointer-events-none">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-mono font-bold mb-1.5">INTEGRATED METRICS</div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Volts Transmitted</span>
                  <span className="text-blue-400 font-mono">500,000 V</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Home Breaker</span>
                  <span className={`${switchOn ? "text-emerald-400" : "text-rose-400"} font-bold`}>
                    {switchOn ? "CLOSED (ON)" : "OPEN (OFF)"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Line Loss Factor</span>
                  <span className="text-amber-500 font-mono">
                    {((100 - wireConductance) / 10).toFixed(1)}% / mile
                  </span>
                </div>
              </div>
            </div>

            {/* Quick action helper overlay for home switch */}
            <div className="absolute bottom-16 right-4 flex items-center space-x-2 z-15">
              <button
                onClick={handleSwitchToggle}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold shadow-lg transition-transform hover:scale-105 cursor-pointer flex items-center space-x-1.5 ${
                  switchOn 
                    ? "bg-red-500/20 text-red-400 border border-red-500/40" 
                    : "bg-emerald-500 text-slate-950 font-extrabold border border-emerald-400"
                }`}
              >
                <span>Flipped Breaker [Toggle]:</span>
                <span className="uppercase underline font-bold">{switchOn ? "Breaker ON" : "Breaker OFF"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Informational & Science Console Panel (Right portion) */}
        <div className="lg:col-span-4 flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden min-h-[420px]">
          
          {/* Internal Tab Selector */}
          <div className="grid grid-cols-3 bg-slate-950 border-b border-slate-800">
            <button
              onClick={() => { setActivePanelTab("telemetry"); triggerScienceBeep(); }}
              className={`py-3 text-xs font-semibold tracking-wider uppercase transition-all border-b-2 cursor-pointer ${
                activePanelTab === "telemetry" 
                  ? "text-blue-400 border-blue-400 bg-slate-900" 
                  : "text-slate-400 border-transparent hover:text-white"
              }`}
            >
              📊 Telemetry
            </button>
            <button
              onClick={() => { setActivePanelTab("science"); triggerScienceBeep(); }}
              className={`py-3 text-xs font-semibold tracking-wider uppercase transition-all border-b-2 cursor-pointer ${
                activePanelTab === "science" 
                  ? "text-purple-400 border-purple-400 bg-slate-900" 
                  : "text-slate-400 border-transparent hover:text-white"
              }`}
            >
              📚 STEM Science
            </button>
            <button
              onClick={() => { setActivePanelTab("quiz"); triggerScienceBeep(); }}
              className={`py-3 text-xs font-semibold tracking-wider uppercase transition-all border-b-2 cursor-pointer ${
                activePanelTab === "quiz" 
                  ? "text-pink-400 border-pink-400 bg-slate-900" 
                  : "text-slate-400 border-transparent hover:text-white"
              }`}
            >
              🧠 Challenge
            </button>
          </div>

          <div className="p-4 sm:p-5 flex-1 flex flex-col overflow-y-auto">
            <AnimatePresence mode="wait">
              
              {/* TAB 1: Live telemetry calculations */}
              {activePanelTab === "telemetry" && (
                <motion.div
                  key="tel-tab"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="space-y-4 flex flex-col h-full"
                >
                  <div className={`p-4 rounded-xl border ${currentStage.accentClass} transition-colors flex items-start space-x-3`}>
                    <span className="text-3xl">{currentStage.icon}</span>
                    <div>
                      <span className="text-[10px] tracking-widest font-mono uppercase bg-black/40 px-2 py-0.5 rounded text-white font-bold">
                        Stage {activeStageId} Overview
                      </span>
                      <h4 className="font-extrabold text-sm mt-1">{currentStage.title}</h4>
                      <p className="text-[11px] text-slate-350 leading-relaxed mt-1">{currentStage.sub}</p>
                    </div>
                  </div>

                  {/* Operational parameters output */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                    <div className="text-[11px] font-mono tracking-wider text-slate-400/80 font-bold border-b border-slate-800 pb-2 flex items-center justify-between">
                      <span>STOPSIGN TELEMETRY FEED</span>
                      <span className="text-yellow-500 animate-pulse">● AC FEED</span>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400 text-[11px]">Primary Converter Potential</span>
                        <span className="font-mono text-white text-[11px] bg-slate-900 px-2 py-1 rounded">
                          {currentStage.nominalVoltage}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400 text-[11px]">Energy Carrier Profile</span>
                        <span className="font-mono text-indigo-400 text-[11.5px] truncate max-w-[170px] text-right" title={currentStage.energyType}>
                          {currentStage.energyType}
                        </span>
                      </div>

                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400 text-[11px]">{currentStage.statName}</span>
                        <span className="font-mono text-emerald-400 text-xs font-bold bg-slate-900 px-2 py-1 rounded">
                          {currentStage.getTelemetryVal(stageProgress, genFreq, wireConductance, gridLoad, switchOn)} {currentStage.statUnit}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stage-level narrative details */}
                  <div className="flex-1 text-[11.5px] text-slate-300 leading-relaxed bg-slate-800/20 p-3 rounded-lg border border-slate-800/40">
                    <div className="flex items-center space-x-1 mb-1 font-semibold text-slate-200">
                      <Info className="w-3.5 h-3.5 text-blue-400" />
                      <span>How Grid-Step {activeStageId} Works:</span>
                    </div>
                    {currentStage.description}
                  </div>

                  <div className="text-[10px] text-slate-500 text-center font-mono py-1">
                    Telemetry automatically steps with the linear phase scan.
                  </div>
                </motion.div>
              )}

              {/* TAB 2: Detailed scientific definitions */}
              {activePanelTab === "science" && (
                <motion.div
                  key="sci-tab"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="space-y-4 text-xs"
                >
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                    <h4 className="font-bold text-white mb-2 flex items-center space-x-1.5 font-mono text-[11.5px] text-blue-400">
                      <span>Formula Desk</span>
                    </h4>
                    <p className="text-slate-350 text-[11px] leading-relaxed">
                      Conductor Joule Heating formula:
                    </p>
                    <div className="bg-slate-900 p-2 my-2 rounded text-center font-mono text-xs text-yellow-400 font-extrabold">
                      P_loss = I² × R
                    </div>
                    <p className="text-slate-350 text-[11px] leading-relaxed">
                      By stepping voltage up by a factor of <span className="text-white font-bold">10</span>, current is reduced by <span className="text-white font-bold">1/10</span>, lowering resistance heat losses to a staggering <span className="text-white font-bold">1/100 (1%)</span>!
                    </p>
                  </div>

                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                    <h4 className="font-bold text-white mb-2 flex items-center space-x-1.5 font-mono text-[11.5px] text-purple-400">
                      <span>Three-Phase Alternating Cycles</span>
                    </h4>
                    <p className="text-slate-350 text-[11px] leading-relaxed">
                      Generators use three overlapping coils rotated at 120° offsets, sending 3 alternating voltage waves down separate conductors. This ensures the mechanical torque remains balanced on the generator shaft at all times.
                    </p>
                  </div>

                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                    <h4 className="font-bold text-white mb-1.5 flex items-center space-x-1.5 font-mono text-[11.5px] text-emerald-400">
                      <span>The Safe Return Circuit</span>
                    </h4>
                    <p className="text-slate-355 text-[11px] leading-relaxed">
                      Electricity must ALWAYS travel in a closed physical loop. When your hand flips the wall switch, you physical close the circuit path. Current moves through the LED junctions and retreats safely back through the neutral ground wire.
                    </p>
                  </div>
                </motion.div>
              )}

              {/* TAB 3: Interactive STEM quiz */}
              {activePanelTab === "quiz" && (
                <motion.div
                  key="quiz-tab"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="space-y-3"
                >
                  {!quizCompleted ? (
                    <>
                      <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                        <span>Challenge Mode</span>
                        <span>Q {quizIndex + 1} of {KINETIC_QUIZ.length}</span>
                      </div>

                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-bold leading-relaxed text-white">
                        {KINETIC_QUIZ[quizIndex].q}
                      </div>

                      <div className="space-y-1.5">
                        {KINETIC_QUIZ[quizIndex].options.map((opt, oi) => {
                          const isSelected = selectedAns === oi;
                          const isCorrect = oi === KINETIC_QUIZ[quizIndex].ans;
                          
                          let btnClass = "bg-slate-950 border-slate-800 hover:bg-slate-800 text-slate-300";
                          if (selectedAns !== null) {
                            if (isSelected) {
                              btnClass = isCorrect 
                                ? "bg-emerald-500/10 border-emerald-500 text-emerald-400 font-extrabold" 
                                : "bg-rose-500/10 border-rose-500 text-rose-400";
                            } else if (isCorrect) {
                              btnClass = "bg-emerald-500/10 border-emerald-500 text-emerald-400";
                            }
                          }

                          return (
                            <button
                              key={oi}
                              disabled={selectedAns !== null}
                              onClick={() => checkAnswer(oi)}
                              className={`w-full text-left p-2.5 rounded-lg border text-[11px] transition-all cursor-pointer ${btnClass}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {showExplanation && (
                        <div className="mt-3 text-[10.5px] leading-relaxed text-slate-350 bg-slate-950 p-2.5 rounded-lg border border-slate-800 font-mono">
                          {KINETIC_QUIZ[quizIndex].exp}
                        </div>
                      )}

                      {selectedAns !== null && (
                        <button
                          onClick={handleNextQuiz}
                          className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg transition-transform hover:scale-101 cursor-pointer flex justify-center items-center space-x-1 mt-2"
                        >
                          <span>{quizIndex < KINETIC_QUIZ.length - 1 ? "Next Challenge" : "Check Score"}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-6 space-y-4">
                      <div className="inline-flex p-3 bg-indigo-500/10 rounded-full border border-indigo-500/20 text-indigo-400">
                        <Sparkles className="w-10 h-10 animate-spin-slow" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-white text-lg">Challenge Complete!</h4>
                        <p className="text-xs text-slate-400 mt-1">Your grid telemetry knowledge is incredible!</p>
                      </div>

                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                        <div className="text-xs text-slate-400">Score Achieved</div>
                        <div className="text-3xl font-extrabold text-emerald-400 font-mono mt-1">
                          {quizScore} / {KINETIC_QUIZ.length}
                        </div>
                      </div>

                      <button
                        onClick={resetQuiz}
                        className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-lg transition-transform hover:scale-102 cursor-pointer flex justify-center items-center space-x-1.5 mx-auto"
                      >
                        <RefreshCw className="w-4 h-4" />
                        <span>Restart Challenge</span>
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* STEM Parameter Fine Tuning Desk */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5">
        <div className="flex items-center space-x-2 mb-4">
          <Sliders className="w-4.5 h-4.5 text-yellow-500 animate-spin-slow" />
          <h3 className="font-extrabold text-sm text-white uppercase tracking-wider font-mono">
            Grid STEM Parameters Tuning Desk
          </h3>
          <span className="text-[10px] text-slate-500 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
            Adjust grid factors to visualize line drop and lumens efficiency
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
          
          {/* SLIDER 1 */}
          <div className="space-y-1.5 p-3 rounded-xl bg-slate-900 border border-slate-800/60">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-slate-400">Generator Freq</span>
              <span className="text-emerald-400 font-bold">{genFreq} Hz</span>
            </div>
            <input
              type="range"
              min={45}
              max={75}
              step={1}
              value={genFreq}
              onChange={(e) => setGenFreq(parseInt(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <div className="text-[9.5px] leading-relaxed text-slate-500 font-serif">
              Rotational magnet clock. Determines output cycles.
            </div>
          </div>

          {/* SLIDER 2 */}
          <div className="space-y-1.5 p-3 rounded-xl bg-slate-900 border border-slate-800/60">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-slate-400">Line Conductance</span>
              <span className="text-blue-400 font-bold">{wireConductance}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={100}
              step={5}
              value={wireConductance}
              onChange={(e) => setWireConductance(parseInt(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="text-[9.5px] leading-relaxed text-slate-500 font-serif">
              Copper wire quality. Affects corona line waste.
            </div>
          </div>

          {/* SLIDER 3 */}
          <div className="space-y-1.5 p-3 rounded-xl bg-slate-900 border border-slate-800/60">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-slate-400">Transformer Flux</span>
              <span className="text-purple-400 font-bold">{transformerPowerCoupling}%</span>
            </div>
            <input
              type="range"
              min={80}
              max={100}
              step={1}
              value={transformerPowerCoupling}
              onChange={(e) => setTransformerPowerCoupling(parseInt(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            <div className="text-[9.5px] leading-relaxed text-slate-500 font-serif">
              Core magnetic leakage scale. Alters output voltage.
            </div>
          </div>

          {/* SLIDER 4 */}
          <div className="space-y-1.5 p-3 rounded-xl bg-slate-900 border border-slate-800/60">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-slate-400">Regional Grid Load</span>
              <span className="text-amber-500 font-bold">{gridLoad}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={120}
              step={5}
              value={gridLoad}
              onChange={(e) => setGridLoad(parseInt(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <div className="text-[9.5px] leading-relaxed text-slate-500 font-serif">
              Dynamic system drainage. High load causes phase lag.
            </div>
          </div>

          {/* SLIDER 5 */}
          <div className="space-y-1.5 p-3 rounded-xl bg-slate-900 border border-slate-800/60">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-slate-400">LED Lumens Eff.</span>
              <span className="text-yellow-400 font-bold">{ledEfficiency} Lm/W</span>
            </div>
            <input
              type="range"
              min={40}
              max={120}
              step={5}
              value={ledEfficiency}
              onChange={(e) => setLedEfficiency(parseInt(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-yellow-400"
            />
            <div className="text-[9.5px] leading-relaxed text-slate-500 font-serif">
              Phosphor excitation efficiency. Alters max output lumens.
            </div>
          </div>

        </div>
      </div>

      {/* Grid Phase Sequence Map Legend */}
      <div className="mt-5 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
        {GRID_STAGES.map((s) => {
          const isAct = activeStageId === s.id;
          const isPrev = activeStageId > s.id;
          return (
            <button
              key={s.id}
              onClick={() => handleStageSelection(s.id)}
              className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                isAct 
                  ? "bg-blue-600/10 border-blue-500 shadow-md transform -translate-y-0.5" 
                  : isPrev 
                    ? "bg-emerald-950/10 border-emerald-900/50 text-emerald-400" 
                    : "bg-slate-950 border-slate-900 text-slate-400 hover:border-slate-800 hover:text-slate-350"
              }`}
            >
              <div className="text-lg mb-1">{s.icon}</div>
              <div className="text-[10px] font-mono tracking-tighter text-white font-extrabold uppercase">
                Step {s.id}
              </div>
              <div className="text-[9px] truncate max-w-full text-slate-400">
                {s.title}
              </div>
            </button>
          );
        })}
      </div>

    </div>
  );
}
