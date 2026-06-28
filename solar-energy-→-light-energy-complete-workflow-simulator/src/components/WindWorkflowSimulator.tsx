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
  Info,
  Sparkles,
  RefreshCw,
  Gauge,
  ArrowRight,
  Wind as WindIcon,
  HelpCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Web Audio sound synthesizer (safe, offline-ready, zero external dependencies)
const playBeep = (freq: number, type: OscillatorType, duration: number, isMuted: boolean) => {
  if (isMuted) return;
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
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
  description: string;
  glowColor: string;
  accentClass: string;
  statName: string;
  statUnit: string;
  getTargetStatVal: (progress: number) => number | string;
}

const WIND_STAGES: SimulatorStage[] = [
  {
    id: 1,
    title: "Wind Flow",
    sub: "Kinetic Energy in Moving Air",
    icon: "💨",
    energyType: "Kinetic Fluid Potential",
    description: "Differential heating of the earth's atmosphere by solar radiation causes pressure variations. High-pressure air currents accelerate continuously across broad terrain as massive flows of kinetic wind energy.",
    glowColor: "rgba(165, 243, 252, 0.95)", // light cyan/white
    accentClass: "border-cyan-400 bg-cyan-950/30 text-cyan-300",
    statName: "Wind Velocity Rate",
    statUnit: "m/s (Kilometers)",
    getTargetStatVal: (p) => (p > 5 ? (12.4 + (p * 0.08) + Math.sin(p * 0.1) * 0.4).toFixed(1) : "0.0")
  },
  {
    id: 2,
    title: "Turbine Blades",
    sub: "Aerodynamic Lift & Rotation",
    icon: "🌀",
    energyType: "Rotational Kinetic",
    description: "Pressurized wind currents strike curved airfoil blades. This creates dynamic aerofoil lift forces, overcoming friction to slowly spin the heavy rotor hub, translating direct air velocity into circular motion.",
    glowColor: "rgba(34, 211, 238, 0.95)", // bright cyan
    accentClass: "border-cyan-500 bg-cyan-900/20 text-cyan-400",
    statName: "Blades Spin Speed",
    statUnit: "RPM",
    getTargetStatVal: (p) => (p > 5 ? Math.round(3 + (p * 0.14)) : 0)
  },
  {
    id: 3,
    title: "Rotor Shaft",
    sub: "Mechanical Energy Transfer",
    icon: "🧲",
    energyType: "Mechanical Torsion",
    description: "The rotating turbine hub drives a heavy-duty low-speed steel main shaft. Concentric rings of high-torque mechanical torsion travel sequentially along the rotating drive axis to transmit power deep into the nacelle housing.",
    glowColor: "rgba(56, 189, 248, 0.95)", // azure blue
    accentClass: "border-sky-500 bg-sky-900/20 text-sky-400",
    statName: "Mechanical Axis Torque",
    statUnit: "N·m (Newton-meters)",
    getTargetStatVal: (p) => (p > 5 ? Math.round(1800 + (p * 45)) : 0)
  },
  {
    id: 4,
    title: "Gearbox Unit",
    sub: "Rotational Velocity Multiplication",
    icon: "⚙️",
    energyType: "High-Velocity Mechanical",
    description: "Because heavy blades spin too slowly for electrical grids, a sequential gear system (epicyclic gears driving pinions) increases rotation speed over 100-fold, accelerating the light generator shaft.",
    glowColor: "rgba(99, 102, 241, 0.95)", // indigo
    accentClass: "border-indigo-500 bg-indigo-900/20 text-indigo-400",
    statName: "Accelerated Pinion Speed",
    statUnit: "RPM (High Speed)",
    getTargetStatVal: (p) => (p > 5 ? Math.round(15 + (p * 14.85)) : 0)
  },
  {
    id: 5,
    title: "Generator Unit",
    sub: "Electromagnetic Induction Hub",
    icon: "🔋",
    energyType: "Magnetic Flux & DC Current",
    description: "Inside the induction housing, high-speed copper stator coils spin clean loops past heavy magnetic poles. This creates changing magnetic fields, forcing free valence electrons to flow instantly as electric potential.",
    glowColor: "rgba(147, 51, 234, 0.95)", // purple
    accentClass: "border-purple-500 bg-purple-900/20 text-purple-400",
    statName: "Electromotive Induction",
    statUnit: "Tesla (Magnetic Flux)",
    getTargetStatVal: (p) => (p > 5 ? `${(0.4 + p * 0.016).toFixed(2)} T` : "0.00 T")
  },
  {
    id: 6,
    title: "AC Electricity",
    sub: "Alternating Sinusoidal Current",
    icon: "⚡",
    energyType: "Alternating Current (AC)",
    description: "Clean electrical potential surges down internal transmission cables. The polarity switches seamlessly 60 times an hour, sending beautiful high-frequency sinusoidal alternating waves towards safe local hubs.",
    glowColor: "rgba(244, 63, 94, 0.95)", // vibrant rose/pink
    accentClass: "border-rose-500 bg-rose-900/20 text-rose-400",
    statName: "Alternating Frequency",
    statUnit: "Hz / VAC",
    getTargetStatVal: (p) => (p > 10 ? `60 Hz / ${(Math.round(480 + p * 1.2))}V` : "0 Hz / 0V")
  },
  {
    id: 7,
    title: "Transformer Station",
    sub: "Step-up & Local Grid Distribution",
    icon: "🎛️",
    energyType: "Regulated Grid Power",
    description: "Raw currents pass into primary wire coils, inducing a safe transformation of voltages. Electricity steps-up to extreme potential for long-distance transport along transmission power cables.",
    glowColor: "rgba(249, 115, 22, 0.95)", // neon orange
    accentClass: "border-orange-500 bg-orange-950/20 text-orange-400",
    statName: "Grid Distribution Voltage",
    statUnit: "kV (Kilovolts)",
    getTargetStatVal: (p) => (p > 5 ? (22 + p * 3.23).toFixed(1) : "0.0")
  },
  {
    id: 8,
    title: "Light Output Bulb",
    sub: "Electrical Energy converted to Lumens",
    icon: "💡",
    energyType: "Photonic Radiation (Light)",
    description: "Regulated domestic current meets a highly resistive tungsten filament or semiconductor LED diode inside the bulb, exiting atoms back down to ground state and releasing packets of visible light photons.",
    glowColor: "rgba(234, 179, 8, 0.95)", // golden yellow
    accentClass: "border-amber-500 bg-amber-950/20 text-yellow-300",
    statName: "Luminous Output Flux",
    statUnit: "Lumens (lm)",
    getTargetStatVal: (p) => (p > 10 ? Math.round(p * 11) : 0)
  }
];

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  life: number;
  maxLife: number;
  type: "wind" | "spark" | "torsion_ring" | "gear_dust" | "grid_elec" | "ac_wave" | "photon" | "discharge";
  frequency?: number;
  amplitude?: number;
  phaseOffset?: number;
}

