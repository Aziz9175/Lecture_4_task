import React, { useEffect, useRef, useState } from "react";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  Flame, 
  Droplet,
  Wind,
  Settings,
  Cpu,
  RefreshCw,
  Gauge,
  Zap,
  Volume2,
  VolumeX,
  BookOpen,
  Info,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Thermometer,
  CloudLightning,
  Workflow
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Web Audio sound synthesizer matching thermal thermodynamic themes
const playThermalEffect = (freq: number, type: OscillatorType, duration: number, isMuted: boolean, gainVal = 0.08) => {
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
  getTargetStatVal: (progress: number, userHeat: number) => string | number;
}

const THERMAL_STAGES: SimulatorStage[] = [
  {
    id: 1,
    title: "Combustion Furnace",
    sub: "Chemical to Thermal Energy",
    icon: "🔥",
    energyType: "Chemical Potential to Radiant Heat",
    efficiency: "88%",
    description: "The combustion chamber burns fuel continuously. Active oxygenation sustains towering high-heat flames, releasing mass thermal potential energy. Radiant heat wave energy propagates directly into the boiler floor.",
    glowColor: "rgba(239, 68, 68, 0.95)", // Red-Orange
    accentClass: "border-red-500 bg-red-950/20 text-red-400",
    statName: "Furnace Flame Core Temperature",
    statUnit: "°C (Core Combust)",
    getTargetStatVal: (p, heat) => {
      const base = 750 + heat * 5.2;
      const wobble = Math.sin(p * 0.3) * 6;
      return (base + wobble).toFixed(0);
    }
  },
  {
    id: 2,
    title: "Industrial Boiler Pool",
    sub: "Conductive Heat Transfer",
    icon: "🛢️",
    energyType: "Sensible Water Heat",
    efficiency: "92%",
    description: "Thermal energy from the furnace conducts into the massive reservoir of liquid inside the boiler. As the fluid warms, water is brought closer to thermodynamic latency, releasing millions of rising convective micro-bubbles.",
    glowColor: "rgba(249, 115, 22, 0.95)", // Orange
    accentClass: "border-orange-500 bg-orange-950/20 text-orange-400",
    statName: "Water Medium Temperature",
    statUnit: "°C (Saturated)",
    getTargetStatVal: (p, heat) => {
      const multiplier = heat / 100;
      const maxTemp = 99.8 * multiplier;
      const t = p < 20 ? (20 + (p / 20) * (maxTemp - 20)) : maxTemp;
      return t.toFixed(1);
    }
  },
  {
    id: 3,
    title: "Steam Generator Dome",
    sub: "Phase Transition & Volumetric Expansion",
    icon: "💨",
    energyType: "Expanding Vapor Pressure",
    efficiency: "95%",
    description: "Sensible heat activates boiling. Liquid molecules undergo phase transitions, producing enormous dense white steam clouds. Confined to the upper pressure vessel dome, steam molecules expand and accumulate titanic kinetic pressure.",
    glowColor: "rgba(255, 255, 255, 0.95)", // White
    accentClass: "border-slate-300 bg-slate-800/40 text-slate-200",
    statName: "Boiler Internal Pressure",
    statUnit: "MPa (Mega Pascals)",
    getTargetStatVal: (p, heat) => {
      const baseFrac = p / 100;
      const limit = 4.2 * (heat / 100);
      return (baseFrac * limit).toFixed(2);
    }
  },
  {
    id: 4,
    title: "Insulated Steam Conduit",
    sub: "Thermodynamic Flow Velocity",
    icon: "🚇",
    energyType: "High-Pressure Gas Flow",
    efficiency: "97%",
    description: "Superheated, pressurized steam is unleashed into high-velocity pipe lanes. Insulated conduit tubes guide the swirling vapor down the pipeline with visible turbulence, transferring kinetic thermodynamic thrust directly toward the turbine nozzle.",
    glowColor: "rgba(224, 242, 254, 0.95)", // Soft sky elements
    accentClass: "border-sky-300 bg-sky-950/20 text-sky-200",
    statName: "Steam Expansion Flow Speed",
    statUnit: "km/h (Linear Velocity)",
    getTargetStatVal: (p, heat) => {
      const velocity = 250 + (p * 4.8) * (heat / 100);
      return Math.round(velocity);
    }
  },
  {
    id: 5,
    title: "High-Pressure Turbine",
    sub: "Thermodynamic Kinetic to Rotor Mechanical",
    icon: "⚙️",
    energyType: "Rotational Mechanical Torque",
    efficiency: "45%",
    description: "Superheated high-pressure steam strikes reactive turbine rotor blades at sonic velocities. Expansion forces spin the shaft, transforming vapor pressure into high-speed rotational mechanics. Steam remains visible downstream after the strike.",
    glowColor: "rgba(168, 85, 247, 0.95)", // Purple
    accentClass: "border-purple-500 bg-purple-950/20 text-purple-400",
    statName: "Turbine Rotor Speed",
    statUnit: "RPM (Angular Velocity)",
    getTargetStatVal: (p, heat) => {
      const rpm = 3000 * (heat / 100) * (p / 100);
      return Math.round(rpm);
    }
  },
  {
    id: 6,
    title: "Induction Generator",
    sub: "Mechanical Rotation to Electrical Power",
    icon: "⚡",
    energyType: "AC Electrical Flow",
    efficiency: "98%",
    description: "The high-speed turbine shaft spins high-flux magnetic rotors inside copper stator windings. Rotating magnetic lines of force cut across copper coils, generating alternating electrical current (AC). Blue energy fields form.",
    glowColor: "rgba(59, 130, 246, 0.95)", // Radiant Blue
    accentClass: "border-blue-500 bg-blue-950/20 text-blue-400",
    statName: "Generator Active Output",
    statUnit: "Megawatts (MW)",
    getTargetStatVal: (p, heat) => {
      const output = 420 * (heat / 100) * Math.min(1.0, (p / 90));
      return output.toFixed(1);
    }
  },
  {
    id: 7,
    title: "Latent Condenser Loop",
    sub: "Subtracted Phase Thermal Release",
    icon: "💧",
    energyType: "Latent Shunt Recirculation",
    efficiency: "100%",
    description: "Exhausted steam passes into the vacuum condenser. Cooling tower refrigerant spray absorbs latent enthalpy, condensing the steam back into pristine liquid water. A recirculation feed-pump returns the water into the boiler for a complete closed loop.",
    glowColor: "rgba(34, 211, 238, 0.95)", // Cyan
    accentClass: "border-cyan-500 bg-cyan-950/20 text-cyan-400",
    statName: "Condensation Recovery Volume",
    statUnit: "Litres/second (L/s)",
    getTargetStatVal: (p, heat) => {
      const recovery = 120 * (heat / 100) * (p / 100);
      return Math.round(recovery);
    }
  },
  {
    id: 8,
    title: "High-Voltage Grid",
    sub: "Grid Step-Up & Transmission Network",
    icon: "🗼",
    energyType: "Transmission Current Grid",
    efficiency: "96%",
    description: "Acquired electricity enters the substation step-up transformers and distributes along multi-phase cross-country transmission lattice towers, transporting high-voltage power instantly to illuminate the terminal household light bulb.",
    glowColor: "rgba(234, 179, 8, 0.95)", // Amber/Gold
    accentClass: "border-yellow-500 bg-yellow-950/20 text-yellow-400",
    statName: "Grid Alternating Potential",
    statUnit: "kV (Kilo-volts)",
    getTargetStatVal: (p, heat) => {
      return (345 * (p / 100)).toFixed(1);
    }
  }
];

