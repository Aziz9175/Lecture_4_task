import React, { useEffect, useRef, useState } from "react";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  Zap, 
  Thermometer, 
  Shield, 
  Activity, 
  RefreshCw, 
  Gauge, 
  Lightbulb, 
  Volume2, 
  VolumeX, 
  Sparkles,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Web Audio synthesizer for Nuclear sonic themes (Cherenkov hum, fission crackles, generator whine)
const playNuclearEffect = (freq: number, type: OscillatorType, duration: number, isMuted: boolean, gainVal = 0.08) => {
  if (isMuted) return;
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    
    gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    console.warn("Audio Context blocked or unsupported:", e);
  }
};

interface SimulatorStage {
  id: number;
  title: string;
  sub: string;
  icon: string;
  energyType: string;
  efficiency: string;
  description: string;
  glowColor: string;
  accentClass: string;
  statName: string;
  statUnit: string;
  getTargetStatVal: (progress: number, rxLevel: number) => string | number;
}

const NUCLEAR_STAGES: SimulatorStage[] = [
  {
    id: 1,
    title: "Reactor Fuel Rods",
    sub: "Nuclear Potential Energy",
    icon: "☢️",
    energyType: "Stored Nuclear Potential",
    efficiency: "99.9%",
    description: "The reactor core houses uranium-235 fuel rods inside a heavy steel-reinforced pressure vault. Uranium atoms store mass energy within their subatomic structural bindings. Interspersed control rods regulate atomic state.",
    glowColor: "rgba(34, 197, 94, 0.95)", // Cyber green
    accentClass: "border-green-500 bg-green-950/20 text-green-400",
    statName: "Uranium Core Density",
    statUnit: "kg/U-235 Saturated",
    getTargetStatVal: (p, rx) => {
      const wobble = Math.sin(p * 0.25) * 1.5;
      return (1420 + wobble).toFixed(1);
    }
  },
  {
    id: 2,
    title: "Controlled Fission",
    sub: "Exothermic Kinetic Reactions",
    icon: "💥",
    energyType: "High-Energy Subatomic Splitting",
    efficiency: "91%",
    description: "Moderated thermal neutrons collide with uranium-235 cores. Nuclei split into lighter isotopes, releasing massive heat energy, gamma ray emissions, and additional high-velocity neutron projectiles to fuel a steady chain reaction.",
    glowColor: "rgba(34, 211, 238, 0.95)", // Electric Cyan
    accentClass: "border-cyan-500 bg-cyan-950/20 text-cyan-400",
    statName: "Active Neutron Flux Rate",
    statUnit: "Neutrons/cm²/sec",
    getTargetStatVal: (p, rx) => {
      const flux = 2.4e13 * (rx / 100);
      return flux.toExponential(3);
    }
  },
  {
    id: 3,
    title: "Coolant Heat Exchange",
    sub: "Core-to-Loop Thermal Transfer",
    icon: "🌡️",
    energyType: "Superheated Fluid Convection",
    efficiency: "94%",
    description: "Immense fission heat is absorbed by circulating high-pressure primary coolant fluid. Water remains liquid under 15 MPa pressure, circulating at extreme velocities to carry thermal potential directly away from the reactor core.",
    glowColor: "rgba(249, 115, 22, 0.95)", // High Therm Orange
    accentClass: "border-orange-500 bg-orange-950/20 text-orange-400",
    statName: "Primary Loop Coolant Temperature",
    statUnit: "°C (Pressurized Core)",
    getTargetStatVal: (p, rx) => {
      const base = 280 + (rx / 100) * 45;
      const wobble = Math.sin(p * 0.4) * 0.8;
      return (base + wobble).toFixed(1);
    }
  },
  {
    id: 4,
    title: "Steam Generation",
    sub: "Liquid-to-Gas Phase Transition",
    icon: "💨",
    energyType: "Saturated Dynamic Vapor Pressure",
    efficiency: "96%",
    description: "The primary heated loop transfers energy to a isolated secondary water loop within the Steam Generator. The secondary water boils vigorously, converting into dense, high-pressure superheated state steam clouds.",
    glowColor: "rgba(255, 255, 255, 0.95)", // Saturated White
    accentClass: "border-slate-300 bg-slate-800/40 text-slate-200",
    statName: "Secondary Steam Dryness Fraction",
    statUnit: "% Saturated Vapor",
    getTargetStatVal: (p, rx) => {
      const pFrac = p / 100;
      const dryVal = 95.0 + pFrac * 4.9;
      return Math.min(99.9, dryVal).toFixed(2);
    }
  },
  {
    id: 5,
    title: "Pipeline & HP Turbine",
    sub: "Vapor Kinetic to Rotational Mechanical",
    icon: "⚙️",
    energyType: "High-Speed Mechanical Axis Torque",
    efficiency: "42%",
    description: "Sonic superheated steam storms down high-velocity insulated conduits and strikes curved turbine rotor blades. Thermal expanding kinetic forces transform into rapid rotational shaft movement driving the main generator.",
    glowColor: "rgba(168, 85, 247, 0.95)", // Electrical Purple Glow
    accentClass: "border-purple-500 bg-purple-950/20 text-purple-400",
    statName: "HP Turbine Rotor speed",
    statUnit: "RPM",
    getTargetStatVal: (p, rx) => {
      const rpm = 3600 * (rx / 100) * (p / 100);
      return Math.round(rpm);
    }
  },
  {
    id: 6,
    title: "Induction Generator",
    sub: "Faraday AC Electro-Magnetic Induction",
    icon: "⚡",
    energyType: "AC Flux Grid Generation",
    efficiency: "98%",
    description: "The rotating rotor drive spins a high-charge magnetic core inside static copper conductor stator wraps. The fluctuating induction fields generate high-amp alternating current (AC) power outputs, creating blue electric flux paths.",
    glowColor: "rgba(59, 130, 246, 0.95)", // Blue Sparks
    accentClass: "border-blue-500 bg-blue-950/20 text-blue-400",
    statName: "Turbine Shaft Electrical Current",
    statUnit: "Amperes (A)",
    getTargetStatVal: (p, rx) => {
      const current = 12500 * (rx / 100) * Math.min(1.0, p / 90);
      return Math.round(current);
    }
  },
  {
    id: 7,
    title: "Condenser Cooling Loop",
    sub: "Condensed Saturated Liquid Return",
    icon: "💧",
    energyType: "Recirculated Condensate Liquid",
    efficiency: "100%",
    description: "Spent turbine exhaust steam enters the vacuum condenser unit. Massive external hyper-coolants from the cooling tower condense vapor molecules back to liquid. Water is safely returned to complete the secondary thermodynamic cycle.",
    glowColor: "rgba(34, 211, 238, 0.95)", // Soft Cool Cyan
    accentClass: "border-cyan-500 bg-cyan-950/20 text-cyan-400",
    statName: "Latent Enthalpy Reclaimed",
    statUnit: "GJ/h",
    getTargetStatVal: (p, rx) => {
      const heat = 1580 * (rx / 100) * (p / 100);
      return Math.round(heat);
    }
  },
  {
    id: 8,
    title: "Grid Power Distribution",
    sub: "Multi-Phase Step-Up Voltage Net",
    icon: "🗼",
    energyType: "Alternating Current Feed",
    efficiency: "97%",
    description: "Generated sub-station electricity is boosted via high-turn step-up transformers and distributed through cross-country grid transmission lines on high-voltage carrier lattices, illuminating the terminal house LED light bulb.",
    glowColor: "rgba(234, 179, 8, 0.95)", // Golden yellow
    accentClass: "border-yellow-500 bg-yellow-950/20 text-yellow-400",
    statName: "Network Transmission Potential",
    statUnit: "kV Line Voltage",
    getTargetStatVal: (p, rx) => {
      return (500 * (p / 100)).toFixed(1);
    }
  }
];