export default function WindWorkflowSimulator() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeStageId, setActiveStageId] = useState(1);
  const [stageProgress, setStageProgress] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.5); // 0.5x, 1x, 1.5x, 2x
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(false);

  // Synchronous ref to track activeStageId in animation loop closures
  const activeStageIdRef = useRef(activeStageId);
  useEffect(() => {
    activeStageIdRef.current = activeStageId;
  }, [activeStageId]);

  // Keep track of high performance physical particle references
  const particlesRef = useRef<Particle[]>([]);
  const lastTimeRef = useRef<number | null>(null);
  const requestRef = useRef<number | null>(null);
  const particleIdCounter = useRef<number>(0);

  // Dynamic mechanical simulation variables that progress continuously over frames
  const turbineAngleRef = useRef<number>(0);
  const secondaryShaftAngleRef = useRef<number>(0);
  const gearPhaseRef = useRef<number>(0);
  const acWaveOffsetRef = useRef<number>(0);
  const windStreamPhaseRef = useRef<number>(0);

  // Play synthetic audio chime climbs as phases progress
  useEffect(() => {
    if (activeStageId > 0) {
      const baseFreqs = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];
      playBeep(baseFreqs[activeStageId - 1], "sine", 0.35, isMuted);
    }
  }, [activeStageId]);

  // Main Canvas Setup & Continuous Physics Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const configureCanvasSize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      canvas.width = rect?.width || 1200;
      canvas.height = rect?.height || 360;
    };
    configureCanvasSize();

    const resizeObserver = new ResizeObserver(configureCanvasSize);
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const physicsLoop = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const elapsed = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      // Ensure target frame calculations are capped to prevent layout jumps on lag
      const delta = Math.min(elapsed, 40);

      const cw = canvas.width;
      const ch = canvas.height;

      // Render dark slate trail background
      ctx.fillStyle = "rgba(9, 9, 13, 0.15)";
      ctx.fillRect(0, 0, cw, ch);

      // Coordinate nodes absolute anchors (Horizontal 8-stage physical layout)
      const windSourceY = ch / 2;
      const positions = [
        { x: cw * 0.08, y: windSourceY }, // Stage 1: Wind currents
        { x: cw * 0.20, y: windSourceY }, // Stage 2: Wind Turbine
        { x: cw * 0.32, y: windSourceY }, // Stage 3: Rotor Shaft
        { x: cw * 0.44, y: windSourceY }, // Stage 4: Gearbox
        { x: cw * 0.56, y: windSourceY }, // Stage 5: Generator
        { x: cw * 0.68, y: windSourceY }, // Stage 6: AC Copper Power line
        { x: cw * 0.80, y: windSourceY }, // Stage 7: Transformer Station
        { x: cw * 0.92, y: windSourceY }  // Stage 8: Light Bulb Filament
      ];

      // GLOBAL AMBIENT ILLUMINATION SPREAD (Simulating a real room turning brighter)
      // Centered at positions[7] (Stage 8 Bulb)
      if (activeStageId >= 8) {
        const illumRatio = 0.35 + 0.65 * (stageProgress / 100);
        const ambientBloom = illumRatio * 0.32; // soft maximum room brightness multiplier
        const maxRadius = 450; // wide circular pattern covering the right half
        const roomGlow = ctx.createRadialGradient(
          positions[7].x, positions[7].y - 12, 5,
          positions[7].x, positions[7].y - 12, maxRadius
        );
        // Soft golden domestic indoor home illumination
        roomGlow.addColorStop(0, `rgba(251, 191, 36, ${ambientBloom})`);
        roomGlow.addColorStop(0.25, `rgba(251, 191, 36, ${ambientBloom * 0.65})`);
        roomGlow.addColorStop(0.5, `rgba(244, 63, 94, ${ambientBloom * 0.22})`); // tint of rose/orange falloff
        roomGlow.addColorStop(1, "rgba(9, 9, 13, 0)");

        ctx.fillStyle = roomGlow;
        ctx.fillRect(0, 0, cw, ch); // fill entire canvas with the lighting map (handles falloff via radial gradient!)
      }

      // Sequential progress state machine logic
      if (isPlaying) {
        const currentStage = activeStageIdRef.current;
        let duration = 2500 / playbackSpeed;
        if (currentStage === 1) {
          // Rule: Stage 1 active first, transition to next after exactly 2 seconds
          duration = 2000 / playbackSpeed; 
        }

        setStageProgress((prev) => {
          const nextProgress = prev + (delta / duration) * 100;
          if (nextProgress >= 100) {
            if (currentStage < 8) {
              setActiveStageId(currentStage + 1);
              return 0; // reset progress
            } else {
              if (isLooping) {
                // Return to first stage
                setActiveStageId(1);
                return 0;
              } else {
                setIsPlaying(false);
                return 100; // sustain full glow of bulb
              }
            }
          }
          return nextProgress;
        });
      }

      // Progress animation phase indices
      windStreamPhaseRef.current += 0.05 * playbackSpeed;
      
      // Rotative speed proportional to stages
      let bladesSpeed = 0;
      if (activeStageId >= 2) {
        bladesSpeed = 0.025 + Math.min(0.045, (activeStageId - 2) * 0.015);
      }
      turbineAngleRef.current += bladesSpeed * playbackSpeed;
      secondaryShaftAngleRef.current += bladesSpeed * 4 * playbackSpeed; // spins faster (from gearbox scaling!)
      gearPhaseRef.current += bladesSpeed * 3 * playbackSpeed;
      acWaveOffsetRef.current += 0.07 * playbackSpeed;

      // ----------------------------------------------------
      // EMIT PHYSICAL PARTICLES ACCORDING TO ACTIVE THERMAL/KINETIC STATES
      // ----------------------------------------------------

      // 1. Wind Flow Particles (Stage 1) - Generates continuously from left edge
      if (activeStageId === 1 || Math.random() < 0.85) {
        const flowY = windSourceY + (Math.random() - 0.5) * 100;
        particlesRef.current.push({
          id: particleIdCounter.current++,
          x: 0,
          y: flowY,
          vx: Math.random() * 2.8 + 2.5,
          vy: Math.sin(timestamp * 0.002 + flowY) * 0.25,
          size: Math.random() * 2.5 + 1.2,
          alpha: 0.9,
          color: "rgba(165, 243, 252, 0.85)", // faint cyan wind arrow elements
          life: 0,
          maxLife: 260,
          type: "wind"
        });
      }

      // 2. Turbine Collision Sparks (Stage 2)
      if (activeStageId >= 2) {
        // Emit cyan friction sparks where wind hits the turbine spinning blades
        if (activeStageId === 2 && Math.random() < 0.6) {
          const radialDist = Math.random() * 45;
          const randomAngle = Math.random() * Math.PI * 2;
          particlesRef.current.push({
            id: particleIdCounter.current++,
            x: positions[1].x + Math.cos(randomAngle) * radialDist,
            y: positions[1].y + Math.sin(randomAngle) * radialDist,
            vx: (Math.random() - 0.5) * 1.2,
            vy: (Math.random() - 0.5) * 1.2,
            size: Math.random() * 1.8 + 1,
            alpha: 1,
            color: "rgba(34, 211, 238, 0.9)", // spark cyan
            life: 0,
            maxLife: 35,
            type: "spark"
          });
        }
      }

      // 3. Rotor Shaft Torsional Beads (Stage 3)
      if (activeStageId >= 3) {
        if (activeStageId === 3 && Math.random() < 0.45) {
          // Travel inside the mechanical shaft block
          particlesRef.current.push({
            id: particleIdCounter.current++,
            x: positions[2].x - 15,
            y: positions[2].y + (Math.random() - 0.5) * 12,
            vx: Math.random() * 0.8 + 1.0,
            vy: 0,
            size: Math.random() * 2.2 + 0.8,
            alpha: 1,
            color: "rgba(56, 189, 248, 0.95)", // blue charge movement
            life: 0,
            maxLife: 60,
            type: "torsion_ring"
          });
        }
      }

      // 4. Gearbox High-Velocity Energy (Stage 4)
      if (activeStageId >= 4) {
        if (activeStageId === 4 && Math.random() < 0.5) {
          particlesRef.current.push({
            id: particleIdCounter.current++,
            x: positions[3].x,
            y: positions[3].y + (Math.random() - 0.5) * 20,
            vx: Math.random() * 1.2 + 1.8, // accelerated speed!
            vy: (Math.random() - 0.5) * 0.8,
            size: Math.random() * 2.0 + 1,
            alpha: 0.95,
            color: "rgba(99, 102, 241, 0.9)", // indigo energy dots
            life: 0,
            maxLife: 45,
            type: "gear_dust"
          });
        }
      }

      // 5. Generator Electromagnetic Spark Potential (Stage 5)
      if (activeStageId >= 5) {
        if (activeStageId === 5 && Math.random() < 0.65) {
          particlesRef.current.push({
            id: particleIdCounter.current++,
            x: positions[4].x,
            y: positions[4].y + (Math.random() - 0.5) * 35,
            vx: Math.random() * 0.5 + 1.0,
            vy: (Math.random() - 0.5) * 1.2,
            size: Math.random() * 2.2 + 1.2,
            alpha: 1,
            color: "rgba(147, 51, 234, 0.95)", // Purple electric induction ember
            life: 0,
            maxLife: 55,
            type: "spark"
          });
        }
      }

      // 6. AC Sine Wave electrical transport (Stage 6)
      if (activeStageId >= 6) {
        if (Math.random() < 0.45) {
          particlesRef.current.push({
            id: particleIdCounter.current++,
            x: positions[5].x,
            y: positions[5].y,
            vx: Math.random() * 2.2 + 3.2, // fast electrical flow!
            vy: 0,
            size: Math.random() * 2.5 + 1.2,
            alpha: 1,
            color: "rgba(244, 63, 94, 0.95)", // AC neon rose wave
            life: 0,
            maxLife: 150,
            type: "ac_wave",
            amplitude: Math.random() * 16 + 10,
            frequency: 0.045
          });
        }

        // Random electric static crackles
        if (activeStageId === 6 && Math.random() < 0.12) {
          const arcX = positions[5].x + Math.random() * (positions[6].x - positions[5].x);
          const arcY = positions[5].y + Math.sin((arcX - positions[5].x) * 0.045 - acWaveOffsetRef.current) * 14;
          particlesRef.current.push({
            id: particleIdCounter.current++,
            x: arcX,
            y: arcY,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            size: Math.random() * 1.8 + 0.8,
            alpha: 1.0,
            color: "#ffffff",
            life: 0,
            maxLife: 12,
            type: "discharge"
          });
        }
      }

      // 7. Transformer Modulations & Power grids (Stage 7)
      if (activeStageId >= 7) {
        if (activeStageId === 7 && Math.random() < 0.4) {
          particlesRef.current.push({
            id: particleIdCounter.current++,
            x: positions[6].x + 10,
            y: positions[6].y + (Math.random() - 0.5) * 28,
            vx: Math.random() * 1.5 + 2.0, // grid voltage transmission
            vy: 0,
            size: Math.random() * 2.0 + 1.0,
            alpha: 0.95,
            color: "rgba(249, 115, 22, 0.95)", // stepped-up orange grid currents
            life: 0,
            maxLife: 80,
            type: "grid_elec"
          });
        }
      }

      // 8. Light Bulb Emission Output (Stage 8)
      let brightnessRatio = 0;
      if (activeStageId === 8) {
        brightnessRatio = stageProgress / 100;
      } else if (activeStageId > 8) { // sustain
        brightnessRatio = 1.0;
      }

      // Outward particle photons/rays have been removed to prioritize soft ambient environmental illumination.

      // ----------------------------------------------------
      // DRAW CONNECTIVE STATIC WIRE LINES & CONDUIT CHANNELS
      // ----------------------------------------------------
      ctx.strokeStyle = "rgba(43, 45, 56, 0.45)";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // 1 to 2 (Wind to Turbine hub)
      ctx.beginPath();
      ctx.moveTo(positions[0].x, positions[0].y);
      ctx.lineTo(positions[1].x, positions[1].y);
      ctx.stroke();

      // 2 to 3 (Turbine Rotor to Shaft block)
      ctx.beginPath();
      ctx.moveTo(positions[1].x, positions[1].y);
      ctx.lineTo(positions[2].x, positions[2].y);
      ctx.stroke();

      // 3 to 4 (Shaft to Mechanical Gearbox)
      ctx.beginPath();
      ctx.moveTo(positions[2].x, positions[2].y);
      ctx.lineTo(positions[3].x, positions[3].y);
      ctx.stroke();

      // 4 to 5 (Gearbox to Generator inductor)
      ctx.beginPath();
      ctx.moveTo(positions[3].x, positions[3].y);
      ctx.lineTo(positions[4].x, positions[4].y);
      ctx.stroke();

      // 5 to 6 (Generator back-cable to grid line)
      ctx.beginPath();
      ctx.moveTo(positions[4].x + 28, positions[4].y);
      ctx.lineTo(positions[5].x, positions[5].y);
      ctx.stroke();

      // 6 to 7 (AC cable tunnel line)
      ctx.beginPath();
      ctx.moveTo(positions[5].x, positions[5].y);
      ctx.lineTo(positions[6].x, positions[6].y);
      ctx.stroke();

      // 7 to 8 (Transformer step output to bulb housing base)
      ctx.beginPath();
      ctx.moveTo(positions[6].x, positions[6].y);
      ctx.lineTo(positions[7].x - 22, positions[7].y + 12);
      ctx.strokeStyle = activeStageId >= 8 ? "rgba(251, 191, 36, 0.5)" : "rgba(43, 45, 56, 0.45)";
      ctx.lineWidth = activeStageId >= 8 ? 6 : 4;
      ctx.stroke();

      // --- DYNAMIC COLORED PATH LINE GLOWS OVERLAY ---
      ctx.save();
      ctx.shadowBlur = 10;

      if (activeStageId >= 1) {
        ctx.strokeStyle = "rgba(165, 243, 252, 0.4)";
        ctx.shadowColor = "rgba(165, 243, 252, 0.5)";
        ctx.beginPath();
        ctx.moveTo(positions[0].x, positions[0].y);
        ctx.lineTo(positions[1].x, positions[1].y);
        ctx.stroke();
      }
      if (activeStageId >= 3) {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
        ctx.shadowColor = "rgba(56, 189, 248, 0.7)";
        ctx.beginPath();
        ctx.moveTo(positions[2].x, positions[2].y);
        ctx.lineTo(positions[3].x, positions[3].y);
        ctx.stroke();
      }
      if (activeStageId >= 4) {
        ctx.strokeStyle = "rgba(99, 102, 241, 0.55)";
        ctx.shadowColor = "rgba(99, 102, 241, 0.7)";
        ctx.beginPath();
        ctx.moveTo(positions[3].x, positions[3].y);
        ctx.lineTo(positions[4].x, positions[4].y);
        ctx.stroke();
      }
      if (activeStageId >= 6) {
        ctx.strokeStyle = "rgba(244, 63, 94, 0.7)";
        ctx.shadowColor = "rgba(244, 63, 94, 0.8)";
        ctx.beginPath();
        ctx.moveTo(positions[5].x, positions[5].y);
        for (let x = positions[5].x; x <= positions[6].x; x += 4) {
          const wavePhase = (x - positions[5].x) * 0.045 - acWaveOffsetRef.current;
          const waveY = positions[5].y + Math.sin(wavePhase) * 14;
          ctx.lineTo(x, waveY);
        }
        ctx.stroke();
      }
      if (activeStageId >= 7) {
        const isBOn = activeStageId >= 8;
        ctx.strokeStyle = isBOn ? "rgba(251, 191, 36, 0.95)" : "rgba(249, 115, 22, 0.65)";
        ctx.shadowColor = isBOn ? "rgba(251, 191, 36, 1.0)" : "rgba(249, 115, 22, 0.8)";
        ctx.lineWidth = isBOn ? 4.5 : 2.0;
        ctx.beginPath();
        ctx.moveTo(positions[6].x, positions[6].y);
        ctx.lineTo(positions[7].x - 22, positions[7].y + 12);
        ctx.stroke();
      }
      ctx.restore();

      // ----------------------------------------------------
      // DRAW SPECIAL STAGE PHYSICAL VECTOR COMPONENT RENDERS
      // ----------------------------------------------------

      // 1. Stage 1: WIND SOURCE - Atmospheric wind current fields
      ctx.save();
      ctx.translate(positions[0].x, positions[0].y);
      ctx.strokeStyle = activeStageId === 1 ? "rgba(165, 243, 252, 0.4)" : "rgba(100, 116, 139, 0.15)";
      ctx.lineWidth = 1.8;
      // Draw three wind wavy atmospheric field streamers
      for (let sIdx = -1; sIdx <= 1; sIdx++) {
        const offsetStreamY = sIdx * 35;
        ctx.beginPath();
        for (let sx = -40; sx <= 40; sx += 4) {
          const sinePhase = sx * 0.05 - windStreamPhaseRef.current;
          const sy = offsetStreamY + Math.sin(sinePhase) * 7;
          if (sx === -40) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
      ctx.restore();

      // 2. Stage 2: WIND TURBINE - Tall pylon with actual spinning aero-blades
      ctx.save();
      const pylonCent = positions[1];
      ctx.translate(pylonCent.x, pylonCent.y);
      
      // Draw tall concrete tower pole
      ctx.strokeStyle = "rgba(148, 163, 184, 0.6)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 55);
      ctx.stroke();
      ctx.strokeStyle = "rgba(100, 116, 139, 0.3)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, 55);
      ctx.lineTo(10, 55);
      ctx.stroke();

      // Draw metallic nacelle head block
      ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
      ctx.strokeStyle = activeStageId >= 2 ? "rgba(34, 211, 238, 0.95)" : "rgba(100, 116, 139, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-8, -5, 16, 10, 3);
      ctx.fill();
      ctx.stroke();

      // Draw three rotating aerofoil blades
      ctx.save();
      ctx.rotate(turbineAngleRef.current);
      // Small core hub spinner
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();

      // Rotating aerofoil blade profiles
      ctx.fillStyle = activeStageId >= 2 ? "rgba(255, 255, 255, 0.9)" : "rgba(148, 163, 184, 0.35)";
      for (let b = 0; b < 3; b++) {
        ctx.rotate((120 * Math.PI) / 180);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-5, -12, -2, -34);
        ctx.quadraticCurveTo(3, -12, 0, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.restore();

      // 3. Stage 3: ROTOR SHAFT - Mechanical transmission rod rotating
      ctx.save();
      const shaftCent = positions[2];
      ctx.translate(shaftCent.x, shaftCent.y);

      // Shaft background casing
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.strokeStyle = activeStageId >= 3 ? "rgba(56, 189, 248, 0.95)" : "rgba(100, 116, 139, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-30, -10, 60, 20, 4);
      ctx.fill();
      ctx.stroke();

      // Internal metal driving axle with concentric lines
      ctx.strokeStyle = activeStageId >= 3 ? "rgba(56, 189, 248, 0.6)" : "rgba(71, 85, 105, 0.3)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-28, 0);
      ctx.lineTo(28, 0);
      ctx.stroke();

      // Rotating mechanical spiral screw representation
      if (activeStageId >= 3) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let sx = -24; sx <= 24; sx += 8) {
          const rotaryX = sx + ((timestamp * 0.04) % 8);
          if (rotaryX > 25) continue;
          ctx.moveTo(rotaryX, -7);
          ctx.lineTo(rotaryX + 4, 7);
        }
        ctx.stroke();
      }
      ctx.restore();

      // 4. Stage 4: GEARBOX UNIT - Epic gears interlocking and driving pinions
      ctx.save();
      const gearCent = positions[3];
      ctx.translate(gearCent.x, gearCent.y);

      // Casing block
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.strokeStyle = activeStageId >= 4 ? "rgba(99, 102, 241, 0.95)" : "rgba(100, 116, 139, 0.4)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-24, -28, 48, 56, 6);
      ctx.fill();
      ctx.stroke();

      // Big heavy spur gear (Rotor input side)
      ctx.save();
      ctx.translate(-10, 0);
      ctx.rotate(gearPhaseRef.current * 0.5);
      ctx.strokeStyle = activeStageId >= 4 ? "rgba(99, 102, 241, 0.85)" : "rgba(71, 85, 105, 0.5)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.stroke();
      // gear teeth spokes representation
      for (let t = 0; t < 8; t++) {
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-2, -17, 4, 3);
      }
      ctx.restore();

      // Small driven high-speed gear pinion driving generator
      ctx.save();
      ctx.translate(10, 0);
      ctx.rotate(-gearPhaseRef.current * 1.5 + 0.3); // reverse rotation direction, 3x faster speed!
      ctx.strokeStyle = activeStageId >= 4 ? "rgba(255, 255, 255, 0.95)" : "rgba(71, 85, 105, 0.5)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.stroke();
      for (let t = 0; t < 6; t++) {
        ctx.rotate(Math.PI / 3);
        ctx.strokeRect(-1.2, -8.2, 2.4, 2);
      }
      ctx.restore();

      ctx.restore();

      // 5. Stage 5: INDUCTION GENERATOR - Heavy rotating magnets with flux lines
      ctx.save();
      const genCent = positions[4];
      ctx.translate(genCent.x, genCent.y);

      // Casing structure
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.strokeStyle = activeStageId >= 5 ? "rgba(147, 51, 234, 0.95)" : "rgba(100, 116, 139, 0.4)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-24, -34, 48, 68, 6);
      ctx.fill();
      ctx.stroke();

      // Red North / Blue South magnetic blocks
      ctx.fillStyle = "rgba(239, 68, 68, 0.75)"; // North magnet red
      ctx.fillRect(-20, -30, 40, 10);
      ctx.fillStyle = "rgba(59, 130, 246, 0.75)"; // South magnet blue
      ctx.fillRect(-20, 20, 40, 10);

      // Alternating dashed Magnetic physical field flux lines
      if (activeStageId >= 5) {
        ctx.strokeStyle = "rgba(147, 51, 234, 0.35)";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        for (let lX = -12; lX <= 12; lX += 8) {
          ctx.beginPath();
          ctx.moveTo(lX, -20);
          ctx.lineTo(lX, 20);
          ctx.stroke();
        }
        ctx.setLineDash([]); // clear
      }

      // Spinning high-speed copper solenoid armature in-between
      ctx.save();
      ctx.rotate(secondaryShaftAngleRef.current);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-6, -11, 12, 22, 2);
      ctx.stroke();
      ctx.restore();
      ctx.restore();

      // 6. Stage 7: ELECTRICAL STEP-UP TRANSFORMER STATION - Solenoid wire loops
      ctx.save();
      const transCent = positions[6];
      ctx.translate(transCent.x, transCent.y);

      // Transformer mainframe box style
      ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
      ctx.strokeStyle = activeStageId >= 7 ? "rgba(249, 115, 22, 0.95)" : "rgba(100, 116, 139, 0.4)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-24, -28, 48, 56, 6);
      ctx.fill();
      ctx.stroke();

      // Iron core frame loops (Dual split solenoids)
      ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(-16, -18, 32, 36, 4);
      ctx.stroke();

      // Left copper wire loops solenoid spiral (Low Voltage input side)
      ctx.strokeStyle = activeStageId >= 6 ? "rgba(239, 68, 68, 0.8)" : "rgba(148, 163, 184, 0.3)";
      ctx.lineWidth = 1.8;
      for (let wy = -12; wy <= 12; wy += 6) {
        ctx.beginPath();
        ctx.arc(-16, wy, 5, -Math.PI/2, Math.PI/2, false);
        ctx.stroke();
      }

      // Right golden loop wire spikes (Stepped-up High Voltage output)
      ctx.strokeStyle = activeStageId >= 7 ? "rgba(249, 115, 22, 0.95)" : "rgba(148, 163, 184, 0.3)";
      ctx.lineWidth = 1;
      for (let wy = -14; wy <= 14; wy += 3) {
        ctx.beginPath();
        ctx.arc(16, wy, 5, -Math.PI/2, Math.PI/2, false);
        ctx.stroke();
      }
      ctx.restore();

      // 7. Stage 8: PHYSICAL SUSPENDED LIGHT BULB & FILAMENT
      ctx.save();
      const bulbCent = positions[7];
      ctx.translate(bulbCent.x, bulbCent.y);

      // Radiant backlight ambient halo bloom (representing static instant ON state)
      if (activeStageId >= 8) {
        const glowRadius = 80; // steady, non-animated
        const radialGlowGradient = ctx.createRadialGradient(0, -8, 1, 0, -8, glowRadius);
        radialGlowGradient.addColorStop(0, "rgba(253, 224, 71, 0.45)");
        radialGlowGradient.addColorStop(0.4, "rgba(234, 179, 8, 0.18)");
        radialGlowGradient.addColorStop(1, "rgba(9, 9, 11, 0)");

        ctx.fillStyle = radialGlowGradient;
        ctx.beginPath();
        ctx.arc(0, -8, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outer glassy envelope contours
      ctx.strokeStyle = activeStageId >= 8 ? "rgba(253, 224, 71, 0.95)" : "rgba(82, 82, 91, 0.5)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      // Elegant classic keyway lightbulb silhouette path
      ctx.moveTo(-16, 12);
      ctx.bezierCurveTo(-30, -3, -30, -25, -16, -40);
      ctx.bezierCurveTo(-4, -52, 16, -52, 28, -40);
      ctx.bezierCurveTo(42, -25, 42, -3, 28, 12);
      ctx.lineTo(18, 24);
      ctx.lineTo(-8, 24);
      ctx.lineTo(-16, 12);
      ctx.stroke();

      // Internal metal support conductive lines
      ctx.strokeStyle = "rgba(156, 163, 175, 0.65)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-7, 24);
      ctx.lineTo(-5, -6);
      ctx.moveTo(9, 24);
      ctx.lineTo(7, -6);
      ctx.stroke();

      // Highly active glowing tungsten coil filament
      const coilColor = activeStageId >= 8 ? `rgb(254, 240, 138)` : "rgba(113, 113, 122, 0.75)";
      ctx.strokeStyle = coilColor;
      ctx.lineWidth = activeStageId >= 8 ? 2.5 : 1.3;
      if (activeStageId >= 8) {
        ctx.shadowBlur = 6;
        ctx.shadowColor = "rgba(253, 224, 71, 0.95)";
      }
      ctx.beginPath();
      ctx.moveTo(-5, -6);
      ctx.quadraticCurveTo(1.0, -14, 7, -6);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Center discharge point bead (bright focus)
      if (activeStageId >= 8) {
        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#ffffff";
        ctx.beginPath();
        ctx.arc(1.0, -9, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Metallic socket base casing screw
      ctx.fillStyle = "rgba(113, 113, 122, 0.9)";
      ctx.strokeStyle = "rgba(63, 63, 70, 0.9)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-9, 24, 20, 13, 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();

      // ----------------------------------------------------
      // PHYSICAL ENGINE: UPDATE, COLLIDE, DISCHARGE PARTICLES
      // ----------------------------------------------------
      particlesRef.current = particlesRef.current.filter((p) => {
        p.life += 1 * playbackSpeed;
        let active = p.life < p.maxLife;

        // Kinematic vector updates based on particle category
        if (p.type === "wind") {
          p.x += p.vx * playbackSpeed;
          p.y += p.vy * playbackSpeed;

          // Check vector collisions hitting the turbine blades pylon area
          const dxToTurbine = p.x - positions[1].x;
          const dyToTurbine = p.y - positions[1].y;
          if (Math.abs(dxToTurbine) < 18 && Math.abs(dyToTurbine) < 55) {
            // Absorb wind wind vector, transfer kinetic force to blades!
            active = false; 
            if (activeStageId === 2) {
              // Emit dynamic splattering spark loops representing conversion
              for (let d = 0; d < 2; d++) {
                particlesRef.current.push({
                  id: particleIdCounter.current++,
                  x: p.x,
                  y: p.y,
                  vx: (Math.random() - 0.5) * 1.5,
                  vy: (Math.random() - 0.5) * 1.5,
                  size: Math.random() * 2 + 0.8,
                  alpha: 1.0,
                  color: "rgba(34, 211, 238, 0.9)", // cyan conversion flare
                  life: 0,
                  maxLife: 25,
                  type: "spark"
                });
              }
            }
          }
        } 
        else if (p.type === "spark" || p.type === "gear_dust") {
          p.x += p.vx * playbackSpeed;
          p.y += p.vy * playbackSpeed;
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        } 
        else if (p.type === "torsion_ring") {
          // Slide along mechanical shaft towards gearbox
          p.x += p.vx * playbackSpeed;
          if (p.x >= positions[3].x - 12) {
            active = false;
          }
        } 
        else if (p.type === "ac_wave") {
          p.x += p.vx * playbackSpeed;
          // offset y based on sine phase calculation
          const dx = p.x - positions[5].x;
          const wavePhase = dx * (p.frequency || 0.045) - acWaveOffsetRef.current * 0.5;
          p.y = positions[5].y + Math.sin(wavePhase) * (p.amplitude || 12);
          
          if (p.x >= positions[6].x) {
            active = false;
          }
        } 
        else if (p.type === "grid_elec") {
          p.x += p.vx * playbackSpeed;
          if (p.x >= positions[7].x - 22) {
            active = false;
          }
        } 
        else if (p.type === "photon") {
          // Gold photons expand outward with friction-free kinetics
          p.x += p.vx * playbackSpeed;
          p.y += p.vy * playbackSpeed;
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        }
        else if (p.type === "discharge") {
          // decay with zero kinetic speed
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        }

        // Draw this particle to our canvas screen
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        if (p.type === "photon" || p.type === "discharge") {
          ctx.shadowBlur = 6;
          ctx.shadowColor = p.color;
        }
        ctx.fillStyle = p.color;
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        return active;
      });

      // ----------------------------------------------------
      // DRAW HORIZONTAL INTERACTIVE ROADMAP STAGE NODES
      // ----------------------------------------------------
      positions.forEach((node, idx) => {
        const isCurrent = activeStageId === idx + 1;
        const isPassed = activeStageId > idx + 1;

        ctx.save();
        ctx.beginPath();
        ctx.arc(node.x, node.y, 11, 0, Math.PI * 2);

        if (isCurrent) {
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = WIND_STAGES[idx].glowColor;
          ctx.lineWidth = 3.5;
          ctx.shadowBlur = 12;
          ctx.shadowColor = WIND_STAGES[idx].glowColor;
        } else if (isPassed) {
          ctx.fillStyle = WIND_STAGES[idx].glowColor.replace("0.95", "0.22");
          ctx.strokeStyle = WIND_STAGES[idx].glowColor;
          ctx.lineWidth = 2.2;
        } else {
          ctx.fillStyle = "rgba(15, 15, 23, 0.72)";
          ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
          ctx.lineWidth = 1.5;
        }
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Stage number labels
        ctx.save();
        ctx.fillStyle = isCurrent 
          ? "#09090b" 
          : isPassed 
            ? "#ffffff" 
            : "rgba(148, 163, 184, 0.55)";
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(idx + 1), node.x, node.y);
        ctx.restore();
      });

      requestRef.current = requestAnimationFrame(physicsLoop);
    };

    requestRef.current = requestAnimationFrame(physicsLoop);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      resizeObserver.disconnect();
    };
  }, [isPlaying, activeStageId, stageProgress, playbackSpeed, isLooping]);

  const activeStageDetails = WIND_STAGES.find((s) => s.id === activeStageId) || WIND_STAGES[0];

  return (
    <div className="w-full flex flex-col space-y-6" id="wind-light-science-workflow-dashboard">
      
      {/* Premium Header Dashboard Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-950/60 dark:bg-black/40 border border-zinc-200/10 dark:border-zinc-800/80 p-5 rounded-2xl backdrop-blur-md">
        <div className="flex items-start space-x-3">
          <span className="bg-cyan-500/10 text-cyan-400 p-2.5 rounded-xl border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.15)] mt-0.5">
            <WindIcon className="w-6 h-6 animate-pulse" />
          </span>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-100 flex items-center gap-2">
              Wind Energy → Light Energy Complete Workflow Simulator
            </h1>
            <p className="text-xs text-zinc-400 mt-1 font-medium leading-relaxed max-w-2xl">
              An interactive 8-stage laboratory demonstrating how kinetic atmospheric currents transform into rotor torque, gear speeds, electromagnetic flux induction, and visible photon radiation.
            </p>
          </div>
        </div>

        {/* Audition synthesis and toggling cockpit */}
        <div className="flex items-center space-x-3 self-start md:self-center">
          <button
            onClick={() => setIsLooping(!isLooping)}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border flex items-center space-x-1.5 cursor-pointer ${
              isLooping 
                ? "bg-cyan-500/15 border-cyan-500/30 text-cyan-400" 
                : "bg-zinc-800/40 border-zinc-700/50 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLooping && isPlaying ? "animate-spin" : ""}`} />
            <span>{isLooping ? "Auto Loop: ON" : "Auto Loop: OFF"}</span>
          </button>
          
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 rounded-xl bg-zinc-800/60 hover:bg-zinc-700 text-slate-100 transition-all border border-zinc-700/50 cursor-pointer"
            title={isMuted ? "Unmute Synthesizer" : "Mute Synthesizer"}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>
      </div>

      {/* Main interactive Simulation Canvas with physical models */}
      <div 
        className="w-full h-[360px] bg-zinc-950 border border-zinc-200/15 dark:border-zinc-800/90 rounded-3xl overflow-hidden relative shadow-[inset_0_0_30px_rgba(255,255,255,0.01)] group select-none"
        id="wind-physics-interactive-viewport"
      >
        {/* Upper HUD Left - Current Active Stage Name & Energy Category */}
        <div className="absolute top-4 left-4 z-20 pointer-events-none flex flex-col space-y-1 bg-zinc-950/70 p-3.5 rounded-xl border border-zinc-800/80 backdrop-blur-sm">
          <span className="text-[10px] font-mono text-zinc-500 font-extrabold uppercase tracking-widest flex items-center gap-1.5">
            <span className="inline-block w-2- h-2 w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            Active conversion sequence
          </span>
          <span className="text-sm font-black text-slate-200 font-display">
            Stage {activeStageDetails.id}: {activeStageDetails.title}
          </span>
          <span style={{ color: activeStageDetails.glowColor }} className="text-[10px] font-mono font-bold tracking-wider uppercase">
            {activeStageDetails.energyType}
          </span>
        </div>

        {/* Upper HUD Right - Target statistics variables */}
        <div className="absolute top-4 right-4 z-20 pointer-events-none flex flex-col items-end">
          <span 
            className="text-[10px] font-mono font-black px-3 py-1 rounded-full border flex items-center transition-all duration-300 shadow-sm"
            style={{
              borderColor: activeStageDetails.glowColor,
              backgroundColor: activeStageDetails.glowColor.replace("0.95", "0.15"),
              color: activeStageDetails.glowColor
            }}
          >
            {activeStageDetails.id === 8 && stageProgress >= 90 ? (
              <span className="animate-pulse">LIGHT ON: 100%</span>
            ) : (
              <span>STAGE STRENGTH: {Math.round(stageProgress)}%</span>
            )}
          </span>
        </div>

        {/* Real-time Dynamic Analytics Gauge (Lower HUD Left) */}
        <div className="absolute bottom-4 left-4 z-20 pointer-events-none p-3.5 rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-md min-w-[210px]">
          <div className="flex items-center justify-between text-[10px] font-mono font-bold tracking-wider text-zinc-400 uppercase">
            <span>{activeStageDetails.statName}</span>
            <span className="text-cyan-400 bg-cyan-900/20 px-1.5 py-0.5 rounded text-[8px] animate-pulse">
              {activeStageDetails.statUnit}
            </span>
          </div>
          <p className="text-xl font-bold font-mono tracking-tight text-white mt-1">
            {activeStageDetails.getTargetStatVal(stageProgress)}
          </p>
          <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden mt-2">
            <div 
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${stageProgress}%`,
                backgroundColor: activeStageDetails.glowColor
              }}
            />
          </div>
        </div>

        {/* Floating human-ready structural margins text overlay */}
        <div className="absolute inset-x-0 top-[65px] bottom-16 pointer-events-none z-10 flex justify-between px-6 pointer-events-none select-none">
          {/* Wind Force label */}
          <div className="w-24 flex flex-col justify-end items-center mb-1">
            <span className="text-[10px] font-mono font-black text-zinc-400 bg-zinc-900-50 bg-zinc-900/30 px-2 py-0.5 rounded-full border border-zinc-800/40">
              WIND FLOW
            </span>
          </div>

          {/* Connected central stages indexes */}
          <div className="flex-1 flex justify-evenly items-center px-12">
            {WIND_STAGES.slice(1, 7).map((st) => {
              const active = activeStageId === st.id;
              const hasPassed = activeStageId > st.id;
              
              return (
                <div 
                  key={st.id}
                  className={`flex flex-col items-center transition-all duration-300 ${
                    active ? "scale-105" : "opacity-35"
                  }`}
                  style={{ width: "12%" }}
                >
                  <div 
                    className={`w-8 h-8 rounded-full flex items-center justify-center border font-mono text-[10px] font-black transition-all ${
                      active 
                        ? "bg-zinc-100 text-zinc-950 font-bold shadow-[0_0_15px_rgba(6,182,212,0.4)] border-cyan-400 animate-pulse" 
                        : hasPassed 
                          ? "bg-zinc-850/50 text-cyan-300 border-cyan-500/20" 
                          : "bg-zinc-950/80 text-zinc-650 border-zinc-900"
                    }`}
                  >
                    0{st.id}
                  </div>
                  <span className="text-[8px] font-mono tracking-tighter mt-1 truncate text-center text-zinc-500 max-w-full">
                    {st.title}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Light bulb destination */}
          <div className="w-24 flex flex-col justify-end items-center mb-1">
            <span className={`text-[10px] font-mono font-black px-2 py-0.5 rounded-full border transition-all duration-300
              ${activeStageId >= 8
                ? "text-yellow-200 bg-yellow-400/20 border-yellow-400/40 shadow-[0_0_12px_rgba(251,191,36,0.5)]"
                : "text-zinc-500 bg-zinc-900/30 border-zinc-800/40 opacity-55"
              }
            `}>
              LIGHT BULB
            </span>
          </div>
        </div>

        {/* Master physics canvas layer */}
        <canvas 
          ref={canvasRef}
          className="absolute inset-0 w-full h-full z-0"
        />

      </div>

      {/* Narrative Scientific Breakdown Panels (Stage descriptions) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="md:col-span-8 bg-zinc-900/50 dark:bg-zinc-950/40 border border-zinc-200/10 dark:border-zinc-800/80 rounded-2xl p-5 relative overflow-hidden backdrop-blur-md flex flex-col justify-center min-h-[140px]">
          
          <div className="absolute top-0 right-0 w-32 h-32 blur-3xl pointer-events-none rounded-full"
            style={{
              background: `radial-gradient(circle, ${activeStageDetails.glowColor.replace("0.95", "0.15")} 0%, transparent 70%)`
            }}
          />

          <span className="text-[9px] font-mono font-bold tracking-widest text-[#a855f7] dark:text-[#c084fc] uppercase mb-1.5 flex items-center gap-1.5">
            <BookOpen className="w-3 h-3" />
            Scientific Process Analysis
          </span>

          <span style={{ color: activeStageDetails.glowColor }} className="text-xs font-mono font-extrabold tracking-widest uppercase">
            Stage {activeStageDetails.id} Process Conversion
          </span>

          <h3 className="text-lg font-black text-slate-100 font-display mt-0.5 flex items-center gap-1.5">
            <span>{activeStageDetails.title}</span>
            <span className="text-xs text-zinc-500 font-mono italic">
              • {activeStageDetails.sub}
            </span>
          </h3>

          <p className="text-zinc-300 text-xs sm:text-sm mt-2 leading-relaxed font-sans font-medium">
            {activeStageDetails.description}
          </p>
        </div>

        {/* Micro Gauge Cockpit Information panel */}
        <div className="md:col-span-4 bg-zinc-900/50 dark:bg-zinc-950/40 border border-zinc-200/10 dark:border-zinc-800/80 rounded-2xl p-5 backdrop-blur-md flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-[9px] font-mono font-bold tracking-widest text-zinc-500 uppercase block">
              Transformation State
            </span>

            {/* Render dynamic thermodynamic path flow tags */}
            <div className="flex flex-col space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-400">Input Source:</span>
                <span className="text-cyan-300 font-semibold">Wind Kinetic</span>
              </div>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-400">Mechanical Efficiency:</span>
                <span className="text-emerald-400 font-semibold font-mono">~35% to 45%</span>
              </div>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-400">Direct Recurrent Frequency:</span>
                <span className="text-rose-400 font-semibold font-mono">60Hz Alternating</span>
              </div>
            </div>
          </div>

          <div className="bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-800/80 flex items-center space-x-2 mt-4">
            <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse shrink-0" />
            <span className="text-[10px] font-mono font-medium text-zinc-400 leading-tight">
              {activeStageId === 8 && stageProgress >= 85 
                ? "Bulb is fully energized! Kinetic Air Energy successfully illuminated the room."
                : `Energizing phase ${activeStageId} of 8 to complete the transfer.`
              }
            </span>
          </div>
        </div>
      </div>

      {/* Controllers and timing dials cockpit */}
      <div className="flex flex-col gap-3 p-4 rounded-xl bg-zinc-900/50 dark:bg-zinc-950/40 border border-zinc-200/10 dark:border-zinc-800/80">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          
          {/* Main button controls collection */}
          <div className="flex items-center space-x-1.5 bg-zinc-800/60 p-1 rounded-lg border border-zinc-700/50">
            
            <button
              onClick={() => {
                setIsPlaying(false);
                if (activeStageId > 1) {
                  setActiveStageId((prev) => prev - 1);
                  setStageProgress(0);
                } else {
                  setStageProgress(0);
                }
              }}
              className="p-1.5 rounded hover:bg-zinc-700 text-zinc-405 hover:text-white transition-all cursor-pointer"
              title="Previous Conversion Stage"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`p-2 rounded cursor-pointer transition-all ${
                isPlaying 
                  ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/25 shadow-sm" 
                  : "bg-amber-500/15 text-amber-400 border border-amber-500/25 shadow-sm"
              }`}
              title={isPlaying ? "Pause Timeline" : "Engage Timeline"}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            </button>

            <button
              onClick={() => {
                setIsPlaying(false);
                if (activeStageId < 8) {
                  setActiveStageId((prev) => prev + 1);
                  setStageProgress(0);
                } else {
                  setStageProgress(100);
                }
              }}
              className="p-1.5 rounded hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all cursor-pointer"
              title="Next Conversion Stage"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                setActiveStageId(1);
                setStageProgress(0);
                setIsPlaying(true);
                particlesRef.current = [];
              }}
              className="p-1.5 rounded hover:bg-zinc-700 text-zinc-404 hover:text-white transition-all cursor-pointer"
              title="Restart Sequence"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Speed settings selections */}
          <div className="flex items-center space-x-1.5 bg-zinc-800/60 p-1 rounded-lg border border-zinc-700/50">
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider pl-1.5 font-mono">RATE:</span>
            {[0.5, 1, 1.5, 2].map((speed) => (
              <button
                key={speed}
                onClick={() => setPlaybackSpeed(speed)}
                className={`px-2.5 py-1 rounded text-[10px] font-black font-mono transition-all cursor-pointer ${
                  playbackSpeed === speed
                    ? "bg-zinc-700 text-white font-extrabold"
                    : "text-zinc-500 hover:text-white"
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>

          {/* Status indicators */}
          <div className="font-mono text-[11px] font-bold tracking-tight text-slate-300">
            {activeStageId === 8 && stageProgress >= 85 ? (
              <span className="text-emerald-400 animate-pulse flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 fill-emerald-400" />
                CONVERTED: 100% LIGHT EMITTED
              </span>
            ) : (
              <span style={{ color: activeStageDetails.glowColor }} className="font-black">
                CONVERSION WAVE: {Math.round(((activeStageId - 1) / 7) * 100)}%
              </span>
            )}
          </div>

        </div>

        {/* Full bottom progress timeline strip bar indicator */}
        <div className="relative w-full">
          <div className="w-full bg-zinc-950/60 h-3 rounded overflow-hidden p-0.5 border border-zinc-800/50">
            <div 
              className="h-full rounded transition-all duration-100 ease-out"
              style={{
                width: `${(((activeStageId - 1) * 100) / 7) + (stageProgress / 7)}%`,
                backgroundColor: activeStageDetails.glowColor,
                boxShadow: `0 0 10px ${activeStageDetails.glowColor}`
              }} 
            />
          </div>
          
          {/* Timeline markers */}
          <div className="flex justify-between px-1 text-[8px] font-mono text-zinc-500 font-bold uppercase tracking-wider mt-1.5">
            <span>Stage 1 (Wind Flow)</span>
            <span>Stage 4 (Gearbox)</span>
            <span>Stage 8 (Visible Light)</span>
          </div>
        </div>
      </div>

      {/* Manual interactive stage roadmap selector panel */}
      <div className="bg-zinc-900/40 dark:bg-zinc-950/20 border border-zinc-250/20 dark:border-zinc-800/80 p-4 rounded-2xl relative">
        <h4 className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest mb-3 flex items-center space-x-1">
          <Gauge className="w-3.5 h-3.5 text-cyan-400" />
          <span>Interactive Stage Roadmap (Click any block to seek)</span>
        </h4>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {WIND_STAGES.map((st) => {
            const current = activeStageId === st.id;
            const completed = activeStageId > st.id;

            return (
              <div
                key={st.id}
                onClick={() => {
                  setIsPlaying(false);
                  setActiveStageId(st.id);
                  setStageProgress(0);
                }}
                className={`
                  p-3 rounded-xl border transition-all duration-300 cursor-pointer flex flex-col items-center justify-between text-center min-h-[90px] relative select-none
                  ${current 
                    ? st.id === 8
                      ? "bg-amber-950/45 border-amber-500/55 text-yellow-100 shadow-[0_0_18px_rgba(251,191,36,0.35)] scale-[1.04]"
                      : "bg-zinc-900 border-zinc-200/25 shadow-lg scale-[1.02]" 
                    : completed 
                      ? "bg-zinc-950/40 border-zinc-800/60 hover:bg-zinc-900/65" 
                      : "bg-transparent border-transparent opacity-45 hover:opacity-60"
                  }
                `}
              >
                <div className="flex items-center justify-between w-full text-[9px] font-mono text-zinc-500 font-black">
                  <span>0{st.id}</span>
                  {completed && <span className="text-emerald-400 font-extrabold text-[8px]">✓</span>}
                </div>

                <span className="text-xl my-1.5">{st.icon}</span>

                <h5 className="text-[10px] font-black tracking-tight text-white line-clamp-1 w-full mt-0.5">
                  {st.title}
                </h5>

                {/* Progress bar layer inside the node */}
                {current && (
                  <div className="w-8 h-1 bg-zinc-800 rounded-full mt-1.5 overflow-hidden">
                    <div 
                      className="h-full rounded-full" 
                      style={{ 
                        width: `${stageProgress}%`,
                        backgroundColor: st.glowColor 
                      }} 
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