export default function ThermalWorkflowSimulator() {
  const [activeStageId, setActiveStageId] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.5); // slider multiplier
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [stageProgress, setStageProgress] = useState<number>(0);
  
  // Interactive STEM Lab adjustments
  const [userHeatSetting, setUserHeatSetting] = useState<number>(100); // percentage heat input
  const [pressureReliefActive, setPressureReliefActive] = useState<boolean>(false);
  const [showTechAnnotations, setShowTechAnnotations] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastTimeRef = useRef<number>(0);
  
  // High-fidelity animation parameters refs
  const turbineAngleRef = useRef<number>(0);
  const steamPhaseRef = useRef<number>(0);
  const flameTimeRef = useRef<number>(0);
  const gateVentOffsetRef = useRef<number>(0);

  // Dynamic particle structures stored inside refs to bypass re-render overheads
  const fireParticles = useRef<{ x: number; y: number; vx: number; vy: number; size: number; alpha: number; maxLife: number; life: number }[]>([]);
  const boilerBubbles = useRef<{ x: number; y: number; speedY: number; r: number; wobble: number; wobbleSpeed: number }[]>([]);
  const steamClouds = useRef<{ x: number; y: number; vx: number; vy: number; size: number; alpha: number; spin: number; spinSpeed: number; life: number; maxLife: number }[]>([]);
  const pipelineSteam = useRef<{ x: number; y: number; vx: number; vy: number; r: number; alpha: number; life: number }[]>([]);
  const condenserDrops = useRef<{ x: number; y: number; vy: number; size: number; alpha: number }[]>([]);
  const gridSparks = useRef<{ x: number; y: number; vx: number; vy: number; size: number; alpha: number; life: number }[]>([]);

  const activeStage = THERMAL_STAGES.find((s) => s.id === activeStageId) || THERMAL_STAGES[0];

  // Sound triggers on stage activation shifts
  useEffect(() => {
    if (activeStageId === 1) {
      playThermalEffect(165, "triangle", 0.35, isMuted, 0.1);
    } else if (activeStageId === 3) {
      playThermalEffect(220, "sine", 0.45, isMuted, 0.12);
    } else if (activeStageId === 5) {
      playThermalEffect(380, "sawtooth", 0.25, isMuted, 0.05);
    } else if (activeStageId === 8) {
      playThermalEffect(440, "sine", 0.45, isMuted, 0.08);
    } else {
      playThermalEffect(260, "sine", 0.15, isMuted, 0.04);
    }
  }, [activeStageId]);

  // Main Canvas Physics & Multi-Stage Rendering Loop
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
      ctx.scale(dpr, dpr);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Populate initial state water bubbles inside boiler
    if (boilerBubbles.current.length === 0) {
      for (let i = 0; i < 35; i++) {
        boilerBubbles.current.push({
          x: Math.random(), // percentage of boiler width, will map later
          y: 0.2 + Math.random() * 0.62, // vertical height percent from water level
          speedY: Math.random() * 0.35 + 0.15,
          r: Math.random() * 1.8 + 0.6,
          wobble: Math.random() * Math.PI,
          wobbleSpeed: Math.random() * 0.05 + 0.01
        });
      }
    }

    const animate = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const elapsed = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      const cw = canvas.width / (window.devicePixelRatio || 1);
      const ch = canvas.height / (window.devicePixelRatio || 1);

      // Wipe background
      ctx.fillStyle = "rgba(4, 4, 6, 0.35)"; // subtle trailing for speed
      ctx.fillRect(0, 0, cw, ch);

      const updateStep = playbackSpeed * 0.75;

      // Handle Autoplay Stage sequence timeline
      if (isPlaying) {
        setStageProgress((prev) => {
          const next = prev + 0.22 * playbackSpeed * (userHeatSetting / 100);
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

      // Dynamic calculation constants for plant positions
      // LEFT boiler tank segment
      const furnaceX = cw * 0.12;
      const furnaceFloorY = ch * 0.74;
      const furnaceCeilingY = ch * 0.53;
      
      const boilerX = cw * 0.23;
      const boilerW = cw * 0.11;
      const boilerH = ch * 0.44;
      const boilerBottomY = ch * 0.72;
      const boilerTopY = boilerBottomY - boilerH;
      const waterLineY = boilerTopY + boilerH * 0.45; // water filled to 45% of height

      // CENTER turbine and condenser segment
      const pipelineY = boilerTopY + 18;
      const pipeEndX = cw * 0.44;
      const turbineCenterX = cw * 0.48;
      const turbineCenterY = ch * 0.42;
      
      const condenserCenterY = ch * 0.70;
      
      // RIGHT generation and transmission
      const generatorCenterX = cw * 0.65;
      const generatorCenterY = turbineCenterY - 10;
      
      const transformerCenterX = cw * 0.78;
      const transformerCenterY = generatorCenterY;
      
      const bulbCenterX = cw * 0.90;
      const bulbCenterY = generatorCenterY - 10;

      // INTERACTIVE/KINETIC SPEEDS
      let heatFactor = userHeatSetting / 100;
      if (pressureReliefActive) heatFactor *= 0.4; // bleeds internal thermal energy
      
      // Flame animation phase
      flameTimeRef.current += 0.08 * updateStep * heatFactor;
      
      // Steam phase (pipeline movement velocity)
      // Flows rapidly if heat is high and stages 3+ are active
      let targetSteamSpeed = 0.02;
      if (activeStageId >= 3) targetSteamSpeed = 0.5 * heatFactor;
      if (activeStageId >= 4) targetSteamSpeed = 1.8 * heatFactor;
      if (activeStageId >= 5) targetSteamSpeed = 3.6 * heatFactor;
      steamPhaseRef.current += targetSteamSpeed * 0.085 * updateStep;

      // Turbine rotation speed based on physics flow
      let targetRotSpeed = 0.001;
      if (activeStageId >= 5) {
        targetRotSpeed = 0.14 * heatFactor * (activeStageId === 5 ? (stageProgress / 100) : 1);
      }
      turbineAngleRef.current += targetRotSpeed * updateStep;

      // Pressure relief blow off vent lift
      if (pressureReliefActive) {
        gateVentOffsetRef.current += (20 - gateVentOffsetRef.current) * 0.12;
      } else {
        gateVentOffsetRef.current += (0 - gateVentOffsetRef.current) * 0.12;
      }

      // --- POINT-LIGHT ENVIRONMENTAL ROOM LIGHTING DOME ---
      // Point light center is set at bulbCenterY. Brightness increases progressively in State 8
      if (activeStageId === 8) {
        ctx.save();
        const activeFrac = stageProgress / 100;
        const beamIntensity = 0.42 * activeFrac;
        const radLimit = 520;

        const radialGlow = ctx.createRadialGradient(
          bulbCenterX, bulbCenterY - 8, 2,
          bulbCenterX, bulbCenterY - 8, radLimit
        );
        radialGlow.addColorStop(0, `rgba(253, 224, 71, ${beamIntensity})`); // warm amber white core
        radialGlow.addColorStop(0.22, `rgba(249, 115, 22, ${beamIntensity * 0.65})`); // hot copper transition
        radialGlow.addColorStop(0.5, `rgba(239, 68, 68, ${beamIntensity * 0.22})`); // cooling furnace crimson
        radialGlow.addColorStop(0.85, `rgba(15, 23, 42, ${beamIntensity * 0.03})`); // room border shadows
        radialGlow.addColorStop(1, "rgba(5, 5, 8, 0)"); // full black fade

        ctx.fillStyle = radialGlow;
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
      }

      // --- GENERATE ALL ADAPTIVE FLUID PARTICLES ---
      // A. Stage 1 Flame particles (Chemical source)
      if (Math.random() < 0.88) {
        const pCount = Math.ceil(3 * heatFactor);
        for (let j = 0; j < pCount; j++) {
          fireParticles.current.push({
            x: furnaceX + (Math.random() - 0.5) * (cw * 0.07),
            y: furnaceFloorY - 1,
            vx: (Math.random() - 0.5) * 1.5,
            vy: -(Math.random() * 2.8 + 1.2) * heatFactor,
            size: Math.random() * 8 + 3,
            alpha: 1.0,
            maxLife: 35 + Math.random() * 25,
            life: 0
          });
        }
      }

      // Boiler Bubbles mapping and transition to steam
      if (boilerBubbles.current.length > 0) {
        for (let b of boilerBubbles.current) {
          // Bubbles wobble left and right, float upwards
          b.wobble += b.wobbleSpeed;
          // floats faster as heat intensifies!
          b.y -= b.speedY * (0.8 + heatFactor * 1.8) * updateStep;
          
          // Reset when exceeding water level line
          const actualYCoord = boilerBottomY - (b.y * (boilerH * 0.55));
          if (actualYCoord < waterLineY) {
            // Reached surface! Spawns a steam vapor particle if heat is boiling (Stage 3+)
            if (activeStageId >= 3 && Math.random() < 0.6) {
              steamClouds.current.push({
                x: boilerX + b.x * boilerW,
                y: waterLineY - Math.random() * 4,
                vx: (Math.random() - 0.5) * 0.8,
                vy: -(Math.random() * 0.6 + 0.3) * heatFactor,
                size: Math.random() * 6 + 4,
                alpha: 0.95,
                spin: Math.random() * Math.PI,
                spinSpeed: (Math.random() - 0.5) * 0.03,
                life: 0,
                maxLife: 60 + Math.random() * 40
              });
            }
            // Recycle bubble to boiler bottom
            b.y = 0.95;
            b.x = Math.random();
          }
        }
      }

      // Relief Valve Blowoff Steam Vent
      if (pressureReliefActive && Math.random() < 0.75) {
        const blowCount = 4;
        for (let j = 0; j < blowCount; j++) {
          steamClouds.current.push({
            x: boilerX + boilerW * 0.5,
            y: boilerTopY - 10,
            vx: (Math.random() - 0.6) * 3,
            vy: -(Math.random() * 5 + 3), // rapid upwards blowoff jet
            size: Math.random() * 7 + 4,
            alpha: 0.88,
            spin: Math.random(),
            spinSpeed: 0.05,
            life: 0,
            maxLife: 45
          });
        }
      }

      // Stage 4: Steam Pipeline active particles tracking downstream paths
      if (activeStageId >= 4 && Math.random() < 0.9) {
        const loopVolume = Math.ceil(3 * heatFactor);
        for (let idx = 0; idx < loopVolume; idx++) {
          pipelineSteam.current.push({
            x: boilerX + boilerW - 5,
            y: pipelineY + (Math.random() - 0.5) * 10,
            vx: (2.2 + Math.random() * 1.8) * heatFactor,
            vy: 0,
            r: Math.random() * 3.2 + 1.2,
            alpha: 0.98,
            life: 0
          });
        }
      }

      // Stage 7: Water droplet condensation collection
      if (activeStageId >= 5 && Math.random() < 0.8) {
        condenserDrops.current.push({
          x: turbineCenterX + (Math.random() - 0.5) * 28,
          y: turbineCenterY + 22,
          vy: Math.random() * 2.5 + 1.0,
          size: Math.random() * 2 + 1,
          alpha: 0.9
        });
      }

      // Stage 6 Electrodynamics field sparkles
      if (activeStageId === 6 && Math.random() < 0.85) {
        const theta = Math.random() * Math.PI * 2;
        gridSparks.current.push({
          x: generatorCenterX + Math.cos(theta) * 24,
          y: generatorCenterY + Math.sin(theta) * 24,
          vx: -Math.sin(theta) * 2.5,
          vy: Math.cos(theta) * 2.5,
          size: Math.random() * 2.2 + 0.8,
          alpha: 1.0,
          life: 0
        });
      }

      // Stage 7 & 8 Transmission line neon bleeps
      if (activeStageId >= 7 && Math.random() < 0.95) {
        gridSparks.current.push({
          x: generatorCenterX + 15,
          y: generatorCenterY,
          vx: (3.5 + Math.random() * 2.5),
          vy: (Math.random() - 0.5) * 0.15,
          size: Math.random() * 1.8 + 0.9,
          alpha: 1.0,
          life: 0
        });
      }


      // --- GRAPHICS RENDER CHANNELS ---

      // 1. Stage 1 Furnace Concrete Wall and flaming burning core
      ctx.save();
      // Render combustor floor backing
      ctx.fillStyle = "rgba(24, 20, 20, 0.95)";
      ctx.fillRect(furnaceX - (cw * 0.08), furnaceCeilingY, cw * 0.16, furnaceFloorY - furnaceCeilingY);
      ctx.strokeStyle = activeStageId === 1 ? "rgba(239, 68, 68, 0.8)" : "rgba(82, 82, 91, 0.4)";
      ctx.lineWidth = 2.0;
      ctx.strokeRect(furnaceX - (cw * 0.08), furnaceCeilingY, cw * 0.16, furnaceFloorY - furnaceCeilingY);

      // Symmetrize fireplace coal grates
      ctx.fillStyle = "rgba(40, 30, 30, 1)";
      ctx.fillRect(furnaceX - (cw * 0.07), furnaceFloorY - 6, cw * 0.14, 6);
      
      // Update fire particles positions and render thermal flame textures
      for (let i = fireParticles.current.length - 1; i >= 0; i--) {
        const fp = fireParticles.current[i];
        fp.life += updateStep;
        fp.x += fp.vx * updateStep;
        fp.y += fp.vy * updateStep;
        fp.alpha = 1 - fp.life / fp.maxLife;

        if (fp.life >= fp.maxLife) {
          fireParticles.current.splice(i, 1);
          continue;
        }

        // Draw shifting heat plume radial color
        const baseColorVal = Math.floor(fp.alpha * 255);
        const heatRadValue = fp.size * (1 + (1 - fp.alpha) * 1.2);
        const gradFlame = ctx.createRadialGradient(
          fp.x, fp.y, 0,
          fp.x, fp.y, heatRadValue
        );
        gradFlame.addColorStop(0, `rgba(254, 240, 138, ${fp.alpha})`); // yellow core
        gradFlame.addColorStop(0.3, `rgba(249, 115, 22, ${fp.alpha * 0.85})`); // fiery orange
        gradFlame.addColorStop(0.75, `rgba(220, 38, 38, ${fp.alpha * 0.35})`); // crimson edges
        gradFlame.addColorStop(1, "rgba(220, 38, 38, 0)");

        ctx.fillStyle = gradFlame;
        ctx.beginPath();
        ctx.arc(fp.x, fp.y, heatRadValue, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shimmering air heat waves rising on top of furnace wall
      ctx.strokeStyle = `rgba(239, 68, 68, ${0.15 + Math.sin(flameTimeRef.current) * 0.08})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let rx = furnaceX - 40; rx <= furnaceX + 40; rx += 8) {
        const rxOffset = Math.sin(rx * 0.06 + flameTimeRef.current) * 6;
        ctx.moveTo(rx, furnaceCeilingY - 2);
        ctx.bezierCurveTo(rx + rxOffset, furnaceCeilingY - 14, rx - rxOffset, furnaceCeilingY - 25, rx, furnaceCeilingY - 35);
      }
      ctx.stroke();
      ctx.restore();


      // 2. STAGE 2 & 3: Boiler vessel tank structure + Bubbles + Dense Steam Phase
      ctx.save();
      // Outer steel boiler casing
      ctx.fillStyle = "rgba(20, 24, 30, 0.45)"; // alloy backing
      ctx.fillRect(boilerX, boilerTopY, boilerW, boilerH);
      
      // Draw standard fluid wave in bottom of boiler vessel
      ctx.fillStyle = activeStageId >= 2 ? "rgba(14, 165, 233, 0.45)" : "rgba(59, 130, 246, 0.15)";
      ctx.beginPath();
      ctx.moveTo(boilerX, boilerBottomY);
      ctx.lineTo(boilerX, waterLineY);
      // Sinusoidal active boiling surface curves
      const waveFreq = activeStageId >= 3 ? 0.09 : 0.045;
      const waveAmp = activeStageId >= 3 ? 3.5 * heatFactor : 1.2;
      for (let bx = boilerX; bx <= boilerX + boilerW; bx += 5) {
        const offsetRatio = (bx - boilerX) / boilerW;
        const wave = Math.sin(bx * waveFreq + steamPhaseRef.current * 0.4) * waveAmp;
        ctx.lineTo(bx, waterLineY + wave);
      }
      ctx.lineTo(boilerX + boilerW, boilerBottomY);
      ctx.closePath();
      ctx.fill();

      // Liquid boiling outline highlight
      ctx.strokeStyle = activeStageId >= 3 ? "rgba(186, 230, 253, 0.72)" : "rgba(34, 211, 238, 0.3)";
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Liquid temperature color overlay (warms up orange in Stage 2)
      if (activeStageId >= 2) {
        const warmIntensity = Math.min(0.68, (stageProgress / 100) * 0.6 + 0.08);
        ctx.fillStyle = `rgba(249, 115, 22, ${activeStageId === 2 ? warmIntensity : 0.48 * heatFactor})`;
        ctx.globalCompositeOperation = "source-atop";
        ctx.fillRect(boilerX, waterLineY - 10, boilerW, boilerBottomY - waterLineY + 14);
        ctx.globalCompositeOperation = "source-over";
      }

      // Glass level gauge on boiler wall
      ctx.fillStyle = "rgba(4, 4, 6, 0.8)";
      ctx.fillRect(boilerX - 10, waterLineY - 25, 6, 50);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.6)";
      ctx.strokeRect(boilerX - 10, waterLineY - 25, 6, 50);
      ctx.fillStyle = activeStageId >= 2 ? "rgba(34, 211, 238, 0.85)" : "rgba(148, 163, 184, 0.3)";
      // Liquid level indicator bar inside tiny glass window
      ctx.fillRect(boilerX - 9, waterLineY + 6, 4, 18);

      // Render buoyancy convective bubbles inside the liquid body
      ctx.fillStyle = activeStageId >= 3 ? "rgba(255, 255, 255, 0.8)" : "rgba(186, 230, 253, 0.45)";
      for (let b of boilerBubbles.current) {
        const xb = boilerX + b.x * boilerW;
        const yb = boilerBottomY - (b.y * (boilerH * 0.52));
        // Only draw if coordinate resides below the current undulating wave water line
        const bubbleSurf = waterLineY + Math.sin(xb * waveFreq + steamPhaseRef.current * 0.4) * waveAmp;
        if (yb > bubbleSurf) {
          ctx.beginPath();
          const bounceX = Math.sin(b.wobble) * 2.2;
          ctx.arc(xb + bounceX, yb, b.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw Pressure Relief Valve on top dome
      const ventX = boilerX + boilerW * 0.5;
      ctx.strokeStyle = "rgba(100, 116, 139, 1)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(ventX, boilerTopY);
      ctx.lineTo(ventX, boilerTopY - 14);
      ctx.stroke();

      // sliding cap lifted by steam or user relief event
      ctx.fillStyle = pressureReliefActive ? "rgba(239, 68, 68, 0.95)" : "rgba(148, 163, 184, 1)";
      ctx.fillRect(ventX - 6, boilerTopY - 14 - gateVentOffsetRef.current, 12, 4);

      // STAGE 3 STEAM DOME VAPOR: Heavy rolling clouds of accumulated white steam molecules
      // Let's render beautiful, dense, swirling white-grey radial smoke puffs inside the dome space
      for (let i = steamClouds.current.length - 1; i >= 0; i--) {
        const sc = steamClouds.current[i];
        sc.life += updateStep;
        sc.x += sc.vx * updateStep;
        sc.y += sc.vy * updateStep;
        sc.spin += sc.spinSpeed * updateStep;
        sc.alpha = Math.max(0, 1 - sc.life / sc.maxLife);

        if (sc.life >= sc.maxLife) {
          steamClouds.current.splice(i, 1);
          continue;
        }

        // Draw steam puff volume
        ctx.save();
        ctx.translate(sc.x, sc.y);
        ctx.rotate(sc.spin);
        ctx.globalAlpha = sc.alpha * (activeStageId >= 3 ? 0.8 : 0.15);
        
        // Multi-level cloud texture
        const cloudGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, sc.size);
        cloudGrad.addColorStop(0, "rgba(255, 255, 255, 0.88)"); // dense white nucleus
        cloudGrad.addColorStop(0.42, "rgba(241, 245, 249, 0.65)"); // light grey
        cloudGrad.addColorStop(0.85, "rgba(203, 213, 225, 0.18)"); // fading edges
        cloudGrad.addColorStop(1, "rgba(203, 213, 225, 0)");

        ctx.fillStyle = cloudGrad;
        ctx.beginPath();
        ctx.arc(0, 0, sc.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Outer boiler vessel alloy rim envelope
      ctx.strokeStyle = activeStageId === 2 || activeStageId === 3 ? "rgba(249, 115, 22, 0.85)" : "rgba(148, 163, 184, 0.5)";
      ctx.lineWidth = 2.4;
      ctx.strokeRect(boilerX, boilerTopY, boilerW, boilerH);
      ctx.restore();


      // 4. STAGE 4: Pressurized Steam Pipeline Transport
      // Transparent pipeline outline extending from boiler dome to turbine nozzle
      ctx.save();
      const pipeH = 14;
      const startX = boilerX + boilerW;
      
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = activeStageId >= 4 ? "rgba(255, 255, 255, 0.8)" : "rgba(100, 116, 139, 0.45)";
      
      // Top pipe line border
      ctx.beginPath();
      ctx.moveTo(startX, pipelineY - pipeH * 0.5);
      ctx.lineTo(pipeEndX - 5, pipelineY - pipeH * 0.5);
      ctx.lineTo(turbineCenterX - 18, turbineCenterY - 24); // nozzle curves in
      // Bottom pipe line border
      ctx.moveTo(startX, pipelineY + pipeH * 0.5);
      ctx.lineTo(pipeEndX, pipelineY + pipeH * 0.5);
      ctx.lineTo(turbineCenterX - 24, turbineCenterY - 14);
      ctx.stroke();

      // Flowing, swirling dense steam inside pipeline section
      // We render a volumetric swirling texture using sinus curves matching linear pathing
      if (activeStageId >= 3 && currentWaterSpeed !== 0) {
        ctx.save();
        const pipeGrad = ctx.createLinearGradient(startX, pipelineY, pipeEndX, pipelineY);
        pipeGrad.addColorStop(0, "rgba(241, 245, 249, 0.82)"); // white condensation
        pipeGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.95)"); // superheated radiant steam
        pipeGrad.addColorStop(1, "rgba(224, 242, 254, 0.90)"); // high pressure cyber blue

        ctx.strokeStyle = pipeGrad;
        ctx.lineWidth = pipeH - 2.8;
        ctx.lineCap = "round";

        // Multi-level scrolling waves to represent real turbine thrust fluid motion inside channels
        ctx.beginPath();
        let pointBegun = false;
        for (let px = startX + 2; px <= pipeEndX; px += 4) {
          const ratio = (px - startX) / (pipeEndX - startX);
          // Minus sign causes waves to scroll forward down pipelines toward turbine nozzles!
          const wave = Math.sin(ratio * 12.0 - steamPhaseRef.current * 2.2) * 2.8; 
          if (!pointBegun) {
            ctx.moveTo(px, pipelineY + wave);
            pointBegun = true;
          } else {
            ctx.lineTo(px, pipelineY + wave);
          }
        }
        // curve into nozzle
        ctx.lineTo(turbineCenterX - 19, turbineCenterY - 19);
        ctx.stroke();
        ctx.restore();
      }

      // Draw tracked conduit pipeline bubbles/pockets (turbulent steam elements)
      for (let i = pipelineSteam.current.length - 1; i >= 0; i--) {
        const pState = pipelineSteam.current[i];
        pState.life += updateStep;
        pState.x += pState.vx * updateStep;
        // matching diagonal nozzle slide
        if (pState.x > pipeEndX) {
          const ratio = Math.min(1.0, (pState.x - pipeEndX) / (turbineCenterX - 19 - pipeEndX));
          pState.y = pipelineY + ratio * (turbineCenterY - 19 - pipelineY);
        }
        pState.alpha = Math.max(0, 1.0 - pState.life / 60);

        if (pState.x > turbineCenterX - 16 || pState.life >= 60) {
          pipelineSteam.current.splice(i, 1);
          continue;
        }

        ctx.fillStyle = `rgba(255, 255, 255, ${pState.alpha * (activeStageId >= 4 ? 0.9 : 0.2)})`;
        ctx.beginPath();
        ctx.arc(pState.x, pState.y, pState.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();


      // 5. STAGE 5: High-Pressure Steam Turbine housing & blades
      // Turbine nozzle jet stream ejection
      if (activeStageId >= 4 && targetSteamSpeed > 0.1) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
        ctx.lineWidth = 4.5 * heatFactor;
        ctx.beginPath();
        ctx.moveTo(turbineCenterX - 19, turbineCenterY - 19);
        ctx.lineTo(turbineCenterX - 8, turbineCenterY - 5); // jets jet straight onto the turbine blade rim
        ctx.stroke();
        ctx.restore();
      }

      // Turbine Circular Housing & Rotor Blades Assembly
      ctx.save();
      ctx.translate(turbineCenterX, turbineCenterY);
      
      // Stationary alloy turbine outer ring casing
      ctx.strokeStyle = activeStageId >= 5 ? "rgba(168, 85, 247, 0.85)" : "rgba(100, 116, 139, 0.4)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.stroke();

      // Rotor core shaft pin
      ctx.fillStyle = activeStageId >= 5 ? "rgba(168, 85, 247, 1)" : "rgba(100, 116, 139, 1)";
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();

      // Spinning curve reactive turbine blades matching rotation angle
      ctx.rotate(turbineAngleRef.current * 1.5);
      for (let i = 0; i < 8; i++) {
        const bladeAngle = (i * Math.PI) / 4;
        ctx.rotate(bladeAngle);
        
        ctx.fillStyle = activeStageId >= 5 ? "rgba(168, 85, 247, 0.88)" : "rgba(148, 163, 184, 0.6)";
        ctx.beginPath();
        ctx.moveTo(3, 0);
        // Realistic reactive curve bucket design
        ctx.bezierCurveTo(8, -6, 18, -4, 21, 1);
        ctx.bezierCurveTo(15, 3, 8, 3, 3, 0);
        ctx.closePath();
        ctx.fill();
        
        ctx.rotate(-bladeAngle);
      }
      ctx.restore();

      // Exhaust Steam escaping downstream from turbine bottom (visibly moving after impact)
      if (activeStageId >= 5) {
        ctx.fillStyle = "rgba(241, 245, 249, 0.45)";
        ctx.beginPath();
        ctx.arc(turbineCenterX + Math.sin(timestamp * 0.04) * 4, turbineCenterY + 16, 6, 0, Math.PI * 2);
        ctx.fill();
      }


      // 6. STAGE 7: Latent Condenser chamber & return water conduits
      ctx.save();
      // Condenser box under turbine
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.fillRect(turbineCenterX - 20, condenserCenterY - 12, 40, 24);
      ctx.strokeStyle = activeStageId >= 7 ? "rgba(34, 211, 238, 0.9)" : "rgba(100, 116, 139, 0.45)";
      ctx.lineWidth = 1.8;
      ctx.strokeRect(turbineCenterX - 20, condenserCenterY - 12, 40, 24);

      // Cooling condensation coils inside box
      ctx.strokeStyle = "rgba(34, 211, 238, 0.55)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let cy = condenserCenterY - 8; cy <= condenserCenterY + 8; cy += 4) {
        ctx.moveTo(turbineCenterX - 15, cy);
        ctx.lineTo(turbineCenterX + 15, cy);
      }
      ctx.stroke();

      // Drawing falling droplets matching condensation processes
      for (let drop of condenserDrops.current) {
        drop.y += drop.vy * updateStep;
        if (drop.y > condenserCenterY + 10) {
          drop.y = turbineCenterY + 22;
          drop.x = turbineCenterX + (Math.random() - 0.5) * 28;
        }
        ctx.fillStyle = `rgba(34, 211, 238, ${drop.alpha})`;
        ctx.beginPath();
        ctx.arc(drop.x, drop.y, drop.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // CLOSED LOOP RETURN WATER FLOW LINE: water returning safely to bottom boiler
      ctx.strokeStyle = activeStageId >= 7 ? "rgba(14, 165, 233, 0.8)" : "rgba(100, 116, 139, 0.35)";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(turbineCenterX, condenserCenterY + 12);
      ctx.lineTo(turbineCenterX, condenserCenterY + 20);
      ctx.lineTo(boilerX + 15, condenserCenterY + 20); // return segment
      ctx.lineTo(boilerX + 15, boilerBottomY);
      ctx.stroke();

      // Scrolling return blue dots to indicate water flow recycling physically
      if (activeStageId >= 7) {
        ctx.fillStyle = "#38bdf8";
        const dotCount = 5;
        for (let d = 0; d < dotCount; d++) {
          const progressFrac = ((timestamp * 0.05 + d * 30) % 150) / 150;
          let dx = turbineCenterX;
          let dy = condenserCenterY + 12;

          // travel boundaries math
          const edge1 = 8; // vertical drop 1
          const edge2 = edge1 + (turbineCenterX - (boilerX + 15)); // horizontal left run
          const totalLength = edge2 + (condenserCenterY + 20 - boilerBottomY);

          const distance = progressFrac * totalLength;
          if (distance < edge1) {
            dy += distance;
          } else if (distance < edge2) {
            dy += edge1;
            dx -= (distance - edge1);
          } else {
            dy += edge1;
            dx = boilerX + 15;
            dy -= (distance - edge2);
          }

          ctx.beginPath();
          ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();


      // 7. Mechanical rotating transmission shaft from turbine to Generator (Stage 5 & 6)
      ctx.save();
      ctx.strokeStyle = activeStageId >= 5 ? "rgba(168, 85, 247, 0.85)" : "rgba(100, 116, 139, 0.4)";
      ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.moveTo(turbineCenterX + 10, turbineCenterY);
      ctx.lineTo(generatorCenterX - 10, generatorCenterY);
      ctx.stroke();

      // Draw active high-speed spiralling line on the spinning shaft
      ctx.strokeStyle = activeStageId >= 5 ? "rgba(255, 255, 255, 0.95)" : "rgba(255, 255, 255, 0.15)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      const shaftLenStart = turbineCenterX + 10;
      const shaftLenEnd = generatorCenterX - 10;
      for (let sx = shaftLenStart; sx <= shaftLenEnd; sx += 4) {
        const wrapY = generatorCenterY + Math.cos(sx * 0.16 + turbineAngleRef.current * 4.8) * 2.4;
        if (sx === shaftLenStart) {
          ctx.moveTo(sx, wrapY);
        } else {
          ctx.lineTo(sx, wrapY);
        }
      }
      ctx.stroke();
      ctx.restore();


      // 8. STAGE 6: Induction Power Generator
      ctx.save();
      // Translucent generator outer structure
      ctx.fillStyle = "rgba(30, 41, 59, 0.45)";
      ctx.fillRect(generatorCenterX - 24, generatorCenterY - 24, 48, 48);
      ctx.strokeStyle = activeStageId >= 6 ? "rgba(59, 130, 246, 0.8)" : "rgba(100, 116, 139, 0.45)";
      ctx.lineWidth = 2.0;
      ctx.strokeRect(generatorCenterX - 24, generatorCenterY - 24, 48, 48);

      // Winding metallic coils copper wire color stators
      ctx.fillStyle = activeStageId >= 6 ? "rgba(251, 146, 60, 0.98)" : "rgba(180, 83, 9, 0.55)";
      ctx.fillRect(generatorCenterX - 18, generatorCenterY - 6, 36, 12);
      ctx.fillRect(generatorCenterX - 6, generatorCenterY - 18, 12, 36);

      // Central electromagnetic spinning rotor core
      ctx.save();
      ctx.translate(generatorCenterX, generatorCenterY);
      ctx.rotate(turbineAngleRef.current * 2.0); // generator spins faster!
      ctx.fillStyle = activeStageId >= 6 ? "rgb(253, 224, 71)" : "rgb(156, 163, 175)";
      ctx.fillRect(-10, -10, 20, 20);
      
      // Pole labels N/S
      ctx.fillStyle = "#0c0a09";
      ctx.font = "bold 9px monospace";
      ctx.fillText("N", -4, -1);
      ctx.fillText("S", -4, 8);
      ctx.restore();

      // Magnetic flux lines curving around generator body
      if (activeStageId === 6) {
        ctx.strokeStyle = `rgba(59, 130, 246, ${0.45 + Math.sin(timestamp * 0.05) * 0.25})`;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.ellipse(generatorCenterX, generatorCenterY, 32, 22, 0, 0, Math.PI * 2);
        ctx.ellipse(generatorCenterX, generatorCenterY, 40, 28, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]); // reset
      }
      ctx.restore();


      // 10. STAGE 7/8: Transmission Power Transformers & Lines
      ctx.save();
      // Power grid stepup transformer box
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(transformerCenterX - 14, transformerCenterY - 14, 28, 28);
      ctx.strokeStyle = activeStageId >= 7 ? "rgba(249, 115, 22, 0.85)" : "rgba(113, 113, 122, 0.4)";
      ctx.lineWidth = 1.8;
      ctx.strokeRect(transformerCenterX - 14, transformerCenterY - 14, 28, 28);

      // Spire spiral curves representing inductive voltages
      ctx.strokeStyle = activeStageId >= 7 ? "rgba(251, 146, 60, 0.8)" : "rgba(148, 163, 184, 0.3)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let sIdx = -10; sIdx <= 6; sIdx += 4) {
        ctx.arc(transformerCenterX + sIdx, transformerCenterY, 4, 0, Math.PI, true);
      }
      ctx.stroke();

      // Double structural transmission lattice tower frames
      const drawLatticeTower = (tx: number, ty: number) => {
        ctx.strokeStyle = "rgba(148, 163, 184, 0.8)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        // Aframe
        ctx.moveTo(tx - 10, ty + 24);
        ctx.lineTo(tx, ty - 12);
        ctx.lineTo(tx + 10, ty + 24);
        // cross braces
        ctx.moveTo(tx - 6, ty + 12); ctx.lineTo(tx + 6, ty + 12);
        ctx.moveTo(tx - 3, ty); ctx.lineTo(tx + 3, ty);
        // diagonal lace
        ctx.moveTo(tx - 10, ty + 24); ctx.lineTo(tx + 6, ty + 12);
        ctx.moveTo(tx + 10, ty + 24); ctx.lineTo(tx - 6, ty + 12);
        ctx.stroke();
      };
      
      const posTower1X = transformerCenterX + 35;
      const posTower1Y = transformerCenterY + 12;
      drawLatticeTower(posTower1X, posTower1Y);

      // Overhead dangling wire spanning cables extending to household light bulb
      ctx.strokeStyle = activeStageId >= 8 ? "rgba(234, 179, 8, 0.9)" : "rgba(113, 113, 122, 0.4)";
      ctx.lineWidth = activeStageId >= 8 ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.moveTo(transformerCenterX + 14, transformerCenterY);
      // dangling sagging cable curve to tower tip
      ctx.bezierCurveTo(
        transformerCenterX + 22, transformerCenterY + 4,
        posTower1X - 8, posTower1Y - 12,
        posTower1X, posTower1Y - 12
      );
      // second sag to Light bulb
      ctx.bezierCurveTo(
        posTower1X + 15, posTower1Y - 12 + 5,
        bulbCenterX - 20, bulbCenterY + 20,
        bulbCenterX - 11, bulbCenterY + 14
      );
      ctx.stroke();
      ctx.restore();


      // --- RENDER DYNAMIC ELECTRIC SPARKS OVER CONDUITS ---
      for (let index = gridSparks.current.length - 1; index >= 0; index--) {
        const gs = gridSparks.current[index];
        gs.life += updateStep;
        gs.x += gs.vx * updateStep;
        gs.y += gs.vy * updateStep;
        gs.alpha = Math.max(0, 1.0 - gs.life / 60);

        // check bounds and recycle
        if (gs.x > bulbCenterX - 10 || gs.life >= 60) {
          gridSparks.current.splice(index, 1);
          continue;
        }

        ctx.fillStyle = `rgba(56, 189, 248, ${gs.alpha * (activeStageId >= 6 ? 0.95 : 0.2)})`;
        ctx.beginPath();
        ctx.arc(gs.x, gs.y, gs.size, 0, Math.PI * 2);
        ctx.fill();
      }


      // 11. FINAL STAGE: LIGHT BULB DEMORALIZED POINT LIGHT (Stage 8)
      ctx.save();
      ctx.translate(bulbCenterX, bulbCenterY);

      // Light output ambient illumination backing (Point light mimics real ceiling LED scattering)
      if (activeStageId === 8) {
        const warmCoronaRad = 85;
        const radialCoronaGlow = ctx.createRadialGradient(0, -10, 1, 0, -10, warmCoronaRad);
        radialCoronaGlow.addColorStop(0, "rgba(253, 224, 71, 0.45)");
        radialCoronaGlow.addColorStop(0.35, "rgba(249, 115, 22, 0.18)");
        radialCoronaGlow.addColorStop(1, "rgba(4, 4, 6, 0)");

        ctx.fillStyle = radialCoronaGlow;
        ctx.beginPath();
        ctx.arc(0, -10, warmCoronaRad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Metallic threaded base
      ctx.fillStyle = activeStageId === 8 ? "rgba(212, 163, 115, 0.85)" : "rgba(100, 116, 139, 0.8)";
      ctx.fillRect(-11, 12, 22, 9);
      ctx.fillStyle = "rgba(71, 85, 105, 1)";
      ctx.fillRect(-8, 21, 16, 3);

      // Threaded lines
      ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-11, 15); ctx.lineTo(11, 15);
      ctx.moveTo(-11, 18); ctx.lineTo(11, 18);
      ctx.stroke();

      // Ceramic neck collar
      ctx.fillStyle = "rgba(241, 245, 249, 0.98)";
      ctx.beginPath();
      ctx.moveTo(-13, 12);
      ctx.lineTo(-8, 6);
      ctx.lineTo(8, 6);
      ctx.lineTo(13, 12);
      ctx.closePath();
      ctx.fill();

      // Transparent bulb glass contour silhouette envelope limits
      ctx.strokeStyle = activeStageId === 8 ? "rgba(253, 224, 71, 0.95)" : "rgba(82, 82, 91, 0.5)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-8, 6);
      ctx.bezierCurveTo(-22, -6, -22, -26, 0, -28);
      ctx.bezierCurveTo(22, -26, 22, -6, 8, 6);
      ctx.closePath();
      ctx.stroke();

      // Inner LED support wire brackets
      ctx.strokeStyle = activeStageId === 8 ? "rgba(253, 224, 71, 0.75)" : "rgba(113, 113, 122, 0.5)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-4, 6);
      ctx.lineTo(-4, -15);
      ctx.moveTo(4, 6);
      ctx.lineTo(4, -15);
      ctx.stroke();

      // LED Diode mount pad
      ctx.fillStyle = activeStageId === 8 ? "rgba(251, 146, 60, 0.95)" : "rgba(100, 116, 139, 0.9)";
      ctx.fillRect(-6, -17, 12, 3);

      // Main shining filament core bright bead
      if (activeStageId === 8) {
        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#fde047";
        ctx.beginPath();
        ctx.arc(0, -18, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      }
      ctx.restore();


      // --- OVERLAY GLOW BOXES ON THE ACTIVE STAGE COMPONENT LOCATIONS ---
      // This highlights the current active logical flow box on our 8-stage horizontal viewport
      ctx.save();
      const drawStageHighlight = (id: number, rx: number, ry: number, rw: number, rh: number, color: string) => {
        if (activeStageId === id) {
          ctx.strokeStyle = color;
          ctx.lineWidth = 2.2;
          ctx.setLineDash([4, 4]);
          
          // Soft outer glowing aura
          ctx.shadowBlur = 10;
          ctx.shadowColor = color;
          ctx.strokeRect(rx, ry, rw, rh);
          ctx.shadowBlur = 0;
          ctx.setLineDash([]);
          
          // Tiny pulse corner label
          ctx.fillStyle = color;
          ctx.font = "bold 8px monospace";
          ctx.fillText(`STAGE ${id} ACTIVE`, rx + 4, ry - 6);
        }
      };

      // Draw horizontal highlights
      drawStageHighlight(1, furnaceX - (cw * 0.08) - 1, furnaceCeilingY - 1, cw * 0.16 + 2, furnaceFloorY - furnaceCeilingY + 2, "rgba(239, 68, 68, 0.85)");
      drawStageHighlight(2, boilerX - 3, waterLineY - 15, boilerW + 6, boilerBottomY - waterLineY + 25, "rgba(249, 115, 22, 0.85)");
      drawStageHighlight(3, boilerX - 3, boilerTopY - 3, boilerW + 6, boilerH * 0.5 + 6, "rgba(226, 232, 240, 0.85)");
      drawStageHighlight(4, startX + 5, pipelineY - 10, pipeEndX - startX - 2, 20, "rgba(186, 230, 253, 0.85)");
      drawStageHighlight(5, turbineCenterX - 26, turbineCenterY - 26, 52, 52, "rgba(168, 85, 247, 0.85)");
      drawStageHighlight(6, generatorCenterX - 26, generatorCenterY - 26, 52, 52, "rgba(59, 130, 246, 0.85)");
      drawStageHighlight(7, turbineCenterX - 22, condenserCenterY - 14, 44, 28, "rgba(34, 211, 238, 0.85)");
      drawStageHighlight(8, transformerCenterX - 18, transformerCenterY - 18, cw * 0.18, 55, "rgba(234, 179, 8, 0.85)");
      ctx.restore();


      // --- RENDER DYNAMIC WATER VELOCITY FLUID BAR IN UPPER OVERLAY SECTION ---
      if (showTechAnnotations) {
        ctx.save();
        ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
        ctx.fillRect(15, 15, 185, 45);
        ctx.strokeStyle = "rgba(71, 85, 105, 0.4)";
        ctx.strokeRect(15, 15, 185, 45);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 9px font-mono, monospace";
        ctx.fillText("THERMAL PRESSURE STATUS", 22, 28);
        
        ctx.fillStyle = "rgba(100, 116, 139, 1)";
        ctx.fillRect(22, 34, 170, 7);
        
        // Active filled progress proportional to heat and stage Progress
        const filledPercent = activeStageId >= 3 ? (userHeatSetting / 100) * 170 : (stageProgress / 100) * (userHeatSetting / 100) * 170;
        const gradRel = ctx.createLinearGradient(22, 0, 192, 0);
        gradRel.addColorStop(0, "#ef4444");
        gradRel.addColorStop(0.5, "#f97316");
        gradRel.addColorStop(1, "#38bdf8");
        ctx.fillStyle = gradRel;
        ctx.fillRect(22, 34, filledPercent, 7);
        
        // Marker
        ctx.fillStyle = "#ffffff";
        ctx.font = "8px monospace";
        ctx.fillText(`${userHeatSetting}% Heat`, 22, 53);
        ctx.fillText(`${(activeStageId >= 3 ? Math.round(userHeatSetting * 0.95) : 0)} PSI`, 140, 53);
        ctx.restore();
      }

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [activeStageId, isPlaying, isLooping, playbackSpeed, userHeatSetting, pressureReliefActive, showTechAnnotations]);

  // Handle click on specific timeline nodes to transport directly
  const jumpToStage = (id: number) => {
    setActiveStageId(id);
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

  const handleReset = () => {
    setActiveStageId(1);
    setStageProgress(0);
    setIsPlaying(true);
    setUserHeatSetting(100);
    setPressureReliefActive(false);
  };

  let currentWaterSpeed = 1.0; // stub representation

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* LEFT COLUMN: Main Visual Lab Canvas & Timeline Navigation (Col 8) */}
      <div className="lg:col-span-8 flex flex-col space-y-4">
        
        {/* Lab Header details */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/60 dark:bg-black/40 border border-slate-800/40 p-4 rounded-2xl backdrop-blur-md">
          <div className="flex items-center space-x-3">
            <span className="p-2.5 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20 animate-pulse">
              <Thermometer className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-100">THERMAL ENERGY SYSTEM DIAGNOSIS</h3>
              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">
                Interactive Multi-Stage Phase Transition Engine
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800/60 font-mono text-[10px]">
            <span className="text-slate-400">Current Phase:</span>
            <span className="px-2 py-0.5 rounded-md bg-orange-950 text-orange-400 font-bold uppercase">
              {activeStage.energyType}
            </span>
          </div>
        </div>

        {/* Dynamic HTML5 Simulation Stage Frame viewport */}
        <div className="relative bg-zinc-950 rounded-3xl border border-slate-800/60 overflow-hidden shadow-2xl group min-h-[380px] h-[400px]">
          <canvas ref={canvasRef} className="w-full h-full block cursor-crosshair" />

          {/* Environmental Tech Tags */}
          <div className="absolute top-4 right-4 flex flex-col space-y-2 pointer-events-none">
            <div className="bg-slate-950/80 border border-slate-800/80 px-2.5 py-1 rounded-md text-[9px] font-mono flex items-center space-x-1.5 text-orange-400">
              <Flame className="w-3 h-3 animate-bounce" />
              <span>FURNACE INPUT: ACTIVE</span>
            </div>
            {pressureReliefActive && (
              <div className="bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-md text-[9px] font-mono flex items-center space-x-1.5 text-red-400 animate-pulse">
                <Wind className="w-3 h-3 animate-spin" />
                <span>PRESSURE BLEED: ENGAGED</span>
              </div>
            )}
          </div>

          {/* Water-to-Steam Thermodynamic closed-loop cycle diagram path flow caption */}
          <div className="absolute bottom-4 left-4 pointer-events-none bg-slate-950/95 border border-slate-800/80 px-3 py-1.5 rounded-md text-[10px] font-mono text-cyan-400 flex items-center space-x-2">
            <RefreshCw className="w-3.5 h-3.5 animate-spin-slow text-cyan-400" />
            <span>CLOSED STEAM WATER CYCLE: 100% RECOVERED</span>
          </div>
        </div>

        {/* 8-Stage Grid Timeline Controller Nodes Node */}
        <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800/40 flex flex-col space-y-3.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400 font-bold">8-STAGE THERMODYNAMIC CONVERSION STEPPERS</span>
            <span className="text-orange-400 bg-orange-950/30 px-2 py-0.5 rounded border border-orange-500/20 font-bold">
              Stage {activeStageId} of 8
            </span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {THERMAL_STAGES.map((s) => {
              const works = s.id === activeStageId;
              const isPassed = s.id < activeStageId;
              
              return (
                <button
                  key={s.id}
                  onClick={() => jumpToStage(s.id)}
                  className={`
                    p-2 px-1 rounded-xl text-center border cursor-pointer transition-all duration-300 flex flex-col items-center justify-center relative overflow-hidden group
                    ${works 
                      ? "bg-slate-800 border-orange-500 shadow-md text-orange-400 shadow-orange-500/15" 
                      : isPassed
                        ? "bg-slate-950/40 border-slate-800 text-slate-300"
                        : "bg-slate-950/20 border-slate-950 text-slate-500 hover:text-slate-200 hover:bg-slate-900/60"
                    }
                  `}
                >
                  {/* micro background transition progress bars */}
                  {works && (
                    <motion.div 
                      className="absolute bottom-0 left-0 h-[3px] bg-orange-500"
                      initial={{ width: "0%" }}
                      animate={{ width: `${stageProgress}%` }}
                      transition={{ duration: 0.1 }}
                    />
                  )}

                  <span className="text-base mb-1">{s.icon}</span>
                  <span className="text-[10px] font-bold font-mono">ST. {s.id}</span>
                  <span className="text-[9px] truncate w-full px-1 text-slate-400 group-hover:text-white hidden sm:block">
                    {s.title.split(" ")[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Physical Controller and Playback Dashboard Deck */}
        <div className="bg-slate-900/80 p-5 rounded-3xl border border-slate-800/40 flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Deck 1: Playback Controls */}
          <div className="flex items-center space-x-3">
            <button
              onClick={handlePrevStage}
              className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 transition-all cursor-pointer border border-slate-850"
              title="Previous Stage"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-3 px-5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-slate-950 font-bold transition-all cursor-pointer flex items-center space-x-2"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4.5 h-4.5" />
                  <span className="text-xs">PAUSE CYCLE</span>
                </>
              ) : (
                <>
                  <Play className="w-4.5 h-4.5" />
                  <span className="text-xs">START CYCLE</span>
                </>
              )}
            </button>

            <button
              onClick={handleNextStage}
              className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 transition-all cursor-pointer border border-slate-850"
              title="Next Stage"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={handleReset}
              className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 transition-all cursor-pointer border border-slate-850"
              title="Reset All Parameters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Deck 2: Sliders Configs */}
          <div className="flex-1 max-w-xs w-full flex flex-col space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>PLAYBACK SPEED MULTIPLIER</span>
              <span className="text-orange-400 font-bold font-mono">{playbackSpeed}x Speed</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.5"
              step="0.5"
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
              className="w-full accent-orange-500 h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Deck 3: Sound Mutes */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsLooping(!isLooping)}
              className={`
                px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer border
                ${isLooping 
                  ? "bg-slate-800 border-orange-500 text-orange-400" 
                  : "bg-slate-950 border-slate-850 text-slate-500"
                }
              `}
            >
              {isLooping ? "AUTO LOOP: ON" : "AUTO LOOP: OFF"}
            </button>

            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2.5 rounded-xl bg-slate-950 border border-slate-850 hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer transition-all"
              title={isMuted ? "Unmute Science Chimes" : "Mute Science Chimes"}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: Full Scientific Breakdown Panel & STEM Controls (Col 4) */}
      <div className="lg:col-span-4 flex flex-col space-y-6">
        
        {/* STEM LAB WORKBENCH CONFIGS */}
        <div className="bg-slate-900/70 p-5 rounded-3xl border border-slate-800/40 backdrop-blur-md flex flex-col space-y-4">
          <div className="flex items-center space-x-2">
            <Settings className="w-4.5 h-4.5 text-orange-400" />
            <h3 className="text-xs font-black uppercase text-slate-300 font-mono tracking-wider">
              STEM Lab Active Variables
            </h3>
          </div>

          {/* Variables 1: Heat core setting */}
          <div className="flex flex-col space-y-2 bg-slate-950/40 p-3.5 rounded-xl border border-slate-850/40">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center space-x-1.5 text-slate-300 font-semibold">
                <Flame className="w-3.5 h-3.5 text-red-500" />
                <span>Furnace Heat Intensity</span>
              </span>
              <span className="font-mono text-red-400 font-bold">
                {userHeatSetting}% Heat
              </span>
            </div>
            
            <input
              type="range"
              min="20"
              max="150"
              step="5"
              value={userHeatSetting}
              onChange={(e) => setUserHeatSetting(parseInt(e.target.value))}
              className="w-full accent-red-500 h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer"
            />
            
            <p className="text-[9px] text-zinc-500 dark:text-slate-400 font-sans leading-tight mt-1">
              Higher thermal intensity conducts temperature faster, speeding boiling evaporation, turbine rotation, and bulb luminescence.
            </p>
          </div>

          {/* Variables 2: Valve trigger */}
          <div className="bg-slate-950/40 p-3.5 rounded-xl border border-slate-850/40 flex flex-col space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300 font-semibold flex items-center space-x-1.5">
                <Gauge className="w-3.5 h-3.5 text-slate-400" />
                <span>Boiler Safety Release Valve</span>
              </span>
              <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${pressureReliefActive ? "bg-red-950 border border-red-500/20 text-red-400" : "bg-slate-900 text-slate-500"}`}>
                {pressureReliefActive ? "Open" : "Closed"}
              </span>
            </div>

            <button
              onClick={() => setPressureReliefActive(!pressureReliefActive)}
              className={`
                w-full py-2 rounded-xl text-xs font-mono font-black transition-all cursor-pointer flex items-center justify-center space-x-2 border
                ${pressureReliefActive
                  ? "bg-red-950 hover:bg-red-900/60 border-red-500 text-red-400"
                  : "bg-slate-950 hover:bg-slate-850 border-slate-850 text-slate-300"
                }
              `}
            >
              <span>{pressureReliefActive ? "CLOSE RELIEF BLOW-OFF" : "OPEN PRESSURE RELIEF VALVE"}</span>
            </button>
            
            <p className="text-[9px] text-zinc-500 dark:text-slate-400 font-sans leading-tight">
              Opening the relief gate bleeds thermodynamic pressure out of the tank dome, drastically lowering turbine efficiency and light output.
            </p>
          </div>

          {/* Variables 3: Tech Annotations toggle */}
          <div className="flex items-center justify-between text-xs bg-slate-950/40 p-3 rounded-xl border border-slate-850/40">
            <span className="text-slate-300 font-semibold flex items-center space-x-1.5">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>Diagnostic Pressure Overlay</span>
            </span>
            <input
              type="checkbox"
              checked={showTechAnnotations}
              onChange={() => setShowTechAnnotations(!showTechAnnotations)}
              className="accent-cyan-400 cursor-pointer w-4 h-4"
            />
          </div>
        </div>

        {/* ACTIVE STAGE SCIENCE BREAKDOWN INFO CARD */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStageId}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className={`
              p-5 rounded-3xl border backdrop-blur-md shadow-lg flex flex-col space-y-4
              ${activeStage.accentClass}
            `}
          >
            {/* Header detailing and efficiency badge */}
            <div className="flex items-center justify-between border-b pb-3.5 border-white/5">
              <div className="flex items-center space-x-2.5">
                <span className="text-2xl">{activeStage.icon}</span>
                <div>
                  <h4 className="text-sm font-black uppercase text-white font-display tracking-tight leading-none">
                    {activeStage.title}
                  </h4>
                  <span className="text-[10px] font-mono opacity-80 mt-1 block">
                    STAGE {activeStageId}: {activeStage.sub}
                  </span>
                </div>
              </div>

              <div className="text-right flex flex-col items-end">
                <span className="text-[9px] font-mono text-slate-400 block uppercase">Conversion Eff.</span>
                <span className="bg-slate-950/70 border border-slate-800 text-white font-mono text-[10px] font-bold px-2 py-0.5 rounded mt-1">
                  {activeStage.efficiency}
                </span>
              </div>
            </div>

            {/* active technical value gauge */}
            <div className="bg-slate-950/75 p-4 rounded-2xl border border-slate-850/30 font-mono text-center relative overflow-hidden flex flex-col space-y-1.5 shadow-inner">
              <span className="text-[9px] text-slate-400 font-mono tracking-wider uppercase block">
                {activeStage.statName}
              </span>
              <span className="text-xl sm:text-2xl font-black text-white block tracking-tighter">
                {activeStage.getTargetStatVal(stageProgress, userHeatSetting)} {activeStage.statUnit}
              </span>
              
              {/* background tracking state progress */}
              <div className="w-full bg-slate-900 h-1 rounded overflow-hidden mt-2">
                <motion.div 
                  className="bg-orange-500 h-full"
                  initial={{ width: "0%" }}
                  animate={{ width: `${stageProgress}%` }}
                  transition={{ duration: 0.15 }}
                />
              </div>
            </div>

            {/* Stage descriptive text */}
            <p className="text-xs text-slate-300 leading-relaxed font-sans mt-1">
              {activeStage.description}
            </p>

            {/* Energy transformation direction representation */}
            <div className="bg-white/5 border border-white/5 p-2.5 rounded-xl flex items-center justify-between text-[10px] font-mono">
              <div className="text-center flex-1">
                <span className="text-[8px] opacity-70 block uppercase">INPUT WORK</span>
                <span className="text-white font-semibold block">{activeStageId === 1 ? "Chemical fuel" : THERMAL_STAGES[activeStageId - 2].energyType.split(" ").slice(0, 3).join(" ")}</span>
              </div>
              <ArrowRight className="w-4 h-4 mx-2 opacity-50 text-white animate-pulse" />
              <div className="text-center flex-1">
                <span className="text-[8px] opacity-70 block uppercase">OUTPUT TRANSFORMATION</span>
                <span className="text-orange-300 font-semibold block">{activeStage.energyType.split(" ").slice(0, 2).join(" ")}</span>
              </div>
            </div>
            
          </motion.div>
        </AnimatePresence>

      </div>

    </div>
  );
}
