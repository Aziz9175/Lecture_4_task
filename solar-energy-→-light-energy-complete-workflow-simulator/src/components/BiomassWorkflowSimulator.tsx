import React, { useEffect, useRef, useState } from "react";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  Leaf, 
  Flame, 
  Wind, 
  Thermometer, 
  Gauge, 
  Zap, 
  Volume2, 
  VolumeX, 
  BookOpen, 
  Sparkles, 
  HelpCircle,
  TrendingUp,
  Settings,
  RefreshCw,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Web Audio sound synthesizer matching biomass thermodynamic combustion themes
const playBiomassChime = (freq: number, type: OscillatorType, duration: number, isMuted: boolean, gainVal = 0.08) => {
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
  getTargetStatVal: (progress: number, feedRate: number, moisture: number) => string | number;
}

const BIOMASS_STAGES: SimulatorStage[] = [
  {
    id: 1,
    title: "Biomass Yard",
    sub: "Chemical Potential Energy",
    icon: "🪵",
    energyType: "Stored Organic Chemical Bond",
    efficiency: "100%",
    description: "The biomass storage yard receives sustainable organic raw materials including forest wood chips, agricultural agricultural residues, and recovered crop husks. Each gram represents stored solar chemical energy.",
    glowColor: "rgba(132, 204, 22, 0.95)", // Lime Green
    accentClass: "border-lime-500 bg-lime-950/20 text-lime-400",
    statName: "Silo Stock Level",
    statUnit: "tonnes (Raw Wood)",
    getTargetStatVal: (p, fr) => {
      const base = 480 - (p * 0.15);
      return Math.round(base);
    }
  },
  {
    id: 2,
    title: "Feed Conveyor System",
    sub: "Mechanical Kinetic Material Flow",
    icon: "🚜",
    energyType: "Kinetic Solid Fuel Transport",
    efficiency: "97%",
    description: "An automated industrial rubber belt conveyor system moves the dry wood chips and agricultural pellets continuously toward the combustion chamber hopper. Fuel particles can be visually tracked as they travel.",
    glowColor: "rgba(101, 163, 13, 0.95)", // Darker Lime
    accentClass: "border-green-600 bg-green-950/20 text-green-400",
    statName: "Fuel Mass Feed Flow",
    statUnit: "kg/min (Dry Mass)",
    getTargetStatVal: (p, fr) => {
      return (24 * (fr / 100)).toFixed(1);
    }
  },
  {
    id: 3,
    title: "Combustion Grate Furnace",
    sub: "Chemical to Thermal Conversion",
    icon: "🔥",
    energyType: "Radiant Flame Heat",
    efficiency: "85%",
    description: "The organic biomass drops into the primary furnace grate, igniting gradually to form towering orange-red flames. High temperatures volatilize organic elements, generating intense radiative thermal waves.",
    glowColor: "rgba(249, 115, 22, 0.95)", // Orange-Red
    accentClass: "border-orange-500 bg-orange-950/20 text-orange-400",
    statName: "Combustion Grate Temp",
    statUnit: "°C (Core Fireplot)",
    getTargetStatVal: (p, fr, moist) => {
      const moistureDeduction = (moist / 100) * 180;
      const base = 680 + (fr / 100) * 240 - moistureDeduction;
      const wobble = Math.sin(p * 0.4) * 5;
      return Math.round(base + wobble);
    }
  },
  {
    id: 4,
    title: "Superheater Boiler Pool",
    sub: "Conductive Latent Boiling",
    icon: "🛢️",
    energyType: "Water to Saturated Vapor Enthalpy",
    efficiency: "89%",
    description: "High-heat gases envelop the industrial water tube boiler. Thermal energy is conductively absorbed, heating the liquid water to high temperatures. Billions of micro-bubbles rapidly expand and form dense steam.",
    glowColor: "rgba(249, 115, 22, 0.95)", // Strong Orange
    accentClass: "border-amber-500 bg-amber-950/20 text-amber-400",
    statName: "Saturated Steam Pressure",
    statUnit: "bar (Saturated Dome)",
    getTargetStatVal: (p, fr, moist) => {
      const heatFactor = (fr / 100) * (1 - moist / 250);
      const pr = 42 * heatFactor * (p / 100);
      return Math.min(65, pr).toFixed(1);
    }
  },
  {
    id: 5,
    title: "Vapor Pipeline & HP Turbine",
    sub: "Superheated Gas Expansion to Mechanical",
    icon: "⚙️",
    energyType: "HP Thermodynamic Steam Kinetic",
    efficiency: "44%",
    description: "Steam storms down the insulated pipeline with heavy visible turbulence. High kinetic velocities hit curved turbine rotor blades, turning the shaft to create rotating mechanical torque. Used steam drifts downward.",
    glowColor: "rgba(168, 85, 247, 0.95)", // Purple
    accentClass: "border-purple-500 bg-purple-950/20 text-purple-400",
    statName: "HP Turbine Axis Spin",
    statUnit: "RPM",
    getTargetStatVal: (p, fr, moist) => {
      const maxRpm = 3200 * (fr / 100) * (1 - moist / 300);
      return Math.round(maxRpm * (p / 100));
    }
  },
  {
    id: 6,
    title: "Electromagnetic Generator",
    sub: "AC Inductive Multi-Phase Magnetic Fields",
    icon: "⚡",
    energyType: "AC Substation Flux",
    efficiency: "97%",
    description: "The rotating steel shaft spins an electromagnetic rotor inside static outer copper conductor wire windings, cutting magnetic lines of force to generate alternating electrical current (AC).",
    glowColor: "rgba(59, 130, 246, 0.95)", // Blue Sparks
    accentClass: "border-blue-500 bg-blue-950/20 text-blue-400",
    statName: "Substation Active Wattage",
    statUnit: "kW Grid Feed",
    getTargetStatVal: (p, fr, moist) => {
      const flow = 1850 * (fr / 100) * (1 - moist / 300) * Math.min(1.0, p / 90);
      return Math.round(flow);
    }
  },
  {
    id: 7,
    title: "Recurrent Condenser",
    sub: "Closed-Loop Latent Cooling System",
    icon: "💧",
    energyType: "Recaptured Liquid Feedwater",
    efficiency: "100%",
    description: "Used steam releases latent heat in the vacuum condenser tube nest cooled by water circulating to the hyper-cool cooling towers. Condensed liquid water is returned back to the boiler pool to conserve water.",
    glowColor: "rgba(34, 211, 238, 0.95)", // Cool Cyan
    accentClass: "border-cyan-500 bg-cyan-950/20 text-cyan-400",
    statName: "Water Volumetric Reclaim Rate",
    statUnit: "L/s (Continuous)",
    getTargetStatVal: (p, fr, moist) => {
      const flow = 75 * (fr / 100) * (p / 100);
      return Math.round(flow);
    }
  },
  {
    id: 8,
    title: "Distribution Cable Grid",
    sub: "Electricity Grid Power Delivery",
    icon: "🗼",
    energyType: "Alternating Current Net Transmission",
    efficiency: "96%",
    description: "Substation electrical energy is stepped up via inductive transformers and sent down transmission wires on high-voltage grid pylons, instantly energizing the household LED bulb to glowing brilliance.",
    glowColor: "rgba(234, 179, 8, 0.95)", // Golden yellow
    accentClass: "border-yellow-500 bg-yellow-950/20 text-yellow-500",
    statName: "Grid Carrier Voltage Potential",
    statUnit: "V (Grid RMS)",
    getTargetStatVal: (p) => {
      return (240 * (p / 100)).toFixed(0);
    }
  }
];