export default function NuclearWorkflowSimulator() {
  const [activeStageId, setActiveStageId] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.5);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [stageProgress, setStageProgress] = useState<number>(0);

  // Interactive Science Lab controls
  const [rxPowerSetting, setRxPowerSetting] = useState<number>(100); // uranium fission rate %
  const [controlRodsSetting, setControlRodsSetting] = useState<number>(20); // 0% (fully extracted = peak fission) to 100% (fully inserted = shutdown)
  const [showFlowAnnotations, setShowFlowAnnotations] = useState<boolean>(true);
  const [coolantCirculationRate, setCoolantCirculationRate] = useState<number>(100); // % coolant speed

  // Quiz evaluation state
  const [selectedQuizAns, setSelectedQuizAns] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [quizScore, setQuizScore] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastTimeRef = useRef<number>(0);

  // Animation vector markers stored as refs to minimize react renders
  const turbineRotorAngle = useRef<number>(0);
  const steamPhaseOffset = useRef<number>(0);
  const primaryCoolantPhase = useRef<number>(0);
  const coreGlowTime = useRef<number>(0);

  // Atomic state tracking particles refs
  // Fission neutron particle vectors
  const neutronsRef = useRef<{ x: number; y: number; vx: number; vy: number; rxActive: boolean; strikeLife: number }[]>([]);
  const uraniumNucleiRef = useRef<{ x: number; y: number; energyGlow: number; hits: number; state: "idle" | "splitting" | "split" }[]>([]);
  // Secondary boiler bubbles
  const boilerBubblesRef = useRef<{ x: number; y: number; speedY: number; radius: number; phase: number }[]>([]);
  // Steam vapors
  const steamCloudsRef = useRef<{ x: number; y: number; vx: number; vy: number; radius: number; alpha: number; spin: number; spinSpeed: number; life: number; maxLife: number }[]>([]);
  const pipelineSteamRef = useRef<{ x: number; y: number; vx: number; r: number; alpha: number }[]>([]);
  // Condensational recover droplets
  const condensationDropsRef = useRef<{ x: number; y: number; vy: number; r: number; alpha: number }[]>([]);
  // Spark streams
  const electricityParticlesRef = useRef<{ x: number; y: number; vx: number; vy: number; size: number; alpha: number; life: number }[]>([]);

  const activeStage = NUCLEAR_STAGES.find((s) => s.id === activeStageId) || NUCLEAR_STAGES[0];

  // Atomic triggers for chime alerts on stage jumps
  useEffect(() => {
    if (activeStageId === 1) {
      playNuclearEffect(120, "sine", 0.4, isMuted, 0.15); // deep reactor chime
    } else if (activeStageId === 2) {
      playNuclearEffect(290, "sawtooth", 0.12, isMuted, 0.08); // crackling fission
    } else if (activeStageId === 3) {
      playNuclearEffect(190, "triangle", 0.5, isMuted, 0.1); // thermal circulate wave
    } else if (activeStageId === 5) {
      playNuclearEffect(350, "sine", 0.3, isMuted, 0.07); // turbine hum
    } else if (activeStageId === 8) {
      playNuclearEffect(520, "sine", 0.45, isMuted, 0.09); // lighting grid chime
    } else {
      playNuclearEffect(240, "sine", 0.2, isMuted, 0.05); // neutral chime
    }
  }, [activeStageId]);

  // Canvas context animation & physical rendering pipeline
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      const bcr = canvas.getBoundingClientRect();
      canvas.width = bcr.width * dpr;
      canvas.height = bcr.height * dpr;
      ctx.scale(dpr, bcr.height / (canvas.height / dpr));
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Bootstrap Static Uranium nuclei cores in reactor matrix
    if (uraniumNucleiRef.current.length === 0) {
      const columns = 3;
      const rows = 4;
      for (let c = 0; c < columns; c++) {
        for (let r = 0; r < rows; r++) {
          uraniumNucleiRef.current.push({
            x: 0.28 + c * 0.22, // raw scaling matrix mapping
            y: 0.15 + r * 0.24,
            energyGlow: 0,
            hits: 0,
            state: "idle"
          });
        }
      }
    }

    // Bootstrap boiler fluid micro-bubbles
    if (boilerBubblesRef.current.length === 0) {
      for (let i = 0; i < 40; i++) {
        boilerBubblesRef.current.push({
          x: Math.random(),
          y: 0.3 + Math.random() * 0.65,
          speedY: Math.random() * 0.4 + 0.15,
          radius: Math.random() * 1.8 + 0.5,
          phase: Math.random() * Math.PI
        });
      }
    }

    const animate = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const elapsed = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      const cw = canvas.width / (window.devicePixelRatio || 1);
      const ch = 400; // static relative rendering viewport height

      // Refresh translucent canvas overlay back-shading for trailing particles
      ctx.fillStyle = "rgba(4, 5, 8, 0.4)";
      ctx.fillRect(0, 0, cw, ch);

      // Dynamics computation metrics
      const updateStepMultiplier = playbackSpeed * 0.72;
      
      // Calculate active fission reaction speed based on Control Rods setting
      // Rods fully inserted (100%) absorb all neutrons -> Reactivity stalls
      // Rods fully extracted (0%) -> Extreme high level reaction rates
      const extractionFactor = (100 - controlRodsSetting) / 100;
      const coreFissionIntensity = (rxPowerSetting / 100) * extractionFactor;

      // Handle sequence timeline increments
      if (isPlaying) {
        setStageProgress((prev) => {
          const increment = 0.24 * playbackSpeed * Math.max(0.1, coreFissionIntensity);
          const next = prev + increment;
          if (next >= 100) {
            setActiveStageId((prevId) => {
              if (prevId < 8) return prevId + 1;
              if (isLooping) return 1;
              setIsPlaying(false);
              return prevId;
            });
            return 0; // reset
          }
          return next;
        });
      }

      // Environmental Coordinates anchors matching flow model:
      // LEFT: Reactor & Core
      const coreWidth = cw * 0.14;
      const coreHeight = ch * 0.55;
      const coreCenterX = cw * 0.13;
      const coreCenterY = ch * 0.52;
      
      // CENTER: Steam Generator boiler unit
      const boilerX = cw * 0.32;
      const boilerW = cw * 0.11;
      const boilerH = ch * 0.42;
      const boilerBottomY = ch * 0.72;
      const boilerTopY = boilerBottomY - boilerH;
      const waterLineY = boilerTopY + boilerH * 0.48; // water level filled up to 48%

      // Steam channels
      const pipelineY = boilerTopY + 16;
      const pipelineEndX = cw * 0.49;
      const turbineCenterX = cw * 0.54;
      const turbineCenterY = ch * 0.38;

      // Condenser
      const condenserCenterY = ch * 0.72;

      // RIGHT: Generator & Transformers
      const generatorCenterX = cw * 0.70;
      const generatorCenterY = turbineCenterY - 6;

      const transformerCenterX = cw * 0.81;
      const transformerCenterY = generatorCenterY;

      const bulbCenterX = cw * 0.92;
      const bulbCenterY = generatorCenterY - 12;

      // Kinetic variables calculations
      coreGlowTime.current += 0.07 * updateStepMultiplier * Math.max(0.2, coreFissionIntensity);
      
      // Circulate primary coolant
      const primaryCirculationSpeed = 3.5 * (coolantCirculationRate / 100) * Math.max(0.1, coreFissionIntensity);
      primaryCoolantPhase.current += primaryCirculationSpeed * 0.05 * updateStepMultiplier;

      // Calculate secondary steam flow speed
      let steamFlowSpeed = 0.02;
      if (activeStageId >= 3) steamFlowSpeed = 0.6 * coreFissionIntensity;
      if (activeStageId >= 4) steamFlowSpeed = 1.6 * coreFissionIntensity;
      if (activeStageId >= 5) steamFlowSpeed = 3.2 * coreFissionIntensity;
      steamPhaseOffset.current += steamFlowSpeed * 0.08 * updateStepMultiplier;

      // Turbine rotor shaft spin speed
      let turbineSpeed = 0.001;
      if (activeStageId >= 5) {
        turbineSpeed = 0.12 * coreFissionIntensity * (activeStageId === 5 ? (stageProgress / 100) : 1);
      }
      turbineRotorAngle.current += turbineSpeed * updateStepMultiplier;

      // --- POINT-LIGHT NATURAL ILLUMINATION COMPONENT ---
      // Real point lights cast smooth radiant circular glow from the bulb center outward
      if (activeStageId === 8) {
        ctx.save();
        const brightnessFrac = stageProgress / 100;
        const illuminationPower = 0.46 * brightnessFrac * coreFissionIntensity;
        const radiusReach = 580;

        const radialGlow = ctx.createRadialGradient(
          bulbCenterX, bulbCenterY - 5, 1,
          bulbCenterX, bulbCenterY - 5, radiusReach
        );
        radialGlow.addColorStop(0, `rgba(254, 240, 138, ${illuminationPower})`); // radiant white yellow LED core
        radialGlow.addColorStop(0.2, `rgba(34, 197, 94, ${illuminationPower * 0.3})`); // cyber nuclear glow trace
        radialGlow.addColorStop(0.55, `rgba(15, 23, 42, ${illuminationPower * 0.15})`); // deep shadow transition
        radialGlow.addColorStop(1, "rgba(4, 5, 8, 0)"); // full ambient black

        ctx.fillStyle = radialGlow;
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
      }


      // --- GENERATE GRAPHICS PARTICLES IN REALTIME ---
      // A. Primary Reactor Neutrons mapping
      // Splitting neutrons float around and bounce inside core matrix
      const maxCoreNeutrons = 15 + Math.round(coreFissionIntensity * 25);
      if (activeStageId >= 1 && neutronsRef.current.length < maxCoreNeutrons && Math.random() < 0.65) {
        neutronsRef.current.push({
          x: coreCenterX + (Math.random() - 0.5) * (coreWidth * 0.8),
          y: coreCenterY + (Math.random() - 0.5) * (coreHeight * 0.72),
          vx: (Math.random() - 0.5) * (1.2 + coreFissionIntensity * 2.5),
          vy: (Math.random() - 0.5) * (1.2 + coreFissionIntensity * 2.5),
          rxActive: true,
          strikeLife: 0
        });
      }

      // B. Saturated Steam bubbles in boiler secondary water
      if (boilerBubblesRef.current.length > 0) {
        for (let b of boilerBubblesRef.current) {
          b.phase += 0.05;
          // Bubbles travel upwards, faster under temperature thrusts
          b.y -= b.speedY * (0.8 + coreFissionIntensity * 1.8) * updateStepMultiplier;
          
          const actualYCoord = boilerBottomY - (b.y * (boilerH * 0.52));
          // Check core water level contact
          if (actualYCoord < waterLineY) {
            // Converts to steam vapor cloud particles if Generator active (Stage 4+)
            if (activeStageId >= 4 && Math.random() < 0.6) {
              steamCloudsRef.current.push({
                x: boilerX + b.x * boilerW,
                y: waterLineY - Math.random() * 5,
                vx: (Math.random() - 0.5) * 0.7,
                vy: -(Math.random() * 0.6 + 0.3) * Math.max(0.4, coreFissionIntensity),
                radius: Math.random() * 6 + 3,
                alpha: 0.9,
                spin: Math.random() * Math.PI,
                spinSpeed: (Math.random() - 0.5) * 0.02,
                life: 0,
                maxLife: 50 + Math.random() * 40
              });
            }
            // Reset bubble to floor
            b.y = 0.95;
            b.x = Math.random();
          }
        }
      }

      // C. High Turbulence Steam Pipeline tracking particles toward turbine nozzle
      if (activeStageId >= 5 && Math.random() < 0.84) {
        pipelineSteamRef.current.push({
          x: boilerX + boilerW - 4,
          y: pipelineY + (Math.random() - 0.5) * 8,
          vx: (2.4 + Math.random() * 2.2) * Math.max(0.4, coreFissionIntensity),
          r: Math.random() * 2.8 + 1,
          alpha: 0.95
        });
      }

      // D. Turbine steam exhaust condensation recovery sprays
      if (activeStageId >= 5 && Math.random() < 0.8) {
        condensationDropsRef.current.push({
          x: turbineCenterX + (Math.random() - 0.5) * 26,
          y: turbineCenterY + 20,
          vy: Math.random() * 2.8 + 1.2,
          r: Math.random() * 2 + 1,
          alpha: 0.9
        });
      }

      // E. Generator high-volt spark packets
      if (activeStageId === 6 && Math.random() < 0.8) {
        const theta = Math.random() * Math.PI * 2;
        electricityParticlesRef.current.push({
          x: generatorCenterX + Math.cos(theta) * 22,
          y: generatorCenterY + Math.sin(theta) * 22,
          vx: -Math.sin(theta) * 2.4,
          vy: Math.cos(theta) * 2.4,
          size: Math.random() * 2.2 + 0.6,
          alpha: 1.0,
          life: 0
        });
      }

      // F. Power Transmission over grids particles
      if (activeStageId >= 7 && Math.random() < 0.92) {
        electricityParticlesRef.current.push({
          x: generatorCenterX + 16,
          y: generatorCenterY,
          vx: 3.8 + Math.random() * 2.6,
          vy: (Math.random() - 0.5) * 0.2,
          size: Math.random() * 1.8 + 0.8,
          alpha: 1.0,
          life: 0
        });
      }


      // --- COMPONENT DRAW CHANNELS ---

      // 1. LEFT: Nuclear Reactor Containment Housing
      ctx.save();
      // Outer monolithic concrete thick shield wall backing
      ctx.fillStyle = "rgba(24, 28, 30, 0.95)";
      ctx.fillRect(coreCenterX - coreWidth * 0.5, coreCenterY - coreHeight * 0.5, coreWidth, coreHeight);
      ctx.strokeStyle = activeStageId <= 3 ? "rgba(34, 197, 94, 0.72)" : "rgba(71, 85, 105, 0.4)";
      ctx.lineWidth = 2.4;
      ctx.strokeRect(coreCenterX - coreWidth * 0.5, coreCenterY - coreHeight * 0.5, coreWidth, coreHeight);

      // Reactor dome header arc layout
      ctx.beginPath();
      ctx.arc(coreCenterX, coreCenterY - coreHeight * 0.5, coreWidth * 0.5, Math.PI, 0);
      ctx.fillStyle = "rgba(40, 48, 52, 0.95)";
      ctx.fill();
      ctx.stroke();

      // Reactor interior water glow due to Cherenkov-like radiation matching control rods inputs
      const glowScale = 0.12 + Math.max(0.1, coreFissionIntensity) * 0.48;
      const radGlow = ctx.createRadialGradient(
        coreCenterX, coreCenterY, 5,
        coreCenterX, coreCenterY, coreWidth * 0.6
      );
      radGlow.addColorStop(0, `rgba(34, 197, 94, ${glowScale})`); // nuclear green
      radGlow.addColorStop(0.4, `rgba(14, 165, 233, ${glowScale * 0.6})`); // secondary blue cherenkov
      radGlow.addColorStop(1, "rgba(4, 5, 8, 0)");
      ctx.fillStyle = radGlow;
      ctx.fillRect(coreCenterX - coreWidth * 0.48, coreCenterY - coreHeight * 0.48, coreWidth * 0.96, coreHeight * 0.96);

      // Draw vertical, solid metallic fuel components (Uranium Rods)
      const rodsCount = 4;
      const rodSpacer = coreWidth / (rodsCount + 1);
      ctx.lineWidth = 1.0;
      for (let i = 1; i <= rodsCount; i++) {
        const rx = coreCenterX - coreWidth * 0.5 + i * rodSpacer;
        const rodStartY = coreCenterY - coreHeight * 0.38;
        const rodEndY = coreCenterY + coreHeight * 0.36;

        // Fission fuel rods
        // Glow is brighter green as reaction accelerates
        ctx.fillStyle = activeStageId >= 1 ? "rgba(34, 197, 94, 0.45)" : "rgba(71, 85, 105, 0.25)";
        ctx.fillRect(rx - 4.2, rodStartY, 8.4, rodEndY - rodStartY);

        // Core central fuel core active elements
        ctx.fillStyle = activeStageId >= 1 ? `rgba(255, 255, 255, ${0.45 + Math.sin(coreGlowTime.current + i) * 0.35})` : "rgba(100, 116, 139, 0.4)";
        ctx.fillRect(rx - 1.5, rodStartY + 5, 3, rodEndY - rodStartY - 10);

        ctx.strokeStyle = activeStageId >= 1 ? "rgba(34, 197, 94, 0.9)" : "rgba(100, 116, 139, 0.6)";
        ctx.strokeRect(rx - 4.2, rodStartY, 8.4, rodEndY - rodStartY);
      }

      // Draw movable regulatory Control Rods overhead
      // Fully inserted (100% control rods in) means they cover the fuel rods, blocking splitting reaction
      // Fully extracted (0% control rods in) means they are drawn upwards, leaving nuclear fuel fully active
      // We render them sliding down from the dome based on state
      const rodInsertionHeight = (controlRodsSetting / 100) * (coreHeight * 0.62);
      ctx.fillStyle = "rgba(224, 242, 254, 0.95)"; // neutron absorbing cadmium rods
      for (let i = 1; i <= rodsCount - 1; i++) {
        const rx = coreCenterX - coreWidth * 0.5 + (i + 0.5) * rodSpacer;
        const capY = coreCenterY - coreHeight * 0.45;
        ctx.fillRect(rx - 3, capY, 6, rodInsertionHeight);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.9)";
        ctx.lineWidth = 1.0;
        ctx.strokeRect(rx - 3, capY, 6, rodInsertionHeight);
      }

      // FITS CONTROL FOR NEUTRON DYNAMICS
      // Splitting & Bouncing neutrons inside Core
      for (let i = neutronsRef.current.length - 1; i >= 0; i--) {
        const n = neutronsRef.current[i];
        n.x += n.vx * updateStepMultiplier;
        n.y += n.vy * updateStepMultiplier;

        // Collision limit boundaries
        const leftBound = coreCenterX - coreWidth * 0.45;
        const rightBound = coreCenterX + coreWidth * 0.45;
        const topBound = coreCenterY - coreHeight * 0.42;
        const bottomBound = coreCenterY + coreHeight * 0.42;

        if (n.x < leftBound || n.x > rightBound) n.vx *= -1;
        if (n.y < topBound || n.y > bottomBound) n.vy *= -1;

        // Clip constraints
        n.x = Math.max(leftBound, Math.min(rightBound, n.x));
        n.y = Math.max(topBound, Math.min(bottomBound, n.y));

        // Draw subatomic neutron bullets (bright cyan particles)
        ctx.fillStyle = activeStageId >= 2 ? "#22d3ee" : "rgba(148, 163, 184, 0.6)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.8, 0, Math.PI * 2);
        ctx.fill();

        // Stage 2: FISSION STRIKES
        // Neutrons strike uranium atom nodes inside core, splitting them inside matrix
        if (activeStageId >= 2) {
          const checkStrike = Math.random() < 0.08;
          if (checkStrike) {
            // Generate minor subatomic radiant reaction flash (NO mushroom clouds or explosions)
            ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
            const burstRad = 8.5 * Math.max(0.4, coreFissionIntensity);
            const fissionGlow = ctx.createRadialGradient(n.x, n.y, 1, n.x, n.y, burstRad);
            fissionGlow.addColorStop(0, "rgba(255, 255, 255, 1)");
            fissionGlow.addColorStop(0.4, "rgba(34, 211, 238, 0.85)"); // vibrant cyber cyan flash
            fissionGlow.addColorStop(1, "rgba(14, 165, 233, 0)");
            ctx.fillStyle = fissionGlow;
            ctx.beginPath();
            ctx.arc(n.x, n.y, burstRad, 0, Math.PI * 2);
            ctx.fill();
            
            // Spawn secondary neutron bullet to sustain exponential chain reaction (controlled)
            if (neutronsRef.current.length < 40 && Math.random() < 0.42) {
              neutronsRef.current.push({
                x: n.x,
                y: n.y,
                vx: (Math.random() - 0.5) * 3,
                vy: (Math.random() - 0.5) * 3,
                rxActive: true,
                strikeLife: 0
              });
            }
          }
        }
      }

      ctx.restore();


      // 2. PRIMARY CIRCULATING COOLANT WATER LOOP channels (Stage 3)
      // Carries thermal potential from reactor containment to steam generator
      ctx.save();
      ctx.lineWidth = 7.5;
      ctx.strokeStyle = activeStageId >= 3 ? "rgba(239, 68, 68, 0.45)" : "rgba(71, 85, 105, 0.15)";
      
      // Upper loop feed line
      ctx.beginPath();
      ctx.moveTo(coreCenterX + coreWidth * 0.4, coreCenterY - coreHeight * 0.2);
      ctx.lineTo(boilerX, coreCenterY - coreHeight * 0.2);
      ctx.stroke();

      // Lower loop return line
      ctx.strokeStyle = activeStageId >= 3 ? "rgba(59, 130, 246, 0.45)" : "rgba(71, 85, 105, 0.15)";
      ctx.beginPath();
      ctx.moveTo(boilerX, coreCenterY + coreHeight * 0.2);
      ctx.lineTo(coreCenterX + coreWidth * 0.4, coreCenterY + coreHeight * 0.2);
      ctx.stroke();

      // Scrolling primary loop thermodynamic coolant fluid flow (Stage 3 core circulation)
      if (activeStageId >= 3) {
        ctx.fillStyle = "#ef4444"; // Superheated hot flow going left-to-right (upper)
        const upperCount = 4;
        for (let j = 0; j < upperCount; j++) {
          const travel = ((primaryCoolantPhase.current + j * 40) % 120) / 120;
          const px = coreCenterX + coreWidth * 0.4 + travel * (boilerX - (coreCenterX + coreWidth * 0.4));
          ctx.beginPath();
          ctx.arc(px, coreCenterY - coreHeight * 0.2, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = "#3b82f6"; // Cooling returning loop going right-to-left (lower)
        const lowerCount = 4;
        for (let j = 0; j < lowerCount; j++) {
          const travel = ((primaryCoolantPhase.current + j * 40) % 120) / 120;
          // return goes backwards
          const px = boilerX - travel * (boilerX - (coreCenterX + coreWidth * 0.4));
          ctx.beginPath();
          ctx.arc(px, coreCenterY + coreHeight * 0.2, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();


      // 3. CENTER: Steam Generator Vessel & secondary boiling water (Stage 4)
      ctx.save();
      // Secondary vessel background alloy backing
      ctx.fillStyle = "rgba(15, 23, 30, 0.55)";
      ctx.fillRect(boilerX, boilerTopY, boilerW, boilerH);

      // Boiler secondary water body
      ctx.fillStyle = activeStageId >= 4 ? "rgba(14, 165, 233, 0.42)" : "rgba(100, 116, 139, 0.18)";
      ctx.beginPath();
      ctx.moveTo(boilerX, boilerBottomY);
      ctx.lineTo(boilerX, waterLineY);
      
      const waveFreq = activeStageId >= 4 ? 0.08 : 0.04;
      const waveAmp = activeStageId >= 4 ? 3.2 * coreFissionIntensity : 1.0;
      for (let bx = boilerX; bx <= boilerX + boilerW; bx += 5) {
        const offsetRatio = (bx - boilerX) / boilerW;
        const wave = Math.sin(bx * waveFreq + steamPhaseOffset.current * 0.3) * waveAmp;
        ctx.lineTo(bx, waterLineY + wave);
      }
      ctx.lineTo(boilerX + boilerW, boilerBottomY);
      ctx.closePath();
      ctx.fill();

      // Liquid outline wave highlight
      ctx.strokeStyle = activeStageId >= 4 ? "rgba(186, 230, 253, 0.7)" : "rgba(100, 116, 139, 0.3)";
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Heat transfer heating zone (warms up glowing red/orange at Stage 3 & 4)
      if (activeStageId >= 3) {
        const warmIntensity = Math.min(0.65, (stageProgress / 100) * 0.6 + 0.1);
        ctx.fillStyle = `rgba(249, 115, 22, ${activeStageId === 3 ? warmIntensity : 0.45 * coreFissionIntensity})`;
        ctx.globalCompositeOperation = "source-atop";
        ctx.fillRect(boilerX, waterLineY - 10, boilerW, boilerBottomY - waterLineY + 20);
        ctx.globalCompositeOperation = "source-over";
      }

      // Drawing buoyancy bubbles inside the liquid body
      ctx.fillStyle = activeStageId >= 4 ? "rgba(255, 255, 255, 0.72)" : "rgba(186, 230, 253, 0.35)";
      for (let b of boilerBubblesRef.current) {
        const xb = boilerX + b.x * boilerW;
        const yb = boilerBottomY - (b.y * (boilerH * 0.52));
        const bubbleSurf = waterLineY + Math.sin(xb * waveFreq + steamPhaseOffset.current * 0.3) * waveAmp;
        if (yb > bubbleSurf) {
          ctx.beginPath();
          const wobbleX = Math.sin(b.phase) * 2.0;
          ctx.arc(xb + wobbleX, yb, b.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // STAGE 4 STEAM generator dome accumulated vapors
      for (let i = steamCloudsRef.current.length - 1; i >= 0; i--) {
        const sc = steamCloudsRef.current[i];
        sc.life += updateStepMultiplier;
        sc.x += sc.vx * updateStepMultiplier;
        sc.y += sc.vy * updateStepMultiplier;
        sc.spin += sc.spinSpeed * updateStepMultiplier;
        sc.alpha = Math.max(0, 1.0 - sc.life / sc.maxLife);

        if (sc.life >= sc.maxLife) {
          steamCloudsRef.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(sc.x, sc.y);
        ctx.rotate(sc.spin);
        ctx.globalAlpha = sc.alpha * (activeStageId >= 4 ? 0.8 : 0.2);

        const cloudGlowGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, sc.radius);
        cloudGlowGrad.addColorStop(0, "rgba(255, 255, 255, 0.86)"); // dense core
        cloudGlowGrad.addColorStop(0.45, "rgba(241, 245, 249, 0.65)"); // vapor trace
        cloudGlowGrad.addColorStop(1, "rgba(203, 213, 225, 0)");
        ctx.fillStyle = cloudGlowGrad;
        ctx.beginPath();
        ctx.arc(0, 0, sc.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Outside boiler alloy borders
      ctx.strokeStyle = activeStageId === 4 ? "rgba(249, 115, 22, 0.9)" : "rgba(100, 116, 139, 0.55)";
      ctx.lineWidth = 2.4;
      ctx.strokeRect(boilerX, boilerTopY, boilerW, boilerH);
      ctx.restore();


      // 4. STEAM CONDUIT TRANSPARENT PIPELINES (Stage 5)
      ctx.save();
      const pipeH = 12;
      const startX = boilerX + boilerW;
      
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = activeStageId >= 5 ? "rgba(255, 255, 255, 0.82)" : "rgba(100, 116, 139, 0.45)";
      
      // Top pipenet pipe boundaries
      ctx.beginPath();
      ctx.moveTo(startX, pipelineY - pipeH * 0.5);
      ctx.lineTo(pipelineEndX - 4, pipelineY - pipeH * 0.5);
      ctx.lineTo(turbineCenterX - 18, turbineCenterY - 22);
      
      // Bottom pipenet boundaries
      ctx.moveTo(startX, pipelineY + pipeH * 0.5);
      ctx.lineTo(pipelineEndX, pipelineY + pipeH * 0.5);
      ctx.lineTo(turbineCenterX - 22, turbineCenterY - 14);
      ctx.stroke();

      // Flowing turbulent steam inside pipe structure
      if (activeStageId >= 4 && coreFissionIntensity !== 0) {
        ctx.save();
        const pipeGlowGrad = ctx.createLinearGradient(startX, pipelineY, pipelineEndX, pipelineY);
        pipeGlowGrad.addColorStop(0, "rgba(241, 245, 249, 0.82)");
        pipeGlowGrad.addColorStop(0.52, "rgba(255, 255, 255, 0.95)");
        pipeGlowGrad.addColorStop(1, "rgba(224, 242, 254, 0.88)");

        ctx.strokeStyle = pipeGlowGrad;
        ctx.lineWidth = pipeH - 2.8;
        ctx.lineCap = "round";

        // Scrollable dynamic wavefront
        ctx.beginPath();
        let begunPoint = false;
        for (let px = startX + 2; px <= pipelineEndX; px += 4) {
          const ratio = (px - startX) / (pipelineEndX - startX);
          const scrollWaveY = Math.sin(ratio * 12.0 - steamPhaseOffset.current * 2.4) * 2.6;
          if (!begunPoint) {
            ctx.moveTo(px, pipelineY + scrollWaveY);
            begunPoint = true;
          } else {
            ctx.lineTo(px, pipelineY + scrollWaveY);
          }
        }
        ctx.lineTo(turbineCenterX - 19, turbineCenterY - 17);
        ctx.stroke();
        ctx.restore();
      }

      // Overlay pipeline dynamic packets
      for (let i = pipelineSteamRef.current.length - 1; i >= 0; i--) {
        const p = pipelineSteamRef.current[i];
        p.x += p.vx * updateStepMultiplier;
        
        // Curve into nozzle calculations
        if (p.x > pipelineEndX) {
          const ratio = Math.min(1.0, (p.x - pipelineEndX) / (turbineCenterX - 19 - pipelineEndX));
          p.y = pipelineY + ratio * (turbineCenterY - 17 - pipelineY);
        } else {
          p.y = pipelineY;
        }
        p.alpha -= 0.015;

        if (p.x > turbineCenterX - 15 || p.alpha <= 0) {
          pipelineSteamRef.current.splice(i, 1);
          continue;
        }

        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * (activeStageId >= 5 ? 0.9 : 0.25)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();


      // 5. STAGE 5 CORE: Kinetic Steam Turbine
      // Jet ejection onto rotor blades
      if (activeStageId >= 4 && steamFlowSpeed > 0.1) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 1)";
        ctx.lineWidth = 4.2 * coreFissionIntensity;
        ctx.beginPath();
        ctx.moveTo(turbineCenterX - 18, turbineCenterY - 17);
        ctx.lineTo(turbineCenterX - 8, turbineCenterY - 5);
        ctx.stroke();
        ctx.restore();
      }

      // Spinning Turbine Housing & Curved Buckets
      ctx.save();
      ctx.translate(turbineCenterX, turbineCenterY);

      // outer metal shell
      ctx.strokeStyle = activeStageId >= 5 ? "rgba(168, 85, 247, 0.88)" : "rgba(100, 116, 139, 0.4)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();

      // Shaft pin
      ctx.fillStyle = activeStageId >= 5 ? "rgba(168, 85, 247, 1)" : "rgba(100, 116, 139, 1)";
      ctx.beginPath();
      ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // Spin blades
      ctx.rotate(turbineRotorAngle.current * 1.6);
      for (let i = 0; i < 8; i++) {
        const bladeAngle = (i * Math.PI) / 4;
        ctx.rotate(bladeAngle);

        ctx.fillStyle = activeStageId >= 5 ? "rgba(168, 85, 247, 0.85)" : "rgba(148, 163, 184, 0.55)";
        ctx.beginPath();
        ctx.moveTo(2.5, 0);
        ctx.bezierCurveTo(7, -5, 16, -3, 19, 1);
        ctx.bezierCurveTo(13, 2.5, 7, 2.5, 2.5, 0);
        ctx.closePath();
        ctx.fill();

        ctx.rotate(-bladeAngle);
      }
      ctx.restore();

      // Spent steam drifting down to condenser
      if (activeStageId >= 5) {
        ctx.fillStyle = "rgba(241, 245, 249, 0.42)";
        ctx.beginPath();
        ctx.arc(turbineCenterX + Math.sin(timestamp * 0.04) * 3, turbineCenterY + 15, 5, 0, Math.PI * 2);
        ctx.fill();
      }


      // 6. STAGE 7: Latent Condenser Recovery Unit (Underneath turbine)
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 40, 0.9)";
      ctx.fillRect(turbineCenterX - 18, condenserCenterY - 12, 36, 24);
      ctx.strokeStyle = activeStageId >= 7 ? "rgba(34, 211, 238, 0.85)" : "rgba(100, 116, 139, 0.45)";
      ctx.lineWidth = 1.8;
      ctx.strokeRect(turbineCenterX - 18, condenserCenterY - 12, 36, 24);

      // cooling elements inside condenser box
      ctx.strokeStyle = "rgba(34, 211, 238, 0.52)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let cy = condenserCenterY - 8; cy <= condenserCenterY + 8; cy += 4) {
        ctx.moveTo(turbineCenterX - 14, cy);
        ctx.lineTo(turbineCenterX + 14, cy);
      }
      ctx.stroke();

      // Falling liquid drops inside condenser
      for (let drop of condensationDropsRef.current) {
        drop.y += drop.vy * updateStepMultiplier;
        if (drop.y > condenserCenterY + 10) {
          drop.y = turbineCenterY + 19;
          drop.x = turbineCenterX + (Math.random() - 0.5) * 24;
        }
        ctx.fillStyle = `rgba(32, 211, 238, ${drop.alpha})`;
        ctx.beginPath();
        ctx.arc(drop.x, drop.y, drop.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Complete secondary loop recovery return line
      ctx.strokeStyle = activeStageId >= 7 ? "rgba(14, 165, 233, 0.8)" : "rgba(100, 116, 139, 0.35)";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(turbineCenterX, condenserCenterY + 12);
      ctx.lineTo(turbineCenterX, condenserCenterY + 20);
      ctx.lineTo(boilerX + 15, condenserCenterY + 20); // return run
      ctx.lineTo(boilerX + 15, boilerBottomY);
      ctx.stroke();

      // Water recycling indicators scrolling
      if (activeStageId >= 7) {
        ctx.fillStyle = "#38bdf8";
        const totalLineLen = 140;
        for (let d = 0; d < 4; d++) {
          const runFrac = ((timestamp * 0.045 + d * 35) % totalLineLen) / totalLineLen;
          const dist = runFrac * totalLineLen;

          let rx = turbineCenterX;
          let ry = condenserCenterY + 12;

          const part1 = 8;
          const part2 = part1 + (turbineCenterX - (boilerX + 15));

          if (dist < part1) {
            ry += dist;
          } else if (dist < part2) {
            ry += part1;
            rx -= (dist - part1);
          } else {
            ry += part1;
            rx = boilerX + 15;
            ry -= (dist - part2);
          }

          ctx.beginPath();
          ctx.arc(rx, ry, 2.0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();


      // 7. Mechanical axis rotating shaft from turbine to generator (Stage 5 & 6 link)
      ctx.save();
      ctx.strokeStyle = activeStageId >= 5 ? "rgba(168, 85, 247, 0.85)" : "rgba(100, 116, 139, 0.4)";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(turbineCenterX + 10, turbineCenterY);
      ctx.lineTo(generatorCenterX - 10, generatorCenterY);
      ctx.stroke();

      // Spinning helix wrap rotation visual aid
      ctx.strokeStyle = activeStageId >= 5 ? "rgba(255, 255, 255, 0.9)" : "rgba(255, 255, 255, 0.12)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const sStartX = turbineCenterX + 10;
      const sEndX = generatorCenterX - 10;
      for (let x = sStartX; x <= sEndX; x += 4) {
        const wrapY = generatorCenterY + Math.sin(x * 0.18 + turbineRotorAngle.current * 4.6) * 2.2;
        if (x === sStartX) {
          ctx.moveTo(x, wrapY);
        } else {
          ctx.lineTo(x, wrapY);
        }
      }
      ctx.stroke();
      ctx.restore();


      // 8. STAGE 6: Double copper coil induction generator
      ctx.save();
      ctx.fillStyle = "rgba(30, 41, 55, 0.5)";
      ctx.fillRect(generatorCenterX - 22, generatorCenterY - 22, 44, 44);
      ctx.strokeStyle = activeStageId >= 6 ? "rgba(59, 130, 246, 0.8)" : "rgba(100, 116, 139, 0.45)";
      ctx.lineWidth = 2.0;
      ctx.strokeRect(generatorCenterX - 22, generatorCenterY - 22, 44, 44);

      // Conducting copper wrap stators
      ctx.fillStyle = activeStageId >= 6 ? "rgba(249, 115, 22, 0.92)" : "rgba(180, 83, 9, 0.5)";
      ctx.fillRect(generatorCenterX - 16, generatorCenterY - 5, 32, 10);
      ctx.fillRect(generatorCenterX - 5, generatorCenterY - 16, 10, 32);

      // Magnetic armature rotating rotor logic
      ctx.save();
      ctx.translate(generatorCenterX, generatorCenterY);
      ctx.rotate(turbineRotorAngle.current * 1.8);
      ctx.fillStyle = activeStageId >= 6 ? "rgb(253, 224, 71)" : "rgb(156, 163, 175)";
      ctx.fillRect(-8, -8, 16, 16);
      ctx.font = "bold 8px monospace";
      ctx.fillStyle = "#0c0a09";
      ctx.fillText("N", -3, -1);
      ctx.fillText("S", -3, 6);
      ctx.restore();

      // Induction fields visualization
      if (activeStageId === 6) {
        ctx.strokeStyle = `rgba(59, 130, 246, ${0.45 + Math.sin(timestamp * 0.05) * 0.25})`;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.ellipse(generatorCenterX, generatorCenterY, 30, 20, 0, 0, Math.PI * 2);
        ctx.ellipse(generatorCenterX, generatorCenterY, 38, 26, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();


      // 10. STAGE 8: Multi-Stage Step-Up Transformers & transmission pylons
      ctx.save();
      // Grid stepping sub-station transformer casing
      ctx.fillStyle = "rgba(15, 23, 40, 0.88)";
      ctx.fillRect(transformerCenterX - 12, transformerCenterY - 12, 24, 24);
      ctx.strokeStyle = activeStageId >= 7 ? "rgba(249, 115, 22, 0.85)" : "rgba(113, 113, 122, 0.4)";
      ctx.lineWidth = 1.8;
      ctx.strokeRect(transformerCenterX - 12, transformerCenterY - 12, 24, 24);

      // Inductors
      ctx.strokeStyle = activeStageId >= 7 ? "rgba(251, 146, 60, 0.82)" : "rgba(148, 163, 184, 0.3)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let sIdx = -8; sIdx <= 4; sIdx += 4) {
        ctx.arc(transformerCenterX + sIdx, transformerCenterY, 3.5, 0, Math.PI, true);
      }
      ctx.stroke();

      // Steel transmission frame tower rendering
      const drawFrameTower = (pX: number, pY: number) => {
        ctx.strokeStyle = "rgba(148, 163, 184, 0.82)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        // outer A frame
        ctx.moveTo(pX - 9, pY + 22);
        ctx.lineTo(pX, pY - 10);
        ctx.lineTo(pX + 9, pY + 22);
        // cross cross braces
        ctx.moveTo(pX - 5, pY + 11); ctx.lineTo(pX + 5, pY + 11);
        ctx.moveTo(pX - 2, pY - 1); ctx.lineTo(pX + 2, pY - 1);
        ctx.moveTo(pX - 9, pY + 22); ctx.lineTo(pX + 5, pY + 11);
        ctx.moveTo(pX + 9, pY + 22); ctx.lineTo(pX - 5, pY + 11);
        ctx.stroke();
      };

      const tower1X = transformerCenterX + 34;
      const tower1Y = transformerCenterY + 10;
      drawFrameTower(tower1X, tower1Y);

      // Stranded sag overhead distribution lines linking pylon to household glass LED bulb
      ctx.strokeStyle = activeStageId >= 8 ? "rgba(234, 179, 8, 0.9)" : "rgba(113, 113, 122, 0.4)";
      ctx.lineWidth = activeStageId >= 8 ? 2.0 : 1.3;
      ctx.beginPath();
      ctx.moveTo(transformerCenterX + 12, transformerCenterY);
      ctx.bezierCurveTo(
        transformerCenterX + 20, transformerCenterY + 3,
        tower1X - 8, tower1Y - 10,
        tower1X, tower1Y - 10
      );
      ctx.bezierCurveTo(
        tower1X + 14, tower1Y - 10 + 4,
        bulbCenterX - 20, bulbCenterY + 18,
        bulbCenterX - 10, bulbCenterY + 13
      );
      ctx.stroke();
      ctx.restore();


      // --- RENDER SPARKS ON OVERHEAD FEED NETS ---
      for (let i = electricityParticlesRef.current.length - 1; i >= 0; i--) {
        const ep = electricityParticlesRef.current[i];
        ep.life += updateStepMultiplier;
        ep.x += ep.vx * updateStepMultiplier;
        ep.y += ep.vy * updateStepMultiplier;
        ep.alpha = Math.max(0, 1.0 - ep.life / 60);

        if (ep.x > bulbCenterX - 10 || ep.life >= 60) {
          electricityParticlesRef.current.splice(i, 1);
          continue;
        }

        ctx.fillStyle = `rgba(56, 189, 248, ${ep.alpha * (activeStageId >= 6 ? 0.95 : 0.22)})`;
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, ep.size, 0, Math.PI * 2);
        ctx.fill();
      }


      // 11. TERMINAL BULB RENDER CHANNEL
      ctx.save();
      ctx.translate(bulbCenterX, bulbCenterY);

      // Glow layer backing
      if (activeStageId === 8) {
        const radiantCap = 80;
        const radialIlluminator = ctx.createRadialGradient(0, -9, 1, 0, -9, radiantCap);
        radialIlluminator.addColorStop(0, "rgba(253, 224, 71, 0.42)");
        radialIlluminator.addColorStop(0.4, "rgba(249, 115, 22, 0.16)");
        radialIlluminator.addColorStop(1, "rgba(4, 5, 8, 0)");

        ctx.fillStyle = radialIlluminator;
        ctx.beginPath();
        ctx.arc(0, -9, radiantCap, 0, Math.PI * 2);
        ctx.fill();
      }

      // Metal base cap threads
      ctx.fillStyle = activeStageId === 8 ? "rgba(212, 163, 115, 0.85)" : "rgba(100, 116, 139, 0.8)";
      ctx.fillRect(-10, 11, 20, 8);
      ctx.fillStyle = "rgba(71, 85, 105, 1)";
      ctx.fillRect(-7, 19, 14, 3);
      ctx.strokeStyle = "rgba(15, 23, 42, 0.5)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-10, 13); ctx.lineTo(10, 13);
      ctx.moveTo(-10, 16); ctx.lineTo(10, 16);
      ctx.stroke();

      // Neck insulator collar
      ctx.fillStyle = "rgba(241, 245, 249, 0.98)";
      ctx.beginPath();
      ctx.moveTo(-12, 11);
      ctx.lineTo(-7, 5);
      ctx.lineTo(7, 5);
      ctx.lineTo(12, 11);
      ctx.closePath();
      ctx.fill();

      // Glass contour
      ctx.strokeStyle = activeStageId === 8 ? "rgba(253, 224, 71, 0.95)" : "rgba(82, 82, 91, 0.5)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-7, 5);
      ctx.bezierCurveTo(-20, -6, -20, -24, 0, -26);
      ctx.bezierCurveTo(20, -24, 20, -6, 7, 5);
      ctx.closePath();
      ctx.stroke();

      // LED Support pins
      ctx.strokeStyle = activeStageId === 8 ? "rgba(253, 224, 71, 0.72)" : "rgba(113, 113, 122, 0.5)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-3, 5);
      ctx.lineTo(-3, -13);
      ctx.moveTo(3, 5);
      ctx.lineTo(3, -13);
      ctx.stroke();

      // Diode chips flat bar plate
      ctx.fillStyle = activeStageId === 8 ? "rgba(251, 146, 60, 0.95)" : "rgba(100, 116, 139, 0.9)";
      ctx.fillRect(-5, -15, 10, 2.5);

      // Radiant LED active bright emitter bead
      if (activeStageId === 8) {
        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#fde047";
        ctx.beginPath();
        ctx.arc(0, -16, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      }
      ctx.restore();


      // --- HIGHLIGHT CHANNELS GRAPHICS ---
      ctx.save();
      const drawStageHighlightBox = (id: number, rx: number, ry: number, rw: number, rh: number, color: string) => {
        if (activeStageId === id) {
          ctx.strokeStyle = color;
          ctx.lineWidth = 2.0;
          ctx.setLineDash([4, 4]);

          ctx.shadowBlur = 8;
          ctx.shadowColor = color;
          ctx.strokeRect(rx, ry, rw, rh);
          ctx.shadowBlur = 0;
          ctx.setLineDash([]);

          ctx.fillStyle = color;
          ctx.font = "bold 8px monospace";
          ctx.fillText(`STAGE ${id} ACTIVE`, rx + 4, ry - 5);
        }
      };

      // Map highlight nodes logically
      drawStageHighlightBox(1, coreCenterX - coreWidth * 0.5 - 2, coreCenterY - coreHeight * 0.5 - 2, coreWidth + 4, coreHeight + 4, "rgba(34, 197, 94, 0.85)");
      drawStageHighlightBox(2, coreCenterX - 25, coreCenterY - 35, 50, 70, "rgba(34, 211, 238, 0.85)");
      drawStageHighlightBox(3, coreCenterX + coreWidth * 0.4 + 2, coreCenterY - coreHeight * 0.24, boilerX - (coreCenterX + coreWidth * 0.4) - 4, coreHeight * 0.48, "rgba(249, 115, 22, 0.85)");
      drawStageHighlightBox(4, boilerX - 2, boilerTopY - 2, boilerW + 4, boilerH + 4, "rgba(255, 255, 255, 0.85)");
      drawStageHighlightBox(5, startX + 2, pipelineY - 8, pipelineEndX - startX + 16, 16, "rgba(168, 85, 247, 0.85)");
      drawStageHighlightBox(6, generatorCenterX - 24, generatorCenterY - 24, 48, 48, "rgba(59, 130, 246, 0.85)");
      drawStageHighlightBox(7, turbineCenterX - 20, condenserCenterY - 14, 40, 28, "rgba(34, 211, 238, 0.85)");
      drawStageHighlightBox(8, transformerCenterX - 16, transformerCenterY - 16, cw * 0.17, 50, "rgba(234, 179, 8, 0.85)");
      ctx.restore();


      // --- TECH OVERLAY BAR STATUS PANEL ---
      if (showFlowAnnotations) {
        ctx.save();
        ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
        ctx.fillRect(15, 15, 195, 45);
        ctx.strokeStyle = "rgba(59, 130, 246, 0.3)";
        ctx.strokeRect(15, 15, 195, 45);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 9px monospace";
        ctx.fillText("NUCLEAR ADAPTIVE TELEMETRY", 22, 28);

        ctx.fillStyle = "rgba(71, 85, 105, 1)";
        ctx.fillRect(22, 34, 180, 6);

        const fillWidth = (activeStageId / 8) * 180;
        const colorGrad = ctx.createLinearGradient(22, 0, 202, 0);
        colorGrad.addColorStop(0, "#22c55e"); // Green
        colorGrad.addColorStop(0.5, "#a855f7"); // Purple
        colorGrad.addColorStop(1, "#eab308"); // Gold

        ctx.fillStyle = colorGrad;
        ctx.fillRect(22, 34, fillWidth, 6);

        ctx.fillStyle = "#ffffff";
        ctx.font = "8px monospace";
        ctx.fillText(`Active: Stage ${activeStageId}`, 22, 52);
        ctx.fillText(`REACTIVITY: ${Math.round(coreFissionIntensity * 100)}%`, 110, 52);
        ctx.restore();
      }

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [activeStageId, isPlaying, isLooping, playbackSpeed, rxPowerSetting, controlRodsSetting, coolantCirculationRate, showFlowAnnotations]);

  // Handle click timeline jumps
  const handleStageJump = (idx: number) => {
    setActiveStageId(idx);
    setStageProgress(0);
    setIsPlaying(true);
  };

  const handlePrevStage = () => {
    setActiveStageId((prev) => Math.max(1, prev - 1));
    setStageProgress(0);
    setIsPlaying(true);
  };

  const handleNextStage = () => {
    setActiveStageId((prev) => Math.min(8, prev + 1));
    setStageProgress(0);
    setIsPlaying(true);
  };

  const handleResetParameters = () => {
    setActiveStageId(1);
    setStageProgress(0);
    setIsPlaying(true);
    setRxPowerSetting(100);
    setControlRodsSetting(20);
    setCoolantCirculationRate(100);
  };

  // Nuclear Quiz questions pool
  const QUIZ_QUESTIONS = [
    {
      q: "What subatomic projectile triggers and maintains the controlled nuclear fission chain reaction inside the reactor fuel rods?",
      a: ["Protons", "Thermal Neutrons", "Electrons", "Positrons"],
      c: 1,
      r: "Thermal neutrons strike uranium-235 atomic nuclei, splitting them and releasing further speed neutrons to sustain the chain reaction."
    },
    {
      q: "How do movable control rods regulate the atomic fission activity inside a nuclear reactor core?",
      a: [
        "By cooling down liquid fuel",
        "By absorbing free neutrons to damp chain reactions",
        "By increasing coolant volume flow",
        "By adding uranium enrichments"
      ],
      c: 1,
      r: "Control rods are made of neutron-absorbing materials (like cadmium or boron). Inserting them absorbs neutrons, reducing reaction speed."
    },
    {
      q: "Why does the primary coolant water loop require high pressures (e.g., 15 MPa) to operate safely?",
      a: [
        "To prevent water from boiling at high temperatures (allowing superheating)",
        "To transform water directly into steam inside the reactor",
        "To speed up neutron movement in uranium",
        "To lubricate primary feed loops"
      ],
      c: 0,
      r: "High pressure keeps the primary loop water liquid even at ~320°C, carrying maximum thermal density safely to the separate steam generator loop."
    }
  ];

  const handleQuizAnswer = (idx: number) => {
    setSelectedQuizAns(idx);
  };

  const submitQuizAnswer = () => {
    if (selectedQuizAns === null) return;
    setQuizSubmitted(true);
    if (selectedQuizAns === QUIZ_QUESTIONS[quizIndex].c) {
      setQuizScore((prev) => prev + 1);
      playNuclearEffect(660, "sine", 0.45, isMuted, 0.1);
    } else {
      playNuclearEffect(150, "sawtooth", 0.35, isMuted, 0.12);
    }
  };

  const handleNextQuiz = () => {
    setSelectedQuizAns(null);
    setQuizSubmitted(false);
    setQuizIndex((prev) => (prev + 1) % QUIZ_QUESTIONS.length);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-slate-100 font-sans">
      
      {/* LEFT COLUMN: Canvas and timeline controls (Col 8) */}
      <div className="lg:col-span-8 flex flex-col space-y-4">
        
        {/* Lab telemetry title bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800/40 p-4 rounded-2xl backdrop-blur-md">
          <div className="flex items-center space-x-3">
            <span className="p-2.5 rounded-xl bg-green-500/10 text-green-400 border border-green-500/20 animate-pulse">
              <Activity className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm font-black text-slate-100 tracking-wide font-display">NUCLEAR KINETICS SYSTEM ANALYSIS</h3>
              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">
                Controlled Uranium Fission & Saturated Vapor Phase Energy Converter
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800/60 font-mono text-[10px]">
            <span className="text-slate-400">Current Phase:</span>
            <span className="px-2 py-0.5 rounded-md bg-green-950 text-green-400 font-bold uppercase">
              {activeStage.energyType}
            </span>
          </div>
        </div>

        {/* Dynamic Canvas Simulation Stage viewport */}
        <div className="relative bg-zinc-950 rounded-3xl border border-slate-800/60 overflow-hidden shadow-2xl group h-[400px]">
          <canvas ref={canvasRef} className="w-full h-full block cursor-crosshair" />

          {/* Environmental parameters markers */}
          <div className="absolute top-4 right-4 flex flex-col space-y-2 pointer-events-none text-right">
            <div className="bg-slate-950/85 border border-slate-800/90 px-2.5 py-1 rounded-md text-[9px] font-mono flex items-center justify-end space-x-1.5 text-green-400">
              <Shield className="w-3 h-3 animate-pulse text-green-400" />
              <span>REACTOR CONTAINMENT: STABLE</span>
            </div>
            {controlRodsSetting > 80 && (
              <div className="bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-md text-[9px] font-mono flex items-center justify-end space-x-1.5 text-amber-400 animate-pulse">
                <span>SCRAM RETARD DETECTED (LOW RX)</span>
              </div>
            )}
          </div>

          {/* Absolute closed cycle flow status indicator */}
          <div className="absolute bottom-4 left-4 pointer-events-none bg-slate-950/90 border border-slate-800/80 px-3 py-1.5 rounded-md text-[10px] font-mono text-cyan-400 flex items-center space-x-2">
            <RefreshCw className="w-3.5 h-3.5 animate-spin-slow text-cyan-400" />
            <span>LATENT CONDENSATION CONDENSER CYCLE: ACTIVE</span>
          </div>
        </div>

        {/* 8-Stage Grid Timeline Steppers */}
        <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800/40 flex flex-col space-y-3.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400 font-bold uppercase tracking-wide">8-Stage Connected Atomic-to-Light Grid Chain</span>
            <span className="text-green-400 bg-green-950/30 px-2 py-0.5 rounded border border-green-500/20 font-bold">
              Stage {activeStageId} of 8
            </span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {NUCLEAR_STAGES.map((s) => {
              const works = s.id === activeStageId;
              const isPassed = s.id < activeStageId;

              return (
                <button
                  key={s.id}
                  onClick={() => handleStageJump(s.id)}
                  className={`
                    p-2 px-1 rounded-xl text-center border cursor-pointer transition-all duration-300 flex flex-col items-center justify-center relative overflow-hidden group
                    ${works 
                      ? "bg-slate-800 border-green-500 shadow-md text-green-450 shadow-green-500/15" 
                      : isPassed
                        ? "bg-slate-950/40 border-slate-850 text-slate-300"
                        : "bg-slate-1000 border-slate-950 text-slate-550 hover:text-slate-200 hover:bg-slate-900/60"
                    }
                  `}
                >
                  {/* Micro dynamic background matching current progress bar slider */}
                  {works && (
                    <motion.div 
                      className="absolute bottom-0 left-0 h-[3px] bg-green-500"
                      initial={{ width: "0%" }}
                      animate={{ width: `${stageProgress}%` }}
                      transition={{ duration: 0.1 }}
                    />
                  )}

                  <span className="text-base mb-1">{s.icon}</span>
                  <span className="text-[10px] font-bold font-mono">ST. {s.id}</span>
                  <span className="text-[9px] truncate w-full px-1 text-slate-450 group-hover:text-white hidden sm:block">
                    {s.title.split(" ")[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Physics Control panel & Playback Dashboard Deck */}
        <div className="bg-slate-900/80 p-5 rounded-3xl border border-slate-800/40 flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Deck 1: Stepper Controls */}
          <div className="flex items-center space-x-2.5">
            <button
              onClick={handlePrevStage}
              className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-350 transition-all cursor-pointer border border-slate-850"
              title="Previous Stage"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-3 px-5 rounded-2xl bg-green-500 hover:bg-green-600 text-slate-950 font-bold transition-all cursor-pointer flex items-center space-x-2"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span className="text-xs">PAUSE TIMELINE</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span className="text-xs">PLAY TIMELINE</span>
                </>
              )}
            </button>

            <button
              onClick={handleNextStage}
              className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-350 transition-all cursor-pointer border border-slate-850"
              title="Next Stage"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={handleResetParameters}
              className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-350 transition-all cursor-pointer border border-slate-850"
              title="Reset All Parameters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Deck 2: Sliders Speed controls */}
          <div className="flex flex-wrap items-center gap-6">
            {/* Speed selection */}
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-mono text-slate-400 font-bold">TIMELAPSE:</span>
              <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
                {[0.5, 1, 2].map((speed) => (
                  <button
                    key={speed}
                    onClick={() => setPlaybackSpeed(speed)}
                    className={`
                      px-2 py-0.5 text-[9px] font-mono font-bold rounded cursor-pointer transition-all
                      ${playbackSpeed === speed 
                        ? "bg-green-500 text-slate-950" 
                        : "text-slate-400 hover:text-slate-200"
                      }
                    `}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            </div>

            {/* Audio Muted controls */}
            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`
                p-2 rounded-xl border transition-all cursor-pointer flex items-center space-x-1.5 text-[10px] font-mono
                ${isMuted 
                  ? "bg-red-950/20 text-red-400 border-red-500/20 hover:bg-red-900/30" 
                  : "bg-slate-950 hover:bg-slate-850 text-slate-350 border-slate-800"
                }
              `}
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>MUTED</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-green-400 animate-pulse" />
                  <span>AUDIO ON</span>
                </>
              )}
            </button>

            {/* Telemetry annotations toggle */}
            <button
              onClick={() => setShowFlowAnnotations(!showFlowAnnotations)}
              className={`
                p-2 px-3 rounded-xl border transition-all cursor-pointer flex items-center space-x-1.5 text-[10px] font-mono
                ${showFlowAnnotations 
                  ? "bg-green-500/10 text-green-400 border-green-500/20 font-bold" 
                  : "bg-slate-950 hover:bg-slate-850 text-slate-350 border-slate-800"
                }
              `}
            >
              <Info className="w-3.5 h-3.5" />
              <span>{showFlowAnnotations ? "TELEMETRY ON" : "TELEMETRY OFF"}</span>
            </button>

            {/* Loop sequence toggle */}
            <button
              onClick={() => setIsLooping(!isLooping)}
              className={`
                p-2 px-3 rounded-xl border transition-all cursor-pointer flex items-center space-x-1.5 text-[10px] font-mono
                ${isLooping 
                  ? "bg-green-500/10 text-green-400 border-green-500/20 font-bold" 
                  : "bg-slate-950 hover:bg-slate-850 text-slate-350 border-slate-800"
                }
              `}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLooping && isPlaying ? "animate-spin" : ""}`} />
              <span>{isLooping ? "AUTO LOOP: ON" : "AUTO LOOP: OFF"}</span>
            </button>
          </div>
        </div>
      </div>


      {/* RIGHT COLUMN: Interactive variables control, Phase details, and Educational Mini Labs unit (Col 4) */}
      <div className="lg:col-span-4 flex flex-col space-y-4">
        
        {/* Active Stage educational details panel */}
        <div className="bg-slate-900/80 rounded-3xl border border-slate-800/40 p-5 backdrop-blur-md flex flex-col space-y-4">
          <div className="flex items-center space-x-2.5 pb-2.5 border-b border-slate-800/60">
            <span className="text-2xl">{activeStage.icon}</span>
            <div>
              <div className="text-[9px] font-bold font-mono text-green-400 uppercase tracking-widest">
                STAGE {activeStage.id} PARAMETERS
              </div>
              <h4 className="text-base font-bold text-slate-50 tracking-wide font-display">{activeStage.title}</h4>
            </div>
          </div>

          <div className="flex items-center justify-between bg-slate-950/60 p-3 rounded-xl border border-slate-850">
            <div className="flex flex-col">
              <span className="text-[9px] text-slate-400 font-mono uppercase tracking-wider">Sub-system Efficiency</span>
              <span className="text-sm font-black text-slate-100 font-mono mt-0.5">{activeStage.efficiency}</span>
            </div>
            <div className="flex flex-col text-right">
              <span className="text-[9px] text-slate-400 font-mono uppercase tracking-wider">Active State Input</span>
              <span className="text-xs bg-slate-900 border border-slate-800 text-slate-300 px-2 py-0.5 rounded font-bold font-mono mt-0.5 truncate max-w-[120px]" title={activeStage.energyType}>
                {activeStage.energyType.split(" ")[0]} Process
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Thermodynamic Mechanics:</span>
            <p className="text-xs text-slate-350 leading-relaxed font-light">{activeStage.description}</p>
          </div>

          {/* Core dynamic stat displays */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/60 flex flex-col space-y-1">
            <span className="text-[9px] text-slate-400 font-mono uppercase tracking-widest">{activeStage.statName}</span>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-black text-green-400 font-mono tracking-tight animate-pulse">
                {activeStage.getTargetStatVal(stageProgress, rxPowerSetting)}
              </span>
              <span className="text-[9px] text-slate-400 font-mono">{activeStage.statUnit}</span>
            </div>
          </div>
        </div>

        {/* Dynamic controls panel (Physics parameters adjustment) */}
        <div className="bg-slate-900/80 rounded-3xl border border-slate-800/40 p-5 backdrop-blur-md flex flex-col space-y-4">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center space-x-2 font-mono">
            <Sparkles className="w-4 h-4 text-green-400" />
            <span>REACTOR PHYSICS CALIBRATION LAB</span>
          </h4>

          {/* Slider 1: Uranium Reaction power */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-300">Uranium Core Enrichment (U-235)</span>
              <span className="text-green-400 font-bold font-mono">{rxPowerSetting}%</span>
            </div>
            <input 
              type="range"
              min="10"
              max="100"
              value={rxPowerSetting}
              onChange={(e) => setRxPowerSetting(Number(e.target.value))}
              className="w-full accent-green-500 h-1 rounded-lg cursor-pointer bg-slate-950"
            />
            <p className="text-[9px] text-slate-500 leading-tight">
              Regulator governs thermodynamic thermal release within isotopes inside uranium arrays.
            </p>
          </div>

          {/* Slider 2: Control Rods position */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-300">Control Rods Insertion Depth</span>
              <span className="text-sky-400 font-bold font-mono">{controlRodsSetting}% Depth</span>
            </div>
            <input 
              type="range"
              min="0"
              max="95"
              value={controlRodsSetting}
              onChange={(e) => setControlRodsSetting(Number(e.target.value))}
              className="w-full accent-cyan-500 h-1 rounded-lg cursor-pointer bg-slate-950"
            />
            <p className="text-[9px] text-slate-500 leading-tight">
              Inserting rods absorbs free subatomic neutrons, choking chain reactions to reduce reactor kinetic speeds. At 95%, SCRAM/thermal shutdown completes.
            </p>
          </div>

          {/* Slider 3: Primary Coolant circulation speed */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-300">Primary Water Pump Circulation</span>
              <span className="text-orange-400 font-bold font-mono">{coolantCirculationRate}% Speed</span>
            </div>
            <input 
              type="range"
              min="20"
              max="100"
              value={coolantCirculationRate}
              onChange={(e) => setCoolantCirculationRate(Number(e.target.value))}
              className="w-full accent-orange-500 h-1 rounded-lg cursor-pointer bg-slate-950"
            />
            <p className="text-[9px] text-slate-500 leading-tight">
              Controls high-pressure convection flow rates transferring thermal heat energy across loop shields.
            </p>
          </div>
        </div>

        {/* Educational STEM quiz challenge widget */}
        <div className="bg-slate-900/80 rounded-3xl border border-slate-800/40 p-5 backdrop-blur-md flex flex-col space-y-4">
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-800/50">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-200 flex items-center space-x-2 font-mono">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span>STEM ATOMIC REVIEW LABORATORY</span>
            </h4>
            <span className="text-[9px] font-mono bg-green-950 text-green-400 px-2 py-0.5 rounded border border-green-500/20 font-bold">
              KNOWLEDGE LAB
            </span>
          </div>

          <div className="space-y-3">
            <div className="text-xs text-slate-300 font-medium">
              <span className="text-green-400 font-bold font-mono mr-1">Q{quizIndex + 1}:</span>
              {QUIZ_QUESTIONS[quizIndex].q}
            </div>

            <div className="space-y-2">
              {QUIZ_QUESTIONS[quizIndex].a.map((opt, oIdx) => {
                const isSelected = selectedQuizAns === oIdx;
                const isCorrect = oIdx === QUIZ_QUESTIONS[quizIndex].c;

                return (
                  <button
                    key={oIdx}
                    disabled={quizSubmitted}
                    onClick={() => handleQuizAnswer(oIdx)}
                    className={`
                      w-full p-2.5 rounded-xl text-left text-xs transition-all duration-200 cursor-pointer border
                      ${isSelected 
                        ? quizSubmitted
                          ? isCorrect
                            ? "bg-green-500/10 border-green-500 text-green-400"
                            : "bg-red-500/10 border-red-500 text-red-400"
                          : "bg-slate-800 border-green-500 text-slate-100 font-bold"
                        : quizSubmitted && isCorrect
                          ? "bg-green-500/10 border-green-550 text-green-400"
                          : "bg-slate-950/60 border-slate-850 hover:bg-slate-900 text-slate-350"
                      }
                    `}
                  >
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Answer validation submission and review controls */}
            {quizSubmitted ? (
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-850 space-y-2">
                <div className={`text-[11px] font-bold font-mono uppercase ${selectedQuizAns === QUIZ_QUESTIONS[quizIndex].c ? "text-green-400" : "text-red-400"}`}>
                  {selectedQuizAns === QUIZ_QUESTIONS[quizIndex].c ? "✓ SUBATOMIC TARGET ACQUIRED" : "✗ ATOMIC FLUCTUATION ENCOUNTERED"}
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed">
                  {QUIZ_QUESTIONS[quizIndex].r}
                </p>
                <button
                  onClick={handleNextQuiz}
                  className="w-full text-center py-2 bg-slate-800 hover:bg-slate-700 text-green-400 font-bold rounded-lg text-xs cursor-pointer transition-all uppercase font-mono mt-1"
                >
                  LOAD NEXT PHYSICS REVIEW
                </button>
              </div>
            ) : (
              <button
                disabled={selectedQuizAns === null}
                onClick={submitQuizAnswer}
                className={`
                  w-full text-center py-2.5 font-bold rounded-xl text-xs transition-all uppercase font-mono cursor-pointer
                  ${selectedQuizAns !== null 
                    ? "bg-green-500 hover:bg-green-600 text-slate-950" 
                    : "bg-slate-950 border border-slate-900 text-slate-600 cursor-not-allowed"
                  }
                `}
              >
                SUBMIT TELEMETRY ANSWER
              </button>
            )}

            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1">
              <span>Scientific Review Score:</span>
              <span className="font-bold text-green-400 bg-green-950/30 px-2 py-0.5 rounded border border-green-500/10">
                {quizScore} points
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