export default function BiomassWorkflowSimulator() {
  const [activeStageId, setActiveStageId] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.5);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [stageProgress, setStageProgress] = useState<number>(0);

  // Interactive STEM Lab adjustments
  const [biomassFeedRate, setBiomassFeedRate] = useState<number>(100); // 10% - 150%
  const [biomassMoisture, setBiomassMoisture] = useState<number>(15); // 5% - 45% moisture content
  const [conveyorOperational, setConveyorOperational] = useState<boolean>(true);
  const [showFlowGuides, setShowFlowGuides] = useState<boolean>(true);

  // Quiz evaluation state
  const [selectedQuizAns, setSelectedQuizAns] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [quizScore, setQuizScore] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastTimeRef = useRef<number>(0);

  // Animation constants inside physics refs to avoid re-renders
  const turbineRotorAngle = useRef<number>(0);
  const steamWavePhase = useRef<number>(0);
  const furnaceHeatTime = useRef<number>(0);
  const conveyorBeltScroller = useRef<number>(0);

  // Solid wood chip particle arrays
  const woodChipsArray = useRef<{ x: number; y: number; angle: number; color: string; life: number; burnt: boolean }[]>([]);
  const flameParticles = useRef<{ x: number; y: number; vx: number; vy: number; r: number; alpha: number; maxLife: number; life: number }[]>([]);
  const boilerBubbles = useRef<{ x: number; y: number; vy: number; r: number; phase: number }[]>([]);
  const steamClouds = useRef<{ x: number; y: number; vx: number; vy: number; r: number; alpha: number; spin: number; spinSpeed: number; life: number; maxLife: number }[]>([]);
  const pipelineSteam = useRef<{ x: number; y: number; vx: number; r: number; alpha: number }[]>([]);
  const condenserDrops = useRef<{ x: number; y: number; vy: number; r: number; alpha: number }[]>([]);
  const gridSparks = useRef<{ x: number; y: number; vx: number; vy: number; size: number; alpha: number; life: number }[]>([]);

  const activeStage = BIOMASS_STAGES.find((s) => s.id === activeStageId) || BIOMASS_STAGES[0];

  // Sound triggers on stage activation shifts
  useEffect(() => {
    if (activeStageId === 1) {
      playBiomassChime(150, "sine", 0.4, isMuted, 0.12); // yard rustle hum
    } else if (activeStageId === 3) {
      playBiomassChime(220, "triangle", 0.18, isMuted, 0.08); // furnace flame crackle
    } else if (activeStageId === 5) {
      playBiomassChime(320, "sine", 0.35, isMuted, 0.06); // turbine whistling hum
    } else if (activeStageId === 8) {
      playBiomassChime(440, "sine", 0.5, isMuted, 0.1); // grid chime
    } else {
      playBiomassChime(262, "sine", 0.15, isMuted, 0.04);
    }
  }, [activeStageId]);

  // Main canvas animation loop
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

    // Populate initial wood chips on conveyor layout
    if (woodChipsArray.current.length === 0) {
      const count = 16;
      for (let i = 0; i < count; i++) {
        const offsetPct = i / count;
        // Wood colors ranging from oak, walnut, pine to straw husks
        const woodColors = ["#854d0e", "#a16207", "#ca8a04", "#713f12", "#b45309", "#d97706"];
        woodChipsArray.current.push({
          x: offsetPct, // represent conveyor journey ratio from 0 to 1
          y: 0, // variable drop offset
          angle: Math.random() * Math.PI * 2,
          color: woodColors[Math.floor(Math.random() * woodColors.length)],
          life: 0,
          burnt: false
        });
      }
    }

    // Populate boiler pool convective water bubbles
    if (boilerBubbles.current.length === 0) {
      for (let i = 0; i < 35; i++) {
        boilerBubbles.current.push({
          x: Math.random(),
          y: 0.25 + Math.random() * 0.65,
          vy: Math.random() * 0.35 + 0.12,
          r: Math.random() * 1.6 + 0.6,
          phase: Math.random() * Math.PI
        });
      }
    }

    const animate = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const elapsed = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      const cw = canvas.width / (window.devicePixelRatio || 1);
      const ch = 400; // static coordinate height of drawing canvas

      // Translucent black for smooth glowing tails
      ctx.fillStyle = "rgba(4, 5, 8, 0.38)";
      ctx.fillRect(0, 0, cw, ch);

      const updateStepMultiplier = playbackSpeed * 0.72;

      // Fuel combustion multipliers based on moisture settings (wetter fuel burns slower/cooler)
      const moistureCombustMultiplier = (100 - biomassMoisture) / 100;
      const effectiveFeedRate = (biomassFeedRate / 100) * moistureCombustMultiplier;

      // Progress the stage timeline sequentially
      if (isPlaying) {
        setStageProgress((prev) => {
          const increment = 0.23 * playbackSpeed * Math.max(0.12, effectiveFeedRate);
          const next = prev + increment;
          if (next >= 100) {
            setActiveStageId((prevId) => {
              if (prevId < 8) return prevId + 1;
              if (isLooping) return 1;
              setIsPlaying(false);
              return prevId;
            });
            return 0; // reset progress
          }
          return next;
        });
      }

      // Environmental layout markers:
      // LEFT: Biomass yard & conveyor chute
      const yardWidth = cw * 0.14;
      const yardHeight = ch * 0.35;
      const yardCenterX = cw * 0.10;
      const yardCenterY = ch * 0.32;

      const conveyorStartX = yardCenterX;
      const conveyorStartY = yardCenterY + 12;
      const conveyorEndX = cw * 0.28;
      const conveyorEndY = ch * 0.72;

      // Furnace floor grate
      const furnaceCenterX = conveyorEndX + 25;
      const furnaceFloorY = ch * 0.76;
      const furnaceCeilingY = ch * 0.44;
      const coreWidth = cw * 0.08;

      // Boiler secondary water stack
      const boilerX = cw * 0.385;
      const boilerW = cw * 0.11;
      const boilerH = ch * 0.42;
      const boilerBottomY = ch * 0.74;
      const boilerTopY = boilerBottomY - boilerH;
      const waterLineY = boilerTopY + boilerH * 0.46; // core water line

      // Steam lines
      const pipelineY = boilerTopY + 16;
      const pipelineEndX = cw * 0.54;
      const turbineCenterX = cw * 0.59;
      const turbineCenterY = ch * 0.38;

      const condenserCenterY = ch * 0.72;

      // RIGHT: Gen & grid pylons
      const generatorCenterX = cw * 0.725;
      const generatorCenterY = turbineCenterY - 8;

      const transformerCenterX = cw * 0.83;
      const transformerCenterY = generatorCenterY;

      const bulbCenterX = cw * 0.93;
      const bulbCenterY = generatorCenterY - 14;

      // Physics tracking updates
      furnaceHeatTime.current += 0.08 * updateStepMultiplier * Math.max(0.2, effectiveFeedRate);
      
      // Conveyor belt feed movement
      const beltPower = conveyorOperational ? (isPlaying ? 1 : 0.2) * (biomassFeedRate / 100) : 0;
      conveyorBeltScroller.current += beltPower * 2.5 * updateStepMultiplier;

      // Steam flows based on furnace combustion thermal releases
      let steamSpeed = 0.02;
      if (activeStageId >= 3) steamSpeed = 0.5 * effectiveFeedRate;
      if (activeStageId >= 4) steamSpeed = 1.5 * effectiveFeedRate;
      if (activeStageId >= 5) steamSpeed = 3.4 * effectiveFeedRate;
      steamWavePhase.current += steamSpeed * 0.085 * updateStepMultiplier;

      // HP Turbine blade spinning angular speed
      let turbineSpeed = 0.001;
      if (activeStageId >= 5) {
        turbineSpeed = 0.15 * effectiveFeedRate * (activeStageId === 5 ? (stageProgress / 100) : 1);
      }
      turbineRotorAngle.current += turbineSpeed * updateStepMultiplier;

      // --- POINT-LIGHT BULB EMISSION RADIAL OVERLAYS (Stage 8) ---
      // We implement a custom radial point light gradient on nearby parts & pipeline
      if (activeStageId === 8) {
        ctx.save();
        const rawProgress = stageProgress / 100;
        const beamIntensity = 0.44 * rawProgress * effectiveFeedRate;
        const illuminationRadius = 550;

        const radialGlow = ctx.createRadialGradient(
          bulbCenterX, bulbCenterY - 4, 1,
          bulbCenterX, bulbCenterY - 4, illuminationRadius
        );
        // glowing sun amber golden LED beam
        radialGlow.addColorStop(0, `rgba(253, 224, 71, ${beamIntensity})`);
        radialGlow.addColorStop(0.24, `rgba(234, 179, 8, ${beamIntensity * 0.55})`);
        radialGlow.addColorStop(0.65, `rgba(132, 204, 22, ${beamIntensity * 0.12})`); // biomass organic tone green trace
        radialGlow.addColorStop(1, "rgba(4, 5, 8, 0)");

        ctx.fillStyle = radialGlow;
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
      }


      // --- GENERATE ALL ADAPTIVE SYSTEM PARTICLES ---
      // Conveyor wood chips movement update
      // Wood chips travel along linear slope path from (conveyorStartX, conveyorStartY) to (conveyorEndX, conveyorEndY)
      for (let s of woodChipsArray.current) {
        if (conveyorOperational && isPlaying) {
          s.x += 0.004 * (biomassFeedRate / 100) * updateStepMultiplier;
          if (s.x > 1.0) {
            // Reached critical drop point! Drops directly onto primary furnace combustion grate floor
            s.x = 0;
            s.burnt = false;
            // Spawn some flames if grate Stage is active!
            if (activeStageId >= 3) {
              const spawnCount = Math.ceil(3 * effectiveFeedRate);
              for (let f = 0; f < spawnCount; f++) {
                flameParticles.current.push({
                  x: conveyorEndX + 15 + (Math.random() - 0.5) * 15,
                  y: furnaceFloorY - 4,
                  vx: (Math.random() - 0.5) * 1.5,
                  vy: -(Math.random() * 2.5 + 1.2) * (biomassFeedRate / 100),
                  r: Math.random() * 8 + 3,
                  alpha: 1.0,
                  maxLife: 30 + Math.random() * 20,
                  life: 0
                });
              }
            }
          }
        }
      }

      // Core Combustion Flames generation (Stage 3 Combustion physics)
      // Fuel burns gradually under moisture and feed rates parameters
      if (activeStageId >= 3 && Math.random() < 0.9) {
        const fireSpawnRate = Math.ceil(4 * effectiveFeedRate);
        for (let j = 0; j < fireSpawnRate; j++) {
          flameParticles.current.push({
            x: furnaceCenterX + (Math.random() - 0.5) * 25,
            y: furnaceFloorY - 5,
            vx: (Math.random() - 0.5) * 1.4,
            vy: -(Math.random() * 2.8 + 1.4) * (conveyorOperational ? 1.0 : 0.4),
            r: Math.random() * 7 + 3.5,
            alpha: 1.0,
            maxLife: 40 + Math.random() * 25,
            life: 0
          });
        }
      }

      // Boiler pool convective bubbling
      if (boilerBubbles.current.length > 0) {
        for (let b of boilerBubbles.current) {
          b.phase += 0.06;
          b.y -= b.vy * (0.85 + effectiveFeedRate * 1.8) * updateStepMultiplier;
          const bubbleY = boilerBottomY - b.y * (boilerH * 0.55);
          
          if (bubbleY < waterLineY) {
            // Reaches fluid surface! Turns into high pressure steam vapors (Stage 4 Boiling)
            if (activeStageId >= 4 && Math.random() < 0.65) {
              steamClouds.current.push({
                x: boilerX + b.x * boilerW,
                y: waterLineY - Math.random() * 4,
                vx: (Math.random() - 0.5) * 0.8,
                vy: -(Math.random() * 0.5 + 0.3) * effectiveFeedRate,
                r: Math.random() * 6.5 + 3,
                alpha: 0.94,
                spin: Math.random() * Math.PI,
                spinSpeed: (Math.random() - 0.5) * 0.025,
                life: 0,
                maxLife: 55 + Math.random() * 35
              });
            }
            // recycle
            b.y = 0.95;
            b.x = Math.random();
          }
        }
      }

      // Steam conduit linear particles (Stage 5)
      if (activeStageId >= 5 && Math.random() < 0.86) {
        pipelineSteam.current.push({
          x: boilerX + boilerW - 3,
          y: pipelineY + (Math.random() - 0.5) * 8,
          vx: (2.5 + Math.random() * 2.0) * effectiveFeedRate,
          r: Math.random() * 2.8 + 1.2,
          alpha: 1.0
        });
      }

      // Used turbine exhaust condenses into pure water droppings (Stage 7)
      if (activeStageId >= 5 && Math.random() < 0.85) {
        condenserDrops.current.push({
          x: turbineCenterX + (Math.random() - 0.5) * 24,
          y: turbineCenterY + 18,
          vy: Math.random() * 2.6 + 1.1,
          r: Math.random() * 1.8 + 0.8,
          alpha: 0.9
        });
      }

      // Generator electro-conductive blue spark particles (Stage 6)
      if (activeStageId === 6 && Math.random() < 0.8) {
        const theta = Math.random() * Math.PI * 2;
        gridSparks.current.push({
          x: generatorCenterX + Math.cos(theta) * 20,
          y: generatorCenterY + Math.sin(theta) * 20,
          vx: -Math.sin(theta) * 2.5,
          vy: Math.cos(theta) * 2.5,
          size: Math.random() * 1.8 + 0.5,
          alpha: 1.0,
          life: 0
        });
      }

      // Long distance grid cables transfer sparks (Stage 7 & 8)
      if (activeStageId >= 7 && Math.random() < 0.9) {
        gridSparks.current.push({
          x: generatorCenterX + 16,
          y: generatorCenterY,
          vx: 3.5 + Math.random() * 2.5,
          vy: (Math.random() - 0.5) * 0.15,
          size: Math.random() * 1.6 + 0.8,
          alpha: 1.0,
          life: 0
        });
      }


      // --- COMPONENT DESIGN RENDERING LINES ---

      // 1. STAGE 1: Biomass raw storage yard (LEFT)
      ctx.save();
      ctx.fillStyle = "rgba(24, 28, 20, 0.95)"; // earthy slate
      ctx.fillRect(yardCenterX - yardWidth * 0.5, yardCenterY - yardHeight * 0.5, yardWidth, yardHeight);
      ctx.strokeStyle = activeStageId === 1 ? "rgba(132, 204, 22, 0.82)" : "rgba(71, 85, 105, 0.45)";
      ctx.lineWidth = 2.2;
      ctx.strokeRect(yardCenterX - yardWidth * 0.5, yardCenterY - yardHeight * 0.5, yardWidth, yardHeight);

      // Silo graphic inside yard
      ctx.fillStyle = "rgba(40, 52, 40, 0.8)";
      ctx.fillRect(yardCenterX - 18, yardCenterY - yardHeight * 0.4, 36, yardHeight * 0.7);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.5)";
      ctx.strokeRect(yardCenterX - 18, yardCenterY - yardHeight * 0.4, 36, yardHeight * 0.7);

      // pile of wood organic raw logs
      ctx.fillStyle = "#a16207"; // Brown logs
      ctx.fillRect(yardCenterX - 12, yardCenterY + 12, 12, 6);
      ctx.fillRect(yardCenterX, yardCenterY + 15, 14, 5);
      ctx.fillStyle = "#854d0e";
      ctx.fillRect(yardCenterX - 6, yardCenterY + 8, 14, 5);

      // Stage identifier text on silo face
      ctx.font = "bold 8px font-mono, monospace";
      ctx.fillStyle = "rgba(132, 204, 22, 0.85)";
      ctx.fillText("RAW SILO", yardCenterX - 16, yardCenterY - 10);
      ctx.restore();


      // 2. STAGE 2: Interactive wood conveyor system moving continuously
      ctx.save();
      // Conveyor rubber track lines
      ctx.strokeStyle = "rgba(71, 85, 105, 0.8)";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(conveyorStartX, conveyorStartY);
      ctx.lineTo(conveyorEndX, conveyorEndY);
      ctx.stroke();

      // Scrolling rollers
      const rollerCount = 4;
      ctx.fillStyle = "rgba(148, 163, 184, 1)";
      for (let j = 0; j < rollerCount; j++) {
        const ratio = j / (rollerCount - 1);
        const rx = conveyorStartX + ratio * (conveyorEndX - conveyorStartX);
        const ry = conveyorStartY + ratio * (conveyorEndY - conveyorStartY);
        ctx.beginPath();
        // spins with conveyor belt scroller
        ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw active traveling wood chips on conveyor belt line
      // Track their continuous progression visually down the layout
      for (let s of woodChipsArray.current) {
        const cx = conveyorStartX + s.x * (conveyorEndX - conveyorStartX);
        const cy = conveyorStartY + s.x * (conveyorEndY - conveyorStartY) - 4;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(s.angle + (conveyorBeltScroller.current * 0.05));
        ctx.fillStyle = s.color;
        // tiny organic wood shape
        ctx.fillRect(-3, -2, 6, 3);
        ctx.restore();

        // Stage 2 indicator glowing halo
        if (activeStageId === 2 && Math.abs(s.x - (stageProgress / 100)) < 0.12) {
          ctx.strokeStyle = "rgba(132, 204, 22, 0.4)";
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.arc(cx, cy, 7, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();


      // 3. STAGE 3: Combustion grate chamber furnace processes
      ctx.save();
      // Outer alloy brick structure outline
      ctx.fillStyle = "rgba(20, 20, 24, 0.95)";
      ctx.fillRect(conveyorEndX + 5, furnaceCeilingY, coreWidth * 1.1, furnaceFloorY - furnaceCeilingY);
      ctx.strokeStyle = activeStageId === 3 ? "rgba(249, 115, 22, 0.82)" : "rgba(82, 82, 91, 0.45)";
      ctx.lineWidth = 2.0;
      ctx.strokeRect(conveyorEndX + 5, furnaceCeilingY, coreWidth * 1.1, furnaceFloorY - furnaceCeilingY);

      // Ash grate bottom floor layout
      ctx.fillStyle = "rgba(30, 25, 25, 1)";
      ctx.fillRect(conveyorEndX + 9, furnaceFloorY - 5, coreWidth * 1.0, 5);

      // Animate active flame particles
      for (let i = flameParticles.current.length - 1; i >= 0; i--) {
        const fp = flameParticles.current[i];
        fp.life += updateStepMultiplier;
        fp.x += fp.vx * updateStepMultiplier;
        fp.y += fp.vy * updateStepMultiplier;
        fp.alpha = Math.max(0, 1.0 - fp.life / fp.maxLife);

        if (fp.life >= fp.maxLife) {
          flameParticles.current.splice(i, 1);
          continue;
        }

        // Draw radial warm combustion flare
        const activeRadius = fp.r * (1 + (1 - fp.alpha) * 0.9);
        const flameGrad = ctx.createRadialGradient(
          fp.x, fp.y, 0,
          fp.x, fp.y, activeRadius
        );
        flameGrad.addColorStop(0, `rgba(254, 240, 138, ${fp.alpha})`); // hot yellow center
        flameGrad.addColorStop(0.35, `rgba(249, 115, 22, ${fp.alpha * 0.8})`); // orange
        flameGrad.addColorStop(0.8, `rgba(239, 68, 68, ${fp.alpha * 0.3})`); // crimson border
        flameGrad.addColorStop(1, "rgba(239, 68, 68, 0)");

        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.arc(fp.x, fp.y, activeRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shimmering air thermal waves lifting from furnace ceiling
      ctx.strokeStyle = `rgba(249, 115, 22, ${0.12 + Math.sin(furnaceHeatTime.current) * 0.08})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let rx = conveyorEndX + 15; rx <= conveyorEndX + 80; rx += 8) {
        const rxOffset = Math.sin(rx * 0.08 + furnaceHeatTime.current) * 4;
        ctx.moveTo(rx, furnaceCeilingY - 2);
        ctx.bezierCurveTo(rx + rxOffset, furnaceCeilingY - 10, rx - rxOffset, furnaceCeilingY - 18, rx, furnaceCeilingY - 25);
      }
      ctx.stroke();
      ctx.restore();


      // 4. STAGE 4: Superheater boiler secondary tank (Boiler & Steam)
      ctx.save();
      ctx.fillStyle = "rgba(18, 22, 28, 0.45)"; // metallics
      ctx.fillRect(boilerX, boilerTopY, boilerW, boilerH);

      // Boiler secondary water surface sinusoidal wave
      ctx.fillStyle = activeStageId >= 4 ? "rgba(14, 165, 233, 0.44)" : "rgba(100, 116, 139, 0.18)";
      ctx.beginPath();
      ctx.moveTo(boilerX, boilerBottomY);
      ctx.lineTo(boilerX, waterLineY);
      
      const boilerFreq = activeStageId >= 4 ? 0.08 : 0.04;
      const boilerAmp = activeStageId >= 4 ? 3.0 * effectiveFeedRate : 1.0;
      for (let bx = boilerX; bx <= boilerX + boilerW; bx += 5) {
        const wave = Math.sin(bx * boilerFreq + steamWavePhase.current * 0.34) * boilerAmp;
        ctx.lineTo(bx, waterLineY + wave);
      }
      ctx.lineTo(boilerX + boilerW, boilerBottomY);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = activeStageId >= 4 ? "rgba(186, 230, 253, 0.7)" : "rgba(100, 116, 139, 0.35)";
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Water heating orange gradient overlay (sensible temperature warming)
      if (activeStageId >= 3) {
        const warmIntensity = Math.min(0.68, (stageProgress / 100) * 0.6 + 0.08);
        ctx.fillStyle = `rgba(249, 115, 22, ${activeStageId === 3 ? warmIntensity : 0.46 * effectiveFeedRate})`;
        ctx.globalCompositeOperation = "source-atop";
        ctx.fillRect(boilerX, waterLineY - 10, boilerW, boilerBottomY - waterLineY + 20);
        ctx.globalCompositeOperation = "source-over";
      }

      // Drawing buoyancy water bubbles
      ctx.fillStyle = activeStageId >= 4 ? "rgba(255, 255, 255, 0.72)" : "rgba(186, 230, 253, 0.35)";
      for (let b of boilerBubbles.current) {
        const xb = boilerX + b.x * boilerW;
        const yb = boilerBottomY - (b.y * (boilerH * 0.52));
        const waveY = waterLineY + Math.sin(xb * boilerFreq + steamWavePhase.current * 0.34) * boilerAmp;
        if (yb > waveY) {
          ctx.beginPath();
          const bounceX = Math.sin(b.phase) * 2.0;
          ctx.arc(xb + bounceX, yb, b.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Render heavy steam vapors accumulating inside the top dome space (Stage 4 Steam Generator)
      for (let i = steamClouds.current.length - 1; i >= 0; i--) {
        const sc = steamClouds.current[i];
        sc.life += updateStepMultiplier;
        sc.x += sc.vx * updateStepMultiplier;
        sc.y += sc.vy * updateStepMultiplier;
        sc.spin += sc.spinSpeed * updateStepMultiplier;
        sc.alpha = Math.max(0, 1.0 - sc.life / sc.maxLife);

        if (sc.life >= sc.maxLife) {
          steamClouds.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(sc.x, sc.y);
        ctx.rotate(sc.spin);
        ctx.globalAlpha = sc.alpha * (activeStageId >= 4 ? 0.8 : 0.25);

        const cloudGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, sc.r);
        cloudGrad.addColorStop(0, "rgba(255, 255, 255, 0.85)"); // dense white nucleus
        cloudGrad.addColorStop(0.48, "rgba(241, 245, 249, 0.6)"); // light gray moisture
        cloudGrad.addColorStop(1, "rgba(203, 213, 225, 0)");
        ctx.fillStyle = cloudGrad;
        ctx.beginPath();
        ctx.arc(0, 0, sc.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Boiler frame outer envelope steel borders
      ctx.strokeStyle = activeStageId === 4 ? "rgba(249, 115, 22, 0.9)" : "rgba(100, 116, 139, 0.55)";
      ctx.lineWidth = 2.4;
      ctx.strokeRect(boilerX, boilerTopY, boilerW, boilerH);
      ctx.restore();


      // 5. THERMAL PIPELINES TRANSPARENT OUTLINES (Stage 5)
      ctx.save();
      const pipeH = 12;
      const startX = boilerX + boilerW;
      
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = activeStageId >= 5 ? "rgba(255, 255, 255, 0.85)" : "rgba(100, 116, 139, 0.45)";
      
      // Top pipenet boundaries
      ctx.beginPath();
      ctx.moveTo(startX, pipelineY - pipeH * 0.5);
      ctx.lineTo(pipelineEndX - 4, pipelineY - pipeH * 0.5);
      ctx.lineTo(turbineCenterX - 18, turbineCenterY - 22);

      // Bottom pipenet boundaries
      ctx.moveTo(startX, pipelineY + pipeH * 0.5);
      ctx.lineTo(pipelineEndX, pipelineY + pipeH * 0.5);
      ctx.lineTo(turbineCenterX - 22, turbineCenterY - 14);
      ctx.stroke();

      // Flowing turbulent steam inside pipes representation
      // We render solid scrolling sinuous lines
      if (activeStageId >= 4 && effectiveFeedRate !== 0) {
        ctx.save();
        const pipeGlowGrad = ctx.createLinearGradient(startX, pipelineY, pipelineEndX, pipelineY);
        pipeGlowGrad.addColorStop(0, "rgba(241, 245, 249, 0.82)");
        pipeGlowGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.96)");
        pipeGlowGrad.addColorStop(1, "rgba(224, 242, 254, 0.88)");

        ctx.strokeStyle = pipeGlowGrad;
        ctx.lineWidth = pipeH - 2.8;
        ctx.lineCap = "round";

        ctx.beginPath();
        let begunPoint = false;
        for (let px = startX + 2; px <= pipelineEndX; px += 4) {
          const ratio = (px - startX) / (pipelineEndX - startX);
          const waveScroll = Math.sin(ratio * 12.0 - steamWavePhase.current * 2.2) * 2.5;
          if (!begunPoint) {
            ctx.moveTo(px, pipelineY + waveScroll);
            begunPoint = true;
          } else {
            ctx.lineTo(px, pipelineY + waveScroll);
          }
        }
        ctx.lineTo(turbineCenterX - 19, turbineCenterY - 18);
        ctx.stroke();
        ctx.restore();
      }

      // Overhead pipeline individual steam particles tracking down the channel
      for (let i = pipelineSteam.current.length - 1; i >= 0; i--) {
        const p = pipelineSteam.current[i];
        p.x += p.vx * updateStepMultiplier;
        
        // Nozzle curve diagonal logic
        if (p.x > pipelineEndX) {
          const ratio = Math.min(1.0, (p.x - pipelineEndX) / (turbineCenterX - 19 - pipelineEndX));
          p.y = pipelineY + ratio * (turbineCenterY - 18 - pipelineY);
        } else {
          p.y = pipelineY;
        }
        p.alpha -= 0.014;

        if (p.x > turbineCenterX - 15 || p.alpha <= 0) {
          pipelineSteam.current.splice(i, 1);
          continue;
        }

        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * (activeStageId >= 5 ? 0.9 : 0.25)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();


      // 6. STAGE 5 CORE: HP Steam Turbine blades spins
      if (activeStageId >= 4 && steamSpeed > 0.1) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 1)";
        ctx.lineWidth = 4.0 * effectiveFeedRate;
        ctx.beginPath();
        ctx.moveTo(turbineCenterX - 18, turbineCenterY - 18);
        ctx.lineTo(turbineCenterX - 7, turbineCenterY - 5);
        ctx.stroke();
        ctx.restore();
      }

      // Spinning Turbine Housing & Blades
      ctx.save();
      ctx.translate(turbineCenterX, turbineCenterY);

      ctx.strokeStyle = activeStageId >= 5 ? "rgba(168, 85, 247, 0.88)" : "rgba(100, 116, 139, 0.4)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.stroke();

      // Shaft pin
      ctx.fillStyle = activeStageId >= 5 ? "rgba(168, 85, 247, 1)" : "rgba(100, 116, 139, 1)";
      ctx.beginPath();
      ctx.arc(0, 0, 4.0, 0, Math.PI * 2);
      ctx.fill();

      // Rotate curved reaction blades
      ctx.rotate(turbineRotorAngle.current * 1.6);
      for (let i = 0; i < 8; i++) {
        const bladeAngle = (i * Math.PI) / 4;
        ctx.rotate(bladeAngle);

        ctx.fillStyle = activeStageId >= 5 ? "rgba(168, 85, 247, 0.85)" : "rgba(148, 163, 184, 0.55)";
        ctx.beginPath();
        ctx.moveTo(2.4, 0);
        ctx.bezierCurveTo(7, -5, 15, -3, 18, 1);
        ctx.bezierCurveTo(12, 2.4, 7, 2.4, 2.4, 0);
        ctx.closePath();
        ctx.fill();

        ctx.rotate(-bladeAngle);
      }
      ctx.restore();

      // Escaping used steam down condenser (visibly moving after impact)
      if (activeStageId >= 5) {
        ctx.fillStyle = "rgba(241, 245, 249, 0.45)";
        ctx.beginPath();
        ctx.arc(turbineCenterX + Math.sin(timestamp * 0.04) * 3, turbineCenterY + 14, 5, 0, Math.PI * 2);
        ctx.fill();
      }


      // 7. STAGE 7: Latent Condenser Recirculation
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 40, 0.9)";
      ctx.fillRect(turbineCenterX - 18, condenserCenterY - 12, 36, 24);
      ctx.strokeStyle = activeStageId >= 7 ? "rgba(34, 211, 238, 0.85)" : "rgba(100, 116, 139, 0.45)";
      ctx.lineWidth = 1.8;
      ctx.strokeRect(turbineCenterX - 18, condenserCenterY - 12, 36, 24);

      // cooling conduits cooling lines
      ctx.strokeStyle = "rgba(34, 211, 238, 0.52)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let cy = condenserCenterY - 8; cy <= condenserCenterY + 8; cy += 4) {
        ctx.moveTo(turbineCenterX - 14, cy);
        ctx.lineTo(turbineCenterX + 14, cy);
      }
      ctx.stroke();

      // Falling condensation droplets
      for (let drop of condenserDrops.current) {
        drop.y += drop.vy * updateStepMultiplier;
        if (drop.y > condenserCenterY + 10) {
          drop.y = turbineCenterY + 18;
          drop.x = turbineCenterX + (Math.random() - 0.5) * 24;
        }
        ctx.fillStyle = `rgba(32, 211, 238, ${drop.alpha})`;
        ctx.beginPath();
        ctx.arc(drop.x, drop.y, drop.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Return recovery water pipe loops back to boiler pool
      ctx.strokeStyle = activeStageId >= 7 ? "rgba(14, 165, 233, 0.8)" : "rgba(100, 116, 139, 0.35)";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(turbineCenterX, condenserCenterY + 12);
      ctx.lineTo(turbineCenterX, condenserCenterY + 20);
      ctx.lineTo(boilerX + 15, condenserCenterY + 20);
      ctx.lineTo(boilerX + 15, boilerBottomY);
      ctx.stroke();

      // Water recycling indicators scrolling
      if (activeStageId >= 7) {
        ctx.fillStyle = "#38bdf8";
        const totalLen = 140;
        for (let d = 0; d < 4; d++) {
          const runFrac = ((timestamp * 0.045 + d * 35) % totalLen) / totalLen;
          const dist = runFrac * totalLen;

          let rx = turbineCenterX;
          let ry = condenserCenterY + 12;

          const link1 = 8;
          const link2 = link1 + (turbineCenterX - (boilerX + 15));

          if (dist < link1) {
            ry += dist;
          } else if (dist < link2) {
            ry += link1;
            rx -= (dist - link1);
          } else {
            ry += link1;
            rx = boilerX + 15;
            ry -= (dist - link2);
          }

          ctx.beginPath();
          ctx.arc(rx, ry, 2.0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();


      // 8. Mechanical rotating axis shaft linking turbine to Generator (Stage 5 & 6)
      ctx.save();
      ctx.strokeStyle = activeStageId >= 5 ? "rgba(168, 85, 247, 0.85)" : "rgba(100, 116, 139, 0.4)";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(turbineCenterX + 10, turbineCenterY);
      ctx.lineTo(generatorCenterX - 10, generatorCenterY);
      ctx.stroke();

      // Spinning line spirals wrapping shaft
      ctx.strokeStyle = activeStageId >= 5 ? "rgba(255, 255, 255, 0.9)" : "rgba(255, 255, 255, 0.12)";
      ctx.lineWidth = 1.5;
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


      // 9. STAGE 6: Alternating Induction Generator with magnets and coils
      ctx.save();
      ctx.fillStyle = "rgba(30, 41, 55, 0.5)";
      ctx.fillRect(generatorCenterX - 22, generatorCenterY - 22, 44, 44);
      ctx.strokeStyle = activeStageId >= 6 ? "rgba(59, 130, 246, 0.8)" : "rgba(100, 116, 139, 0.45)";
      ctx.lineWidth = 2.0;
      ctx.strokeRect(generatorCenterX - 22, generatorCenterY - 22, 44, 44);

      // Copper winding stators
      ctx.fillStyle = activeStageId >= 6 ? "rgba(249, 115, 22, 0.92)" : "rgba(180, 83, 9, 0.5)";
      ctx.fillRect(generatorCenterX - 16, generatorCenterY - 5, 32, 10);
      ctx.fillRect(generatorCenterX - 5, generatorCenterY - 16, 10, 32);

      // Central electromagnetic rotor magnet spins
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

      // Electromagnetic induction flux lines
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


      // 10. STAGE 8: Multi-Stage Step-Up Transformer pylons
      ctx.save();
      // substation transformers box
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

      // Pylon towers
      const drawFrameTower = (pX: number, pY: number) => {
        ctx.strokeStyle = "rgba(148, 163, 184, 0.82)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        // outer A frame
        ctx.moveTo(pX - 9, pY + 22);
        ctx.lineTo(pX, pY - 10);
        ctx.lineTo(pX + 9, pY + 22);
        // cross braces
        ctx.moveTo(pX - 5, pY + 11); ctx.lineTo(pX + 5, pY + 11);
        ctx.moveTo(pX - 2, pY - 1); ctx.lineTo(pX + 2, pY - 1);
        ctx.moveTo(pX - 9, pY + 22); ctx.lineTo(pX + 5, pY + 11);
        ctx.moveTo(pX + 9, pY + 22); ctx.lineTo(pX - 5, pY + 11);
        ctx.stroke();
      };

      const tower1X = transformerCenterX + 34;
      const tower1Y = transformerCenterY + 10;
      drawFrameTower(tower1X, tower1Y);

      // Sag overhead cables distributing to terminal house LED bulb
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


      // --- RENDER FLOW SPARKS ON OVERHEAD cables ---
      for (let i = gridSparks.current.length - 1; i >= 0; i--) {
        const ep = gridSparks.current[i];
        ep.life += updateStepMultiplier;
        ep.x += ep.vx * updateStepMultiplier;
        ep.y += ep.vy * updateStepMultiplier;
        ep.alpha = Math.max(0, 1.0 - ep.life / 60);

        if (ep.x > bulbCenterX - 10 || ep.life >= 60) {
          gridSparks.current.splice(i, 1);
          continue;
        }

        ctx.fillStyle = `rgba(50, 189, 248, ${ep.alpha * (activeStageId >= 6 ? 0.95 : 0.22)})`;
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, ep.size, 0, Math.PI * 2);
        ctx.fill();
      }


      // 11. FINAL STAGE: LIGHT BULB DEMORALIZED POINT LIGHT (Stage 8)
      ctx.save();
      ctx.translate(bulbCenterX, bulbCenterY);

      // Glow layer backing
      if (activeStageId === 8) {
        const radiantCap = 80;
        const radialIlluminator = ctx.createRadialGradient(0, -9, 1, 0, -9, radiantCap);
        radialIlluminator.addColorStop(0, "rgba(253, 224, 71, 0.44)");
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


      // --- GLOW HIGHLIGHT OUTLINE BOXES (8 sequential nodes active state feedback) ---
      ctx.save();
      const drawBoxGlow = (id: number, rx: number, ry: number, rw: number, rh: number, color: string) => {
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
          ctx.fillText(`STAGE ${id} RUNNING`, rx + 3, ry - 5);
        }
      };

      // Draw active highlighted nodes boxes
      drawBoxGlow(1, yardCenterX - yardWidth * 0.5 - 1, yardCenterY - yardHeight * 0.5 - 1, yardWidth + 2, yardHeight + 2, "rgba(132, 204, 22, 0.95)");
      drawBoxGlow(2, conveyorStartX + 2, conveyorStartY - 10, conveyorEndX - conveyorStartX - 4, conveyorEndY - conveyorStartY + 15, "rgba(101, 163, 13, 0.95)");
      drawBoxGlow(3, conveyorEndX + 4, furnaceCeilingY - 1, coreWidth * 1.1 + 2, furnaceFloorY - furnaceCeilingY + 2, "rgba(249, 115, 22, 0.95)");
      drawBoxGlow(4, boilerX - 3, boilerTopY - 3, boilerW + 6, boilerH + 6, "rgba(245, 158, 11, 0.95)");
      drawBoxGlow(5, turbineCenterX - 24, turbineCenterY - 24, 48, 48, "rgba(168, 85, 247, 0.95)");
      drawBoxGlow(6, generatorCenterX - 24, generatorCenterY - 24, 48, 48, "rgba(59, 130, 246, 0.95)");
      drawBoxGlow(7, turbineCenterX - 20, condenserCenterY - 14, 40, 28, "rgba(34, 211, 238, 0.95)");
      drawBoxGlow(8, transformerCenterX - 14, transformerCenterY - 14, transformerCenterX + 45 - (transformerCenterX - 14), 54, "rgba(234, 179, 8, 0.95)");
      ctx.restore();


      // --- RENDER FLOW STATUS BOX OVERLAY ---
      if (showFlowGuides) {
        ctx.save();
        ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
        ctx.fillRect(15, 15, 180, 48);
        ctx.strokeStyle = "rgba(132, 204, 22, 0.4)";
        ctx.lineWidth = 1.0;
        ctx.strokeRect(15, 15, 180, 48);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 9px font-mono, monospace";
        ctx.fillText("BIOMASS FEED METRIC", 22, 28);

        ctx.fillStyle = "rgba(100, 116, 139, 1)";
        ctx.fillRect(22, 34, 166, 6);

        const filledX = conveyorOperational ? (biomassFeedRate / 100) * 166 : 0;
        const speedGrad = ctx.createLinearGradient(22, 0, 188, 0);
        speedGrad.addColorStop(0, "#84cc16");
        speedGrad.addColorStop(0.5, "#f97316");
        speedGrad.addColorStop(1, "#38bdf8");
        ctx.fillStyle = speedGrad;
        ctx.fillRect(22, 34, Math.min(166, filledX), 6);

        ctx.fillStyle = "#a3e635";
        ctx.font = "8px monospace";
        ctx.fillText(`Air Temp: ${Math.round(480 + effectiveFeedRate * 250)}°C`, 22, 53);
        ctx.fillText(`Fuel Moist: ${biomassMoisture}%`, 110, 53);
        ctx.restore();
      }

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [activeStageId, isPlaying, isLooping, playbackSpeed, biomassFeedRate, biomassMoisture, conveyorOperational, showFlowGuides]);

  const jumpToStage = (id: number) => {
    setActiveStageId(id);
    setStageProgress(0);
    setIsPlaying(true);
  };

  const resetAll = () => {
    setActiveStageId(1);
    setStageProgress(0);
    setIsPlaying(true);
    setBiomassFeedRate(100);
    setBiomassMoisture(15);
    setConveyorOperational(true);
    playBiomassChime(150, "sine", 0.5, isMuted, 0.15);
  };


  // Biomass Quick Interactive Evaluation Quiz setup
  const BIOMASS_QUIZ = [
    {
      q: "What form of chemical energy is stored inside biomass fuel residues?",
      a: ["Nuclear potential forces", "Stored solar potential in chemical carbon bindings", "Conductive thermal kinetic flows", "Static electricity friction potentials"],
      correctIdx: 1,
      explanation: "Biomass materials store solar potential converted through photosynthesis into solid cellulose chemical carbon bonds."
    },
    {
      q: "How does rising biomass moisture content physically affect furnace combustion efficiency?",
      a: ["Wetter fuel increases peak flame temperatures", "Moisture content has zero effect on heat outputs", "Part of the burning energy is wasted evaporating fuel water content, cooling the furnace", "Moisture fully blocks steam generator latent transfers"],
      correctIdx: 2,
      explanation: "Volumetric biomass moisture content requires high heat energy simply to evaporate the water latency, significantly reducing core combustion thermodynamic outputs."
    },
    {
      q: "What is the primary visual flow path sequence correctly representing this physical workflow?",
      a: [
        "Uranium → Fusion → Steam → Kinetic Shaft → Gold Light",
        "Biomass Solid → Combustion Furnace → Heat → Water Steam → Rotating HP Blades → Magnetic Generator → Cables → LED Bulb Glow",
        "Hydro Dam → Head Gravity → Penstock → Generator AC sine-waves → Ambient Bulb",
        "Solar Silicon Photon → DC Current → Inverter Hub → Filament Spark"
      ],
      correctIdx: 1,
      explanation: "The complete visual sequence travels from raw biomass solid material through furnace combustion, boiler conductive boiling, steam pressure pipeline nozzle thrust, turbine mechanically rotating mechanical torque, induction coil AC generators, transmission cable nets, to Point-Light photon light output."
    }
  ];

  const handleSelectQuiz = (ansIdx: number) => {
    if (quizSubmitted) return;
    setSelectedQuizAns(ansIdx);
  };

  const submitAnswer = () => {
    if (selectedQuizAns === null || quizSubmitted) return;
    setQuizSubmitted(true);
    if (selectedQuizAns === BIOMASS_QUIZ[quizIndex].correctIdx) {
      setQuizScore((prev) => prev + 1);
      playBiomassChime(523.25, "sine", 0.35, isMuted, 0.1); // High pitch success
    } else {
      playBiomassChime(196, "sawtooth", 0.4, isMuted, 0.08); // Low pitch fail
    }
  };

  const nextQuiz = () => {
    setSelectedQuizAns(null);
    setQuizSubmitted(false);
    setQuizIndex((prev) => (prev + 1) % BIOMASS_QUIZ.length);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT & CENTER MAIN SIMULATOR SCREEN PANEL (9 columns wide) */}
      <div id="biomass-simulator-canvas-panel" className="lg:col-span-9 space-y-6">
        
        {/* UPPER STATUS STRIP HEADER */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 backdrop-blur-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-2.5">
                <span className="p-2 rounded-xl bg-lime-500/10 text-lime-400">
                  <Leaf className="w-5 h-5 animate-pulse" />
                </span>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-sans">
                    Biomass Energy → Light Energy Complete Workflow Simulator
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400">
                    Interactive laboratory tracing organic cellulose chemical potential into live point-light household LED photon release.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className={`p-2.5 rounded-xl border transition-all duration-300 hover:scale-105 cursor-pointer ${
                  isMuted 
                    ? "bg-red-950/20 text-red-400 border-red-900/60" 
                    : "bg-slate-850 text-slate-350 border-slate-750"
                }`}
                title={isMuted ? "Unmute sound effects" : "Mute sound effects"}
              >
                {isMuted ? <VolumeX className="w-4.5 h-4.5" /> : <Volume2 className="w-4.5 h-4.5" />}
              </button>
              <button
                onClick={resetAll}
                className="px-4 py-2 bg-slate-800 text-slate-200 border border-slate-755 rounded-xl hover:bg-slate-750 hover:text-white text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center space-x-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Lab</span>
              </button>
            </div>
          </div>
        </div>

        {/* PRIMARY CANVAS VIEWPORT STAGE CONTAINER */}
        <div className="bg-slate-950 border border-slate-900 rounded-3xl p-5 relative shadow-inner overflow-hidden">
          
          {/* TOP LINE INDICATOR WATERMARK */}
          <div className="absolute top-5 right-5 flex items-center space-x-2 text-slate-500 text-[10px] font-mono tracking-widest uppercase">
            <span className="w-2 h-2 rounded-full bg-lime-500 animate-ping" />
            <span>Biomass Power Grid Synchronous Live Model</span>
          </div>

          <canvas
            ref={canvasRef}
            className="w-full h-[360px] sm:h-[400px] rounded-2xl bg-slate-950 block border border-slate-900"
          />

          {/* CHIPS ON BOARD TRAJECTORY FLOW GUIDES */}
          <div className="absolute bottom-6 left-6 flex space-x-6 items-center flex-wrap gap-2 text-xs font-mono text-slate-400 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 backdrop-blur-md">
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-lime-500" />
              <span>1. Yard (Solid Cellulose)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
              <span>3. Flame Grate (Thermal)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
              <span>4. High-Pressure Steam</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
              <span>7. Recyclable Loop</span>
            </div>
          </div>
        </div>

        {/* SIMULATOR TIMELINE SEQUENTIAL NODES BANNER */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 backdrop-blur-xl">
          <div className="flex flex-col space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-mono text-slate-350 uppercase tracking-widest flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5 text-lime-400" />
                <span>Simulation Horizontal Timeline</span>
              </span>
              <span className="text-xs bg-slate-800 px-2.5 py-1 rounded-md text-slate-400 font-mono">
                Active Node: {activeStageId}/8
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              {BIOMASS_STAGES.map((stage) => {
                const isActive = stage.id === activeStageId;
                const isCompleted = stage.id < activeStageId;
                return (
                  <button
                    key={stage.id}
                    onClick={() => jumpToStage(stage.id)}
                    className={`
                      p-3 rounded-2xl text-left border transition-all duration-300 relative overflow-hidden group cursor-pointer
                      ${isActive 
                        ? "border-lime-500/80 bg-lime-950/20 text-white shadow-lg" 
                        : isCompleted
                          ? "border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700"
                          : "border-slate-900 bg-slate-950/40 text-slate-600 hover:border-slate-800"
                      }
                    `}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-lg">{stage.icon}</span>
                      <span className={`text-[9px] font-mono font-bold ${isActive ? "text-lime-400" : "text-slate-550"}`}>
                        0{stage.id}
                      </span>
                    </div>
                    <div className="mt-2.5 leading-snug">
                      <div className="text-[11px] font-bold truncate group-hover:text-white transition-colors">
                        {stage.title}
                      </div>
                      <div className="text-[9px] text-slate-500 truncate mt-0.5">
                        {stage.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* TIMELINE TRANSPORT CONTROL PANEL */}
            <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-850/60 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-3.5 justify-center md:justify-start w-full md:w-auto">
                <button
                  onClick={() => jumpToStage(Math.max(1, activeStageId - 1))}
                  disabled={activeStageId === 1}
                  className="p-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none rounded-xl border border-slate-800 text-slate-200 transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center space-x-2 cursor-pointer transition-all ${
                    isPlaying 
                      ? "bg-amber-600 hover:bg-amber-500 text-white shadow-md shadow-amber-950/20" 
                      : "bg-lime-600 hover:bg-lime-500 text-white shadow-md shadow-lime-955/20"
                  }`}
                >
                  {isPlaying ? <Pause className="w-4.5 h-4.5" /> : <Play className="w-4.5 h-4.5" />}
                  <span>{isPlaying ? "Pause Simulator" : "Activate Autoplay"}</span>
                </button>
                <button
                  onClick={() => jumpToStage(Math.min(8, activeStageId + 1))}
                  disabled={activeStageId === 8}
                  className="p-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none rounded-xl border border-slate-800 text-slate-200 transition-all cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* TIMELINE PROGRESS SUB-BAR DETAILS */}
              <div className="flex items-center space-x-5 w-full md:w-auto justify-end">
                <div className="flex items-center space-x-2.5">
                  <span className="text-[11px] font-mono text-slate-500 uppercase tracking-widest">
                    Node Progress:
                  </span>
                  <div className="w-24 bg-slate-800 h-2.5 rounded-full overflow-hidden border border-slate-750">
                    <div 
                      className="bg-lime-500 h-full rounded-full transition-all duration-100 ease-linear"
                      style={{ width: `${stageProgress}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-mono text-white font-bold min-w-[32px] text-right">
                    {Math.round(stageProgress)}%
                  </span>
                </div>

                <div className="flex items-center space-x-2 border-l border-slate-800 pl-4">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">
                    Looping:
                  </span>
                  <input
                    type="checkbox"
                    checked={isLooping}
                    onChange={(e) => setIsLooping(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-slate-800 bg-slate-900 text-lime-500 focus:ring-lime-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* STEP-BY-STEP DETAILED REPORT INFORMATION COMPONENT */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="flex items-center space-x-2">
              <span className="text-lg">{activeStage.icon}</span>
              <h3 className="text-base font-bold text-slate-100 font-sans">
                Stage {activeStage.id} of 8: {activeStage.title}
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              {activeStage.description}
            </p>

            <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-850/80 space-y-2.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 uppercase tracking-wider font-mono">
                  Primary Energy Medium Type:
                </span>
                <span className="text-lime-400 font-bold font-mono">
                  {activeStage.energyType}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs border-t border-slate-850/60 pt-2.5">
                <span className="text-slate-500 uppercase tracking-wider font-mono">
                  Thermodynamic Efficiency:
                </span>
                <span className="text-blue-400 font-bold font-mono">
                  {activeStage.efficiency}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-mono uppercase tracking-widest flex items-center space-x-2">
              <TrendingUp className="w-4.5 h-4.5 text-lime-400" />
              <span>Real-Time Science telemetry</span>
            </h3>

            <div className="space-y-3.5">
              <div className="flex items-center justify-between p-3.5 bg-slate-950/60 rounded-2xl border border-slate-850">
                <div>
                  <div className="text-[10px] text-slate-550 font-mono uppercase">
                    Stage Calculation Parameter
                  </div>
                  <div className="text-xs font-bold text-slate-220 mt-0.5">
                    {activeStage.statName}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-mono text-slate-550 uppercase">
                    Calculated Value
                  </div>
                  <div className="text-sm font-mono font-bold text-amber-400 mt-0.5 flex items-center justify-end space-x-1">
                    <span>
                      {activeStage.getTargetStatVal(stageProgress, biomassFeedRate, biomassMoisture)}
                    </span>
                    <span className="text-slate-450 font-normal text-[10px]">
                      {activeStage.statUnit}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-slate-950/60 rounded-2xl border border-slate-850 text-xs">
                <div>
                  <div className="text-[10px] text-slate-550 font-mono uppercase">
                    Secondary Feed State
                  </div>
                  <div className="text-xs font-bold text-slate-200 mt-0.5">
                    Conveyor Operational State
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-md text-[10px] uppercase font-mono font-bold ${
                  conveyorOperational ? "bg-green-950 text-green-400 border border-green-900/40" : "bg-red-950 text-red-400 border border-red-900/40"
                }`}>
                  {conveyorOperational ? "ACTIVE INLET FEED" : "FEED MANUALLY SUSPENDED"}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* RIGHT SIDE INTERACTIVE INSTRUMENT CONTROLS PANEL (3 columns wide) */}
      <div id="interactive-instrument-controls-panel" className="lg:col-span-3 space-y-6">
        
        {/* INTERACTIVE CONTROLS PANEL */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-6">
          <div className="flex items-center space-x-2 pb-2 border-b border-slate-800">
            <Settings className="w-4.5 h-4.5 text-lime-400 animate-spin" style={{ animationDuration: "6s" }} />
            <h2 className="text-sm font-bold text-white font-mono uppercase tracking-widest">
              Grate Lab Controls
            </h2>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-medium">Biomass Feed Speed Rate</span>
                <span className="text-lime-400 font-bold font-mono">{biomassFeedRate}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="150"
                value={biomassFeedRate}
                onChange={(e) => setBiomassFeedRate(Number(e.target.value))}
                className="w-full accent-lime-500 h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer"
              />
              <p className="text-[10px] text-slate-500 leading-tight">
                Controls the raw mass amount of organic wood chips fed down the conveyer belt. Higher rates fuel intense firepots.
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-850">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-medium">Fuel Moisture Content</span>
                <span className="text-amber-500 font-bold font-mono">{biomassMoisture}% H2O</span>
              </div>
              <input
                type="range"
                min="5"
                max="45"
                value={biomassMoisture}
                onChange={(e) => setBiomassMoisture(Number(e.target.value))}
                className="w-full accent-amber-500 h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer"
              />
              <p className="text-[10px] text-slate-500 leading-tight">
                Saturated wood chips take significant flame energy to evaporate water moisture load, dramatically cooling boiler output temperature.
              </p>
            </div>

            <div className="space-y-3.5 pt-4 border-t border-slate-850">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">Conveyor Motor Power</span>
                <button
                  onClick={() => setConveyorOperational(!conveyorOperational)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold tracking-wider cursor-pointer border transition-all ${
                    conveyorOperational 
                      ? "bg-green-950/40 text-green-400 border-green-800/40 hover:bg-green-900/30" 
                      : "bg-red-950/40 text-red-500 border-red-800/40 hover:bg-red-900/30"
                  }`}
                >
                  {conveyorOperational ? "RUNNING" : "STOPPED"}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">Show Flow Vectors</span>
                <button
                  onClick={() => setShowFlowGuides(!showFlowGuides)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold tracking-wider cursor-pointer border transition-all ${
                    showFlowGuides 
                      ? "bg-slate-800 text-white border-slate-700 hover:bg-slate-750" 
                      : "bg-slate-950 text-slate-500 border-slate-900 hover:bg-slate-900"
                  }`}
                >
                  {showFlowGuides ? "SHOWN" : "HIDDEN"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE EVALUATION QUIZ PANEL */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center space-x-2 pb-2 border-b border-slate-800">
            <BookOpen className="w-4.5 h-4.5 text-lime-400" />
            <h2 className="text-sm font-bold text-white font-mono uppercase tracking-widest">
              Lab Review Quiz
            </h2>
          </div>

          <div className="space-y-3.5">
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
              <span>QUESTION {quizIndex + 1}/{BIOMASS_QUIZ.length}</span>
              <span className="text-lime-400">Score: {quizScore}</span>
            </div>

            <p className="text-xs font-semibold text-slate-200 leading-snug">
              {BIOMASS_QUIZ[quizIndex].q}
            </p>

            <div className="space-y-2">
              {BIOMASS_QUIZ[quizIndex].a.map((option, idx) => {
                const isSelected = selectedQuizAns === idx;
                const isCorrect = idx === BIOMASS_QUIZ[quizIndex].correctIdx;
                let optClass = "border-slate-800 bg-slate-950/40 text-slate-350 hover:bg-slate-900/60 hover:text-white";
                if (isSelected) optClass = "border-lime-500 bg-lime-950/30 text-lime-300";
                if (quizSubmitted) {
                  if (isCorrect) optClass = "border-green-500 bg-green-950/40 text-green-400 font-bold";
                  else if (isSelected) optClass = "border-red-500 bg-red-950/40 text-red-400";
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectQuiz(idx)}
                    disabled={quizSubmitted}
                    className={`w-full p-3 rounded-2xl text-left text-xs border transition-all duration-200 cursor-pointer ${optClass}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {/* QUIZ SUBMISSION TRIGGERS */}
            <div className="pt-2">
              {!quizSubmitted ? (
                <button
                  onClick={submitAnswer}
                  disabled={selectedQuizAns === null}
                  className="w-full py-2 px-4 bg-lime-600 hover:bg-lime-500 disabled:opacity-30 disabled:pointer-events-none text-slate-950 font-bold rounded-xl text-xs sm:text-sm tracking-wider uppercase transition-all duration-200 cursor-pointer"
                >
                  Check Answer
                </button>
              ) : (
                <div className="space-y-3">
                  <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-850/80">
                    <span className="font-bold text-lime-400">Explanation: </span>
                    {BIOMASS_QUIZ[quizIndex].explanation}
                  </p>
                  <button
                    onClick={nextQuiz}
                    className="w-full py-2 px-4 bg-slate-800 hover:bg-slate-750 text-white font-bold rounded-xl text-xs sm:text-sm tracking-wider uppercase transition-all duration-200 cursor-pointer flex items-center justify-center space-x-1"
                  >
                    <span>Proceed to Next</span>
                    <RefreshCw className="w-3.5 h-3.5 ml-1 animate-spin" style={{ animationDuration: "4s" }} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
