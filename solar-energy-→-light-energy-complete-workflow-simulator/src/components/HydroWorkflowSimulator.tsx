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
  Droplet,
  HelpCircle,
  ShieldCheck,
  Cpu
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Web Audio sound synthesizer for hydroelectric theme
const playWaterChime = (freq: number, type: OscillatorType, duration: number, isMuted: boolean) => {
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

const HYDRO_STAGES: SimulatorStage[] = [
  {
    id: 1,
    title: "Stored Reservoir",
    sub: "Gravitational Potential Energy",
    icon: "🏔️",
    energyType: "Water Head Potential",
    description: "Atmospheric precipitation and melting snow accumulate in a massive high-elevation reservoir behind the dam. Stored high above sea level, the dense liquid body amasses vast gravitational potential energy.",
    glowColor: "rgba(59, 130, 246, 0.95)", // blue
    accentClass: "border-blue-400 bg-blue-950/30 text-blue-300",
    statName: "Reservoir Water Level",
    statUnit: "Meters (Head Height)",
    getTargetStatVal: (p) => (p > 5 ? (220 - (p * 0.05) + Math.sin(p * 0.2) * 0.15).toFixed(1) : "220.0")
  },
  {
    id: 2,
    title: "Intake Gate",
    sub: "Potential to Kinetic Shift",
    icon: "🎛️",
    energyType: "Initial Kinetic Wave",
    description: "High-pressure control gates roll open. Drawn downward by gravity, hydrostatic current forces millions of gallons of water into the intake tunnel structure, continuously translating static weight into kinetic fluid velocity.",
    glowColor: "rgba(34, 211, 238, 0.95)", // bright cyan
    accentClass: "border-cyan-500 bg-cyan-900/20 text-cyan-400",
    statName: "Intake Water Flow Rate",
    statUnit: "m³/s (Volume Flow)",
    getTargetStatVal: (p) => (p > 5 ? Math.round(15 + (p * 3.85)) : 0)
  },
  {
    id: 3,
    title: "Penstock Pipe",
    sub: "Hydrostatic Pipeline Acceleration",
    icon: "🌊",
    energyType: "High-Velocity Hydraulic",
    description: "Water plunges down a steep, heavily reinforced diagonal steel pipe called a penstock. Confined to high pressures, the hydraulic column accelerates dramatically, concentrating enormous mechanical kinetic vectors.",
    glowColor: "rgba(14, 165, 233, 0.95)", // sky blue
    accentClass: "border-sky-500 bg-sky-900/20 text-sky-400",
    statName: "Hydrostatic Pressure",
    statUnit: "PSI (Pipeline Force)",
    getTargetStatVal: (p) => (p > 5 ? Math.round(120 + (p * 4.3)) : 0)
  },
  {
    id: 4,
    title: "Hydro Turbine",
    sub: "Rotational Momentum Transfer",
    icon: "🌀",
    energyType: "Turbine Blade Rotational Torque",
    description: "The accelerated high-pressure water column smashes into the heavy curved blades of a Francis or Kaplan hydro turbine, transferring fluid kinetic energy into extreme mechanical rotation and torque.",
    glowColor: "rgba(168, 85, 247, 0.95)", // purple
    accentClass: "border-purple-500 bg-purple-900/20 text-purple-400",
    statName: "Blade Rotational Speed",
    statUnit: "RPM (Turbine Speed)",
    getTargetStatVal: (p) => (p > 5 ? Math.round(10 + (p * 1.7)) : 0)
  },
  {
    id: 5,
    title: "Rotating Shaft",
    sub: "Mechanical Axis Drive",
    icon: "🔩",
    energyType: "Mechanical Rotational Energy",
    description: "The rotating turbine hub drives a massive vertical steel main shaft. Extreme torsional mechanical torque is transferred directly upwards, establishing a friction-free mechanical rotational link into the generator base.",
    glowColor: "rgba(236, 72, 153, 0.95)", // vibrant rose
    accentClass: "border-rose-500 bg-rose-900/20 text-rose-400",
    statName: "Concentric Torsion Load",
    statUnit: "kN·m (Newton Torque)",
    getTargetStatVal: (p) => (p > 5 ? Math.round(450 + (p * 18.5)) : 0)
  },
  {
    id: 6,
    title: "Coil Generator",
    sub: "Electromagnetic Induction Cycle",
    icon: "⚡",
    energyType: "Electromagnetic Induction Current",
    description: "At the generator core, massive field magnets rotate inside static copper winding rings (stators). The moving magnetic flux forces free core electrons to flow, generating clean Alternating Current electricity.",
    glowColor: "rgba(234, 179, 8, 0.95)", // yellow-orange
    accentClass: "border-amber-500 bg-amber-950/20 text-amber-400",
    statName: "Current Electromotive Force",
    statUnit: "Amperes / Tesla",
    getTargetStatVal: (p) => (p > 5 ? `${(1.2 + p * 0.048).toFixed(2)} T` : "0.00 T")
  },
  {
    id: 7,
    title: "Transformer Grid",
    sub: "Step-up Grid Transmission",
    icon: "🎛️",
    energyType: "High Voltage Transmission",
    description: "AC potential flows into step-up transformers, amplifying structural voltage to decrease transmission losses. Step-down sub-stations route this energy through city grid power lines safely to household outlets.",
    glowColor: "rgba(249, 115, 22, 0.95)", // neon orange
    accentClass: "border-orange-500 bg-orange-950/20 text-orange-400",
    statName: "Grid Power Export Line",
    statUnit: "kV (Transmission potential)",
    getTargetStatVal: (p) => (p > 5 ? (115 + p * 3.8).toFixed(1) : "0.0")
  },
  {
    id: 8,
    title: "Bulb Output Node",
    sub: "Electrical Conversion to Lumens",
    icon: "💡",
    energyType: "Luminous Ambient Photon Energy",
    description: "Electricity reaches the LED circuit nodes inside the bulb. Electrons drop between semi-conductive energy band gaps, releasing stable visible light photons that illuminate the surrounding environment completely.",
    glowColor: "rgba(253, 224, 71, 0.95)", // warm gold yellow
    accentClass: "border-yellow-400 bg-yellow-950/20 text-yellow-300",
    statName: "Luminous Illuminating Output",
    statUnit: "Lumens (lm)",
    getTargetStatVal: (p) => (p > 10 ? Math.round(p * 15.5 + 40) : 0)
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
  type: "water_slow" | "water_kinetic" | "pressure_spark" | "rotary_ring" | "shaft_friction" | "mag_wave" | "electricity" | "none";
}

export default function HydroWorkflowSimulator() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeStageId, setActiveStageId] = useState(1);
  const [stageProgress, setStageProgress] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.5); // 0.5x, 1x, 1.5x, 2x
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(false);

  // High performance visual state elements tracking
  const particlesRef = useRef<Particle[]>([]);
  const requestRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const particleIdCounter = useRef<number>(0);

  // Dynamic mechanical rotation parameters updated continuously per frame
  const turbineRotationAngle = useRef<number>(0);
  const gateLiftingProgress = useRef<number>(0); // 0 to 30px height lift value

  const activeStageDetails = HYDRO_STAGES.find((s) => s.id === activeStageId) || HYDRO_STAGES[0];

  // State & Ref systems to persist advanced fluid dynamics parameters
  const bubblesRef = useRef<{ progress: number; yOffset: number; r: number; speed: number }[]>([]);
  const splashRef = useRef<{ x: number; y: number; vx: number; vy: number; size: number; alpha: number; life: number; maxLife: number }[]>([]);
  const currentWaterSpeed = useRef(0);
  const waterPhase = useRef(0);

  // Sound triggers on stage change
  useEffect(() => {
    playWaterChime(180 + activeStageId * 50, "sine", 0.18, isMuted);
  }, [activeStageId]);

  // Main Canvas Rendering & Physics Mechanics Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      const container = canvas.parentElement;
      if (container) {
        canvas.width = container.clientWidth * window.devicePixelRatio;
        canvas.height = container.clientHeight * window.devicePixelRatio;
        canvas.style.width = "100%";
        canvas.style.height = "100%";
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Initialize the bubbles list with continuous coordinate progress values (0 to 1 along Penstock)
    if (bubblesRef.current.length === 0) {
      for (let i = 0; i < 28; i++) {
        bubblesRef.current.push({
          progress: Math.random(),
          yOffset: (Math.random() - 0.5) * 15,
          r: Math.random() * 2.2 + 0.8,
          speed: Math.random() * 0.4 + 0.8
        });
      }
    }

    // Coordinate Anchors mapping elements horizontally:
    // Reservoir -> Intake -> Penstock -> Turbine -> Shaft -> Generator -> Grid Lines -> Light Bulb
    const animate = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const deltaTime = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      // Ensure stable bounds
      const cw = canvas.width / window.devicePixelRatio;
      const ch = canvas.height / window.devicePixelRatio;

      // Elements Vectors Map
      const damWallX = cw * 0.18;
      const intakeGateY = ch / 2 - 15;
      const penstockEndX = cw * 0.38;
      const penstockEndY = ch / 2 + 55;
      const turbineCenter = { x: cw * 0.44, y: ch / 2 + 55 };
      const generatorCenter = { x: cw * 0.58, y: ch / 2 - 15 };
      const transformerCenter = { x: cw * 0.74, y: ch / 2 - 15 };
      const bulbCenter = { x: cw * 0.92, y: ch / 2 - 10 };

      // Playback ticks multipliers
      const updateStepMultiplier = playbackSpeed * 0.75;

      // Update timeline automatically if playing is engaged
      if (isPlaying) {
        setStageProgress((prev) => {
          const next = prev + 0.4 * playbackSpeed;
          if (next >= 100) {
            setActiveStageId((prevId) => {
              if (prevId < 8) {
                return prevId + 1;
              } else {
                if (isLooping) {
                  return 1; // loop sequence
                } else {
                  setIsPlaying(false);
                  return prevId;
                }
              }
            });
            return 0; // reset
          }
          return next;
        });
      }

      // Smooth interpolation of dynamic fluid pressure/velocity
      let targetSpeed = 0.05; // continuous active base stream
      if (activeStageId === 1) {
        targetSpeed = 0.15; // idle water movement
      } else if (activeStageId === 2) {
        // Gates opening gradually releases velocity
        targetSpeed = 0.15 + (stageProgress / 100) * 3.35;
      } else if (activeStageId >= 3) {
        targetSpeed = 3.5; // full operational rush
      }
      currentWaterSpeed.current += (targetSpeed - currentWaterSpeed.current) * 0.08;

      // Translate speeds into fluid wave phases
      waterPhase.current += currentWaterSpeed.current * 0.06 * updateStepMultiplier;

      // Physics turbine rotational speed coupled directly to the flowing water speed!
      if (activeStageId >= 4) {
        // Rotational speed is proportional to currentWaterSpeed.
        // At peak flow (3.5), let's make it spin fast (0.095 * currentWaterSpeed ~ 0.33 radians/frame)
        const speedCoefficient = 0.095;
        const rotationalForce = currentWaterSpeed.current * speedCoefficient;

        if (isPlaying) {
          turbineRotationAngle.current += rotationalForce * updateStepMultiplier;
        } else {
          turbineRotationAngle.current += 0.006 * updateStepMultiplier; // slow idle pause drift
        }
      } else {
        // Even before Stage 4 is active, if water is flowing through penstock, let the turbine pivot/spin correspondingly!
        if (activeStageId === 2 || activeStageId === 3) {
          const speedCoefficient = 0.055;
          turbineRotationAngle.current += currentWaterSpeed.current * speedCoefficient * updateStepMultiplier;
        } else {
          turbineRotationAngle.current += 0.001 * updateStepMultiplier; // standby idle
        }
      }

      // Smoothly lift intake gate block upwards
      if (activeStageId >= 2) {
        let liftTarget = 28; // completely open boundary is 28px
        if (activeStageId === 2) {
          liftTarget = (stageProgress / 100) * 28;
        }
        gateLiftingProgress.current += (liftTarget - gateLiftingProgress.current) * 0.1;
      } else {
        gateLiftingProgress.current += (0 - gateLiftingProgress.current) * 0.1;
      }

      // Wipe/draw frame background base
      ctx.fillStyle = "rgba(9, 9, 11, 0.22)"; // rich deep background
      ctx.fillRect(0, 0, cw, ch);

      // --- CRITICAL USER REQUIREMENT: POINT-LIGHT ROOM ILLUMINATION ---
      // The environment illuminates exactly like a Point Light in Three.js when bulb activates at stage 8.
      // Light spreads naturally over pipes, concrete surfaces, labels, and boundaries with gradual falloff distance.
      if (activeStageId === 8) {
        const energyRatio = 0.3 + 0.7 * (stageProgress / 100);
        const ambientBloom = energyRatio * 0.45; // peak natural room luminance
        const bloomRadius = 480;

        const spaceLuminance = ctx.createRadialGradient(
          bulbCenter.x, bulbCenter.y - 10, 4,
          bulbCenter.x, bulbCenter.y - 10, bloomRadius
        );
        spaceLuminance.addColorStop(0, `rgba(253, 224, 71, ${ambientBloom})`); // warm core
        spaceLuminance.addColorStop(0.2, `rgba(251, 191, 36, ${ambientBloom * 0.75})`); // secondary golden ring
        spaceLuminance.addColorStop(0.55, `rgba(244, 63, 94, ${ambientBloom * 0.22})`); // copper / crimson boundary glow
        spaceLuminance.addColorStop(0.9, `rgba(30, 41, 59, ${ambientBloom * 0.04})`); // structural dark illumination
        spaceLuminance.addColorStop(1, "rgba(9, 9, 11, 0)"); // boundary edge fading

        ctx.fillStyle = spaceLuminance;
        ctx.fillRect(0, 0, cw, ch);
      }

      // --- PARTICAL SPARK LIFECYCLES (For Electric & Magnetism overlays) ---
      // 1. Stage 6 Generator Induction Sparkles
      if (activeStageId === 6 && Math.random() < 0.85) {
        const loopAngle = Math.random() * Math.PI * 2;
        particlesRef.current.push({
          id: particleIdCounter.current++,
          x: generatorCenter.x + Math.cos(loopAngle) * 23,
          y: generatorCenter.y + Math.sin(loopAngle) * 23,
          vx: -Math.sin(loopAngle) * 3.0,
          vy: Math.cos(loopAngle) * 3.0,
          size: Math.random() * 2.5 + 1.2,
          alpha: 1,
          color: "rgba(234, 179, 8, 0.95)", // magnetic gold yellow
          life: 0,
          maxLife: 45,
          type: "mag_wave"
        });
      }

      // 2. Stage 7 Electricity currents over the lattice pathways
      if (activeStageId === 7 && Math.random() < 0.9) {
        particlesRef.current.push({
          id: particleIdCounter.current++,
          x: generatorCenter.x + 10,
          y: generatorCenter.y,
          vx: Math.random() * 3.0 + 3.0,
          vy: (Math.random() - 0.5) * 0.2,
          size: Math.random() * 2.2 + 1.1,
          alpha: 1,
          color: "rgba(249, 115, 22, 0.95)", // vibrant copper electricity
          life: 0,
          maxLife: 100,
          type: "electricity"
        });
      }

      // UPDATE & ADVANCE PERSISTENT BUBBLES IN PENSTOCK
      if (bubblesRef.current.length > 0) {
        for (let b of bubblesRef.current) {
          // speed depends directly on water speed current!
          b.progress += 0.0035 * currentWaterSpeed.current * b.speed * updateStepMultiplier;
          if (b.progress > 1.0) {
            b.progress = 0;
            b.yOffset = (Math.random() - 0.5) * 15;
            b.r = Math.random() * 2.0 + 0.8;
          }
        }
      }

      // UPDATE & ADVANCE ACTIVE CASCADE TURBINE SPLASH DROPS
      if (splashRef.current.length > 0) {
        for (let i = splashRef.current.length - 1; i >= 0; i--) {
          const s = splashRef.current[i];
          s.life += 1 * updateStepMultiplier;
          s.x += s.vx * updateStepMultiplier;
          s.y += s.vy * updateStepMultiplier;
          s.vy += 0.12 * updateStepMultiplier; // gravitation pulling downward drops
          s.alpha = Math.max(0, 1 - (s.life / s.maxLife));
          
          if (s.life >= s.maxLife || s.y > ch) {
            splashRef.current.splice(i, 1);
          }
        }
      }

      // GENERATE NEW CASCADE TURBINE SPLASH DROPS (Stage 4 striking blades)
      if (activeStageId >= 4 && currentWaterSpeed.current > 0.5 && Math.random() < 0.88) {
        const dropSpawnCounts = Math.ceil(currentWaterSpeed.current * 0.8);
        for (let j = 0; j < dropSpawnCounts; j++) {
          splashRef.current.push({
            x: turbineCenter.x - 12 + (Math.random() - 0.5) * 8,
            y: turbineCenter.y - 5 + (Math.random() - 0.5) * 12,
            vx: -(Math.random() * 1.5 + 0.4) + (Math.random() - 0.5) * 1.5, // arc splatters backwards
            vy: -(Math.random() * 2.0 + 0.5), // shoots slightly upwards then drops
            size: Math.random() * 2.8 + 0.8,
            alpha: 1.0,
            life: 0,
            maxLife: 25 + Math.random() * 30
          });
        }
      }

      // --- GRAPHICS LAYER 1: ACTUAL PHYSICAL WATER AND SOLID VOLUMES ---
      // A. Stored Reservoir (Stage 1 & 2)
      // Base pool channel fill
      ctx.fillStyle = "rgba(12, 24, 48, 0.4)";
      ctx.fillRect(10, ch * 0.15, damWallX - 10, ch * 0.57);

      // Liquid body with real vortex suction drawdown dip near intake gate
      ctx.save();
      const reservoirWaterLevelY = ch * 0.44; // static stable line
      const dipLimit = Math.max(0, (gateLiftingProgress.current / 28) * 10); // dips up to 10px down near gateline
      
      ctx.fillStyle = activeStageId === 1 ? "rgba(59, 130, 246, 0.45)" : "rgba(14, 165, 233, 0.35)";
      ctx.beginPath();
      ctx.moveTo(10, ch * 0.72);
      ctx.lineTo(10, reservoirWaterLevelY);

      // Grid waves from left to right, sinking heavily near the right damWall intake structure
      for (let x = 10; x <= damWallX; x += 6) {
        const proximityRatio = Math.max(0, (x - 10) / (damWallX - 10)); // 0 = left, 1 = dam wall
        const currentDip = Math.pow(proximityRatio, 3.5) * dipLimit; // quadratic gravity curve vortex
        const wavesHeight = Math.sin(x * 0.07 + waterPhase.current * 0.5) * 2.2;
        ctx.lineTo(x, reservoirWaterLevelY + wavesHeight + currentDip);
      }
      ctx.lineTo(damWallX, ch * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // B. Water Intake Entrance Area (Stage 2 releasing)
      // Slicing water path flowing inside gate aperture if gate is open
      if (gateLiftingProgress.current > 0.5) {
        ctx.save();
        const apertureHeight = gateLiftingProgress.current;
        const apertureTopY = intakeGateY + (28 - apertureHeight);
        
        // Solid liquid chunk bridging Reservoir to Penstock entrance
        ctx.fillStyle = "rgba(14, 165, 233, 0.85)";
        ctx.fillRect(damWallX - 8, apertureTopY, 12, apertureHeight);

        // Ripple velocity arrows pointing forward (Stage 2 physics focus)
        if (activeStageId === 2) {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          const arrowX = damWallX - 4 + (stageProgress % 20);
          ctx.moveTo(arrowX - 8, intakeGateY + 14);
          ctx.lineTo(arrowX, intakeGateY + 14);
          ctx.lineTo(arrowX - 3, intakeGateY + 11);
          ctx.moveTo(arrowX, intakeGateY + 14);
          ctx.lineTo(arrowX - 3, intakeGateY + 17);
          ctx.stroke();
        }
        ctx.restore();
      }

      // C. Penstock Pipeline (Stage 3 actual full volumetric streaming water)
      if (gateLiftingProgress.current > 2.0) {
        ctx.save();
        // Matching linear angle gradient for a volumetric fluid cylinder look inside penstock
        const penstockGrad = ctx.createLinearGradient(damWallX, intakeGateY + 14, penstockEndX, penstockEndY);
        penstockGrad.addColorStop(0, "rgba(29, 78, 216, 0.85)"); // deep intake water
        penstockGrad.addColorStop(0.4, "rgba(14, 165, 233, 0.9)"); // rapid middle skyblue
        penstockGrad.addColorStop(1, "rgba(34, 211, 238, 0.95)"); // rushing cyan force water

        ctx.fillStyle = penstockGrad;
        ctx.beginPath();
        // Complete volumetric bounding box matching penstock outline coordinates
        ctx.moveTo(damWallX + 4, intakeGateY + 1);
        ctx.lineTo(penstockEndX, penstockEndY - 13);
        ctx.lineTo(penstockEndX, penstockEndY + 13);
        ctx.lineTo(damWallX + 4, intakeGateY + 27);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Overlay scrolling wave paths (shear velocity current texture) inside the pipe body
        const drawFluidLineInPipe = (startYOffset: number, thickness: number, color: string, amplitude: number, frequency: number, phaseOffset: number) => {
          ctx.save();
          ctx.strokeStyle = color;
          ctx.lineWidth = thickness;
          ctx.lineCap = "round";
          ctx.beginPath();
          for (let cx = damWallX + 4; cx <= penstockEndX; cx += 4) {
            const ratio = (cx - (damWallX + 4)) / (penstockEndX - (damWallX + 4));
            const targetBaseY = (intakeGateY + 14) + ratio * (penstockEndY - (intakeGateY + 14));
            // Minus wave phase drives waves forward down the slope diagonal
            const ripple = Math.sin(ratio * frequency - waterPhase.current * 1.8 + phaseOffset) * amplitude;
            ctx.lineTo(cx, targetBaseY + startYOffset + ripple);
          }
          ctx.stroke();
          ctx.restore();
        };

        // Stack multiple wave currents to create turbulent liquid friction highlight
        drawFluidLineInPipe(0, 4.0, "rgba(29, 78, 216, 0.42)", 2.4, 11, 0);
        drawFluidLineInPipe(-4, 2.0, "rgba(34, 211, 238, 0.55)", 1.8, 15, Math.PI * 0.5);
        drawFluidLineInPipe(4, 1.8, "rgba(255, 255, 255, 0.35)", 1.5, 18, Math.PI);

        // D. Render Penstock Pipe Micro-Bubbles
        if (bubblesRef.current.length > 0) {
          for (let b of bubblesRef.current) {
            const bx = damWallX + 4 + b.progress * (penstockEndX - (damWallX + 4));
            const baseY = (intakeGateY + 14) + b.progress * (penstockEndY - (intakeGateY + 14));
            // High frequency bubble wiggling offset
            const wiggleY = Math.sin(b.progress * 30 + waterPhase.current * 2.5) * 1.8;
            const by = baseY + b.yOffset + wiggleY;

            // Translucent gas pocket bubbles
            ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
            ctx.beginPath();
            ctx.arc(bx, by, b.r, 0, Math.PI * 2);
            ctx.fill();
            // shiny highlight dot
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(bx - b.r * 0.3, by - b.r * 0.3, b.r * 0.3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // E. Turbine Jet Spray Impact (Stage 4 striking rotor blades)
      if (currentWaterSpeed.current > 0.1) {
        ctx.save();
        const turbineImpactX = turbineCenter.x - 14;

        // Custom curving jet stream modeling nozzle kinetic ejection
        const streamGrad = ctx.createLinearGradient(penstockEndX, penstockEndY, turbineImpactX, turbineCenter.y);
        streamGrad.addColorStop(0, "rgba(34, 211, 238, 0.95)");
        streamGrad.addColorStop(0.5, "rgba(14, 165, 233, 0.9)");
        streamGrad.addColorStop(1, "rgba(255, 255, 255, 0.95)"); // white hot foaming impact zone

        ctx.strokeStyle = streamGrad;
        ctx.lineWidth = 14 * (0.2 + 0.8 * (currentWaterSpeed.current / 3.5)); // thick wide volume
        ctx.lineCap = "round";

        ctx.beginPath();
        ctx.moveTo(penstockEndX, penstockEndY);
        // Bezier arch hitting the blade profile nicely
        ctx.bezierCurveTo(
          penstockEndX + 15, penstockEndY + 3,
          turbineImpactX - 10, turbineCenter.y - 12,
          turbineImpactX, turbineCenter.y - 4
        );
        ctx.stroke();
        ctx.restore();

        // Highlight foam spots at turbine core
        ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
        for (let idx = 0; idx < 3; idx++) {
          const foamX = turbineImpactX + (Math.random() - 0.5) * 8;
          const foamY = (turbineCenter.y - 4) + (Math.random() - 0.5) * 9;
          ctx.beginPath();
          ctx.arc(foamX, foamY, Math.random() * 3.5 + 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // F. Tailrace Channel Discharge (Stage 5 draining outlet)
      // Water cascading downward from turbine house into the tail pool
      if (currentWaterSpeed.current > 0.1) {
        ctx.save();
        const waterfallGrad = ctx.createLinearGradient(turbineCenter.x, turbineCenter.y + 16, turbineCenter.x, ch - 8);
        waterfallGrad.addColorStop(0, "rgba(34, 211, 238, 0.8)");
        waterfallGrad.addColorStop(1, "rgba(29, 78, 216, 0.95)");

        ctx.fillStyle = waterfallGrad;
        ctx.beginPath();
        ctx.moveTo(turbineCenter.x - 22, turbineCenter.y + 16);
        ctx.bezierCurveTo(
          turbineCenter.x - 14, turbineCenter.y + 24,
          turbineCenter.x - 16, ch - 30,
          turbineCenter.x - 24, ch
        );
        ctx.lineTo(turbineCenter.x + 28, ch);
        ctx.bezierCurveTo(
          turbineCenter.x + 18, ch - 30,
          turbineCenter.x + 14, turbineCenter.y + 24,
          turbineCenter.x + 22, turbineCenter.y + 16
        );
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // G. Tailrace Returning Winding River Bed Outlet (Water never disappears!)
      ctx.save();
      // Draw tail pool canal layout container profile
      ctx.fillStyle = "rgba(11, 19, 36, 0.82)"; // deep background canal layout
      ctx.beginPath();
      ctx.moveTo(turbineCenter.x - 60, turbineCenter.y + 25);
      ctx.bezierCurveTo(turbineCenter.x + 35, turbineCenter.y + 25, cw * 0.7, ch - 6, cw, ch - 6);
      ctx.lineTo(cw, ch);
      ctx.lineTo(turbineCenter.x - 60, ch);
      ctx.closePath();
      ctx.fill();

      // Fluid blue river volume
      const riverGrad = ctx.createLinearGradient(turbineCenter.x - 60, ch, cw, ch);
      riverGrad.addColorStop(0, "rgba(59, 130, 246, 0.65)");
      riverGrad.addColorStop(0.5, "rgba(14, 165, 233, 0.75)");
      riverGrad.addColorStop(1, "rgba(34, 211, 238, 0.85)");

      ctx.fillStyle = riverGrad;
      ctx.beginPath();
      ctx.moveTo(turbineCenter.x - 60, ch);

      // Plot wavy surface curves represent natural flowing water returning to downstream riverbeds
      for (let rx = turbineCenter.x - 60; rx <= cw; rx += 6) {
        const ratio = (rx - (turbineCenter.x - 60)) / (cw - (turbineCenter.x - 60));
        const baseCurveY = (turbineCenter.y + 21) + (ch - 8 - (turbineCenter.y + 21)) * Math.pow(ratio, 0.72);
        const waveRipple = Math.sin(rx * 0.045 - waterPhase.current * 0.7) * (3.0 * Math.max(0.18, currentWaterSpeed.current / 3.5));
        ctx.lineTo(rx, baseCurveY - 4 + waveRipple);
      }
      ctx.lineTo(cw, ch);
      ctx.closePath();
      ctx.fill();

      // Gleaming white turbulent foam lines over river canal surface
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      let printBegun = false;
      for (let rx = turbineCenter.x - 55; rx <= cw; rx += 7) {
        const ratio = (rx - (turbineCenter.x - 55)) / (cw - (turbineCenter.x - 55));
        const baseCurveY = (turbineCenter.y + 20) + (ch - 8 - (turbineCenter.y + 20)) * Math.pow(ratio, 0.72);
        const foamRipple = Math.sin(rx * 0.055 - waterPhase.current * 0.95) * (2.0 * Math.max(0.1, currentWaterSpeed.current / 3.5));
        if (!printBegun) {
          ctx.moveTo(rx, baseCurveY - 2 + foamRipple);
          printBegun = true;
        } else {
          ctx.lineTo(rx, baseCurveY - 2 + foamRipple);
        }
      }
      ctx.stroke();

      // DRAW ACTIVE SPLASH DROPS ON TOP OF FLOWS (Gravity cascading splatters)
      if (splashRef.current.length > 0) {
        ctx.save();
        for (let s of splashRef.current) {
          ctx.globalAlpha = s.alpha;
          ctx.fillStyle = "rgba(207, 250, 254, 0.85)"; // bright sparkling splash cyan-white
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();

      // --- GRAPHICS LAYER 2: SOLID HEAVY INFRASTRUCTURE / REINFORCEMENTS ---
      // Concrete Dam Walls
      ctx.fillStyle = "rgba(39, 39, 44, 1)";
      ctx.strokeStyle = "rgba(71, 85, 105, 0.55)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(damWallX, ch * 0.14);
      ctx.lineTo(damWallX + 15, ch * 0.14);
      ctx.lineTo(damWallX + 15, intakeGateY - 14);
      ctx.lineTo(damWallX, intakeGateY - 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(damWallX, intakeGateY + 22);
      ctx.lineTo(damWallX + 15, intakeGateY + 22);
      ctx.lineTo(damWallX + 85, ch * 0.82); // diagonal concrete draft slopes
      ctx.lineTo(damWallX - 5, ch * 0.82);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Slide Gate Framework (Stage 2 control mechanism)
      ctx.fillStyle = "rgba(24, 24, 27, 0.95)";
      ctx.fillRect(damWallX - 12, intakeGateY - 12, 12, 36);
      ctx.strokeStyle = activeStageId === 2 ? "rgba(34, 211, 238, 0.95)" : "rgba(82, 82, 91, 0.5)";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(damWallX - 12, intakeGateY - 12, 12, 36);

      // Heavy metal slide gate plate drawn sliding upwards
      ctx.fillStyle = "rgba(100, 116, 139, 1)";
      const gateOffset = gateLiftingProgress.current;
      ctx.fillRect(damWallX - 10, intakeGateY - 8, 8, 28 - gateOffset);

      // --- GRAPHICS LAYER 3: CONDUITS, PIPES, MACHINERY, ELECTRICALS ---
      // Transparent Penstock outer pipe boundaries
      ctx.strokeStyle = activeStageId >= 3 ? "rgba(100, 116, 139, 0.8)" : "rgba(82, 82, 91, 0.45)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(damWallX + 14, intakeGateY + 1);
      ctx.lineTo(penstockEndX, penstockEndY - 13);
      ctx.moveTo(damWallX + 14, intakeGateY + 27);
      ctx.lineTo(penstockEndX, penstockEndY + 13);
      ctx.stroke();

      // Turbine Enclosure and Kaplan Rotor blade assembly (Stage 4)
      ctx.save();
      ctx.translate(turbineCenter.x, turbineCenter.y);
      ctx.rotate(turbineRotationAngle.current);
      // Turbine mechanical rim outline ring
      ctx.strokeStyle = activeStageId >= 4 ? "rgba(168, 85, 247, 0.85)" : "rgba(82, 82, 91, 0.45)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.stroke();

      // Draw Francis / Kaplan curved blades
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        ctx.rotate(angle);
        ctx.fillStyle = activeStageId >= 4 ? "rgba(168, 85, 247, 0.9)" : "rgba(113, 113, 122, 0.65)";
        ctx.beginPath();
        ctx.moveTo(4, 0);
        ctx.bezierCurveTo(12, -6, 16, -2, 15, 6);
        ctx.bezierCurveTo(10, 8, 6, 2, 4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
        ctx.stroke();
        ctx.rotate(-angle);
      }
      ctx.restore();

      // Solid stator casing ring over turbine house
      ctx.strokeStyle = activeStageId >= 4 ? "rgba(168, 85, 247, 0.65)" : "rgba(82, 82, 91, 0.35)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(turbineCenter.x, turbineCenter.y, 22, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating shaft mechanical linkages (Stage 5)
      const isRoomLit = activeStageId === 8;
      // Vertical main drive axle
      ctx.lineWidth = isRoomLit ? 7.5 : 5.0;
      ctx.strokeStyle = isRoomLit
        ? "rgba(236, 72, 153, 0.45)"
        : activeStageId >= 5
          ? "rgba(236, 72, 153, 0.22)"
          : "rgba(39, 39, 44, 0.45)";
      ctx.beginPath();
      ctx.moveTo(turbineCenter.x, turbineCenter.y - 18);
      ctx.lineTo(turbineCenter.x, generatorCenter.y + 14);
      ctx.stroke();

      if (activeStageId >= 5) {
        ctx.lineWidth = activeStageId === 5 ? 3.5 : 2.0;
        ctx.strokeStyle = activeStageId === 5 ? "rgba(236, 72, 153, 0.95)" : "rgba(236, 72, 153, 0.5)";
        ctx.shadowBlur = activeStageId === 5 ? 10 : 0;
        ctx.shadowColor = "rgba(236, 72, 153, 0.9)";
        ctx.beginPath();
        ctx.moveTo(turbineCenter.x, turbineCenter.y - 18);
        ctx.lineTo(turbineCenter.x, generatorCenter.y + 14);
        ctx.stroke();
        ctx.shadowBlur = 0; // reset
      }

      // Draw high-speed rotation spiral wrapping on the vertical shaft
      ctx.save();
      ctx.strokeStyle = activeStageId >= 5 ? "rgba(255, 255, 255, 0.85)" : "rgba(255, 255, 255, 0.2)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      const vStartY = turbineCenter.y - 18;
      const vEndY = generatorCenter.y + 14;
      for (let y = vStartY; y >= vEndY; y -= 4) {
        // High-speed vertical spiral wrap animation driven by turbineRotationAngle
        const spiralX = turbineCenter.x + Math.sin(y * 0.15 - turbineRotationAngle.current * 4.2) * 2.2;
        if (y === vStartY) {
          ctx.moveTo(spiralX, y);
        } else {
          ctx.lineTo(spiralX, y);
        }
      }
      ctx.stroke();
      ctx.restore();

      // Horizontal shaft link joiningVertical axle to generator center
      ctx.lineWidth = isRoomLit ? 7.5 : 5.0;
      ctx.strokeStyle = isRoomLit
        ? "rgba(236, 72, 153, 0.45)"
        : activeStageId >= 5
          ? "rgba(236, 72, 153, 0.22)"
          : "rgba(39, 39, 44, 0.45)";
      ctx.beginPath();
      ctx.moveTo(turbineCenter.x, generatorCenter.y);
      ctx.lineTo(generatorCenter.x, generatorCenter.y);
      ctx.stroke();

      if (activeStageId >= 5) {
        ctx.lineWidth = activeStageId === 5 ? 3.5 : 2.0;
        ctx.strokeStyle = activeStageId === 5 ? "rgba(236, 72, 153, 0.95)" : "rgba(236, 72, 153, 0.5)";
        ctx.beginPath();
        ctx.moveTo(turbineCenter.x, generatorCenter.y);
        ctx.lineTo(generatorCenter.x, generatorCenter.y);
        ctx.stroke();
      }

      // Draw high-speed rotation spiral wrapping on the horizontal shaft
      ctx.save();
      ctx.strokeStyle = activeStageId >= 5 ? "rgba(255, 255, 255, 0.85)" : "rgba(255, 255, 255, 0.2)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      const hStartX = turbineCenter.x;
      const hEndX = generatorCenter.x;
      for (let x = hStartX; x <= hEndX; x += 4) {
        // High-speed horizontal spiral wrap animation driven by turbineRotationAngle
        const spiralY = generatorCenter.y + Math.cos(x * 0.15 + turbineRotationAngle.current * 4.2) * 2.2;
        if (x === hStartX) {
          ctx.moveTo(x, spiralY);
        } else {
          ctx.lineTo(x, spiralY);
        }
      }
      ctx.stroke();
      ctx.restore();

      // Electromagnetic Induction Generator (Stage 6)
      ctx.strokeStyle = activeStageId >= 6 ? "rgba(234, 179, 8, 0.65)" : "rgba(82, 82, 91, 0.35)";
      ctx.lineWidth = 2.4;
      ctx.fillStyle = "rgba(39, 39, 42, 0.35)";
      ctx.beginPath();
      ctx.arc(generatorCenter.x, generatorCenter.y, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Golden flux ring pulses radiating under magnetic rotation
      if (activeStageId === 6) {
        const pulseSize = 25 + (stageProgress % 25);
        ctx.strokeStyle = `rgba(234, 179, 8, ${1.0 - (stageProgress % 25) / 25})`;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.arc(generatorCenter.x, generatorCenter.y, pulseSize, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Inside copper wire spirals stators
      ctx.fillStyle = activeStageId >= 6 ? "rgba(251, 146, 60, 0.95)" : "rgba(161, 98, 7, 0.65)";
      ctx.fillRect(generatorCenter.x - 14, generatorCenter.y - 4, 28, 8);
      ctx.fillRect(generatorCenter.x - 4, generatorCenter.y - 14, 8, 28);

      // Central magnetic spinning rotor poles
      ctx.save();
      ctx.translate(generatorCenter.x, generatorCenter.y);
      ctx.rotate(turbineRotationAngle.current * 1.5); // rotates faster
      ctx.fillStyle = activeStageId >= 6 ? "rgb(253, 224, 71)" : "rgb(113, 113, 122)";
      ctx.fillRect(-8, -8, 16, 16);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 8px monospace";
      ctx.fillText("N", -4, -10);
      ctx.fillText("S", -4, 16);
      ctx.restore();

      // Transmission wires to Transformer Box (Stage 7)
      ctx.lineWidth = isRoomLit ? 7.5 : 5.0;
      ctx.strokeStyle = isRoomLit
        ? "rgba(249, 115, 22, 0.45)"
        : activeStageId >= 7
          ? "rgba(249, 115, 22, 0.22)"
          : "rgba(39, 39, 44, 0.45)";
      ctx.beginPath();
      ctx.moveTo(generatorCenter.x + 24, generatorCenter.y);
      ctx.lineTo(transformerCenter.x, generatorCenter.y);
      ctx.stroke();

      if (activeStageId >= 7) {
        ctx.lineWidth = activeStageId === 7 ? 3.5 : 2.0;
        ctx.strokeStyle = activeStageId === 7 ? "rgba(249, 115, 22, 0.95)" : "rgba(249, 115, 22, 0.5)";
        ctx.shadowBlur = activeStageId === 7 ? 10 : 0;
        ctx.shadowColor = "rgba(249, 115, 22, 0.9)";
        ctx.beginPath();
        ctx.moveTo(generatorCenter.x + 24, generatorCenter.y);
        ctx.lineTo(transformerCenter.x, generatorCenter.y);
        ctx.stroke();
        ctx.shadowBlur = 0; // reset
      }

      // Step-up Transformer Box structure
      ctx.fillStyle = "rgba(24, 24, 27, 0.95)";
      ctx.fillRect(transformerCenter.x - 14, transformerCenter.y - 15, 28, 30);
      ctx.strokeStyle = activeStageId >= 7 ? "rgba(249, 115, 22, 0.85)" : "rgba(82, 82, 91, 0.45)";
      ctx.lineWidth = 2.0;
      ctx.strokeRect(transformerCenter.x - 14, transformerCenter.y - 15, 28, 30);

      // Induction spiral coils
      ctx.strokeStyle = activeStageId >= 7 ? "rgba(249, 115, 22, 0.95)" : "rgba(113, 113, 122, 0.65)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let sIdx = -10; sIdx <= 10; sIdx += 4) {
        ctx.arc(transformerCenter.x + sIdx, transformerCenter.y, 4, 0, Math.PI, true);
      }
      ctx.stroke();

      // Multi-cable grid wiring over towers extending to light bulb node
      ctx.lineWidth = isRoomLit ? 7.0 : 4.5;
      ctx.strokeStyle = isRoomLit
        ? "rgba(249, 115, 22, 0.45)"
        : activeStageId >= 7
          ? "rgba(249, 115, 22, 0.22)"
          : "rgba(39, 39, 44, 0.45)";
      ctx.beginPath();
      ctx.moveTo(transformerCenter.x + 14, transformerCenter.y);
      ctx.lineTo(bulbCenter.x - 24, bulbCenter.y + 12);
      ctx.stroke();

      if (activeStageId >= 7) {
        ctx.lineWidth = activeStageId === 7 ? 3.0 : 1.8;
        ctx.strokeStyle = activeStageId === 7 ? "rgba(249, 115, 22, 0.95)" : "rgba(249, 115, 22, 0.5)";
        ctx.shadowBlur = activeStageId === 7 ? 10 : 0;
        ctx.shadowColor = "rgba(249, 115, 22, 0.9)";
        ctx.beginPath();
        ctx.moveTo(transformerCenter.x + 14, transformerCenter.y);
        ctx.lineTo(bulbCenter.x - 24, bulbCenter.y + 12);
        ctx.stroke();
        ctx.shadowBlur = 0; // reset
      }

      // --- GRAPHICS LAYER 4: HOUSEHOLD LED BULB CORE (Stage 8) ---
      ctx.save();
      ctx.translate(bulbCenter.x, bulbCenter.y);

      // Warm background corona dome glow
      if (activeStageId === 8) {
        const backgroundCoronaGlow = ctx.createRadialGradient(0, -10, 2, 0, -10, 85);
        backgroundCoronaGlow.addColorStop(0, "rgba(253, 224, 71, 0.45)");
        backgroundCoronaGlow.addColorStop(0.4, "rgba(234, 179, 8, 0.18)");
        backgroundCoronaGlow.addColorStop(1, "rgba(9, 9, 11, 0)");

        ctx.fillStyle = backgroundCoronaGlow;
        ctx.beginPath();
        ctx.arc(0, -10, 85, 0, Math.PI * 2);
        ctx.fill();
      }

      // Threaded heavy screw bracket base
      ctx.fillStyle = activeStageId === 8 ? "rgba(212, 163, 115, 0.85)" : "rgba(100, 116, 139, 0.8)";
      ctx.fillRect(-12, 12, 24, 10);
      ctx.fillStyle = "rgba(71, 85, 105, 1)";
      ctx.fillRect(-10, 22, 20, 4);

      // Base details
      ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12, 15); ctx.lineTo(12, 15);
      ctx.moveTo(-12, 18); ctx.lineTo(12, 18);
      ctx.moveTo(-12, 21); ctx.lineTo(12, 21);
      ctx.stroke();

      // White ceramic base collar neck
      ctx.fillStyle = "rgba(241, 245, 249, 0.98)";
      ctx.beginPath();
      ctx.moveTo(-14, 12);
      ctx.lineTo(14, 12);
      ctx.lineTo(10, 2);
      ctx.lineTo(-10, 2);
      ctx.closePath();
      ctx.fill();

      // Outer glass dome envelope contour
      ctx.strokeStyle = activeStageId === 8 ? "rgba(253, 224, 71, 0.95)" : "rgba(82, 82, 91, 0.5)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-10, 2);
      ctx.bezierCurveTo(-26, -10, -26, -28, -14, -38);
      ctx.bezierCurveTo(-8, -43, 8, -43, 14, -38);
      ctx.bezierCurveTo(26, -28, 26, -10, 10, 2);
      ctx.closePath();
      ctx.stroke();

      // Inner LED support brackets
      ctx.strokeStyle = activeStageId === 8 ? "rgba(253, 224, 71, 0.75)" : "rgba(113, 113, 122, 0.6)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4, 2);
      ctx.lineTo(-4, -18);
      ctx.moveTo(4, 2);
      ctx.lineTo(4, -18);
      ctx.stroke();

      // Emitter microchip base block
      ctx.fillStyle = activeStageId === 8 ? "rgba(251, 146, 60, 0.95)" : "rgba(82, 82, 91, 0.95)";
      ctx.fillRect(-7, -20, 14, 4);

      // Core emitting LED bead filament
      if (activeStageId === 8) {
        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, -18, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      }
      ctx.restore();

      // --- GRAPHICS LAYER 5: DYNAMIC SPARKS/PARTICLES OVERLAY ---
      for (let index = particlesRef.current.length - 1; index >= 0; index--) {
        const p = particlesRef.current[index];
        p.life += 1 * updateStepMultiplier;
        let shouldKeep = p.life < p.maxLife;

        if (p.type === "mag_wave") {
          p.x += p.vx * updateStepMultiplier;
          p.y += p.vy * updateStepMultiplier;
          p.vx *= 0.97;
          p.vy *= 0.97;
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        } else if (p.type === "electricity") {
          p.x += p.vx * updateStepMultiplier;
          p.y += p.vy * updateStepMultiplier;
          if (p.x >= bulbCenter.x - 12) {
            shouldKeep = false; // hit bulb base wire
          }
        }

        if (shouldKeep) {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.shadowBlur = 6;
          ctx.shadowColor = p.color;
          ctx.fillStyle = p.color;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          particlesRef.current.splice(index, 1);
        }
      }

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying, activeStageId, stageProgress, playbackSpeed, isLooping]);

  return (
    <div className="flex flex-col space-y-6">
      
      {/* Title & Cockpit Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-100 flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <Droplet className="w-5 h-5 animate-pulse" />
            </span>
            Hydroelectric Energy → Light Energy Complete Workflow Simulator
          </h1>
          <p className="text-xs text-zinc-400 mt-1 font-medium leading-relaxed max-w-2xl">
            A physical simulation mapping metric reservoir ton gravity drops, penstock mechanical speeds, hydro Kaplans rotation, stator fields, and modern household LED lumen emission.
          </p>
        </div>
      </div>

      {/* Simulator Master Stage canvas framing wrapper */}
      <div className="relative w-full h-[280px] sm:h-[340px] bg-zinc-950/85 rounded-3xl border border-zinc-200/10 dark:border-zinc-800/80 overflow-hidden shadow-2xl backdrop-blur-md">
        
        {/* Real-time Dynamic Analytics HUD Gauge (Lower HUD Left) */}
        <div className="absolute bottom-4 left-4 z-20 pointer-events-none p-3.5 rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-md min-w-[210px]">
          <div className="flex items-center justify-between text-[10px] font-mono font-bold tracking-wider text-zinc-400 uppercase">
            <span>{activeStageDetails.statName}</span>
            <span className="text-blue-400 bg-blue-900/20 px-1.5 py-0.5 rounded text-[8px] animate-pulse">
              {activeStageDetails.statUnit}
            </span>
          </div>
          <p className="text-xl font-bold font-mono tracking-tight text-white mt-1">
            {activeStageDetails.getTargetStatVal(stageProgress)}
          </p>
          <div className="w-full bg-zinc-805 bg-zinc-800 h-1 rounded-full overflow-hidden mt-2">
            <div 
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${stageProgress}%`,
                backgroundColor: activeStageDetails.glowColor
              }}
            />
          </div>
        </div>

        {/* Floating text descriptors overlay centered above linking markers */}
        <div className="absolute inset-x-0 top-[65px] bottom-16 pointer-events-none z-10 flex justify-between px-6 pointer-events-none select-none">
          {/* Reservoir labeling */}
          <div className="w-24 flex flex-col justify-end items-center mb-1">
            <span className="text-[10px] font-mono font-black text-blue-400 bg-blue-950/35 px-2 py-0.5 rounded-full border border-blue-500/30">
              WATER ACCUM
            </span>
          </div>

          {/* Central stage markers index bullets */}
          <div className="flex-1 flex justify-evenly items-center px-12">
            {HYDRO_STAGES.slice(1, 7).map((st) => {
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
                        ? "bg-zinc-100 text-zinc-950 font-bold shadow-[0_0_15px_rgba(59,130,246,0.4)] border-blue-400 animate-pulse" 
                        : hasPassed 
                          ? "bg-zinc-855 text-blue-300 border-blue-500/20" 
                          : "bg-zinc-950/80 text-zinc-600 border-zinc-900"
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
                ? "text-yellow-200 bg-yellow-400/20 border-yellow-400/40 shadow-[0_0_14px_rgba(251,191,36,0.5)]"
                : "text-zinc-500 bg-zinc-900/30 border-zinc-800/40 opacity-55"
              }
            `}>
              LIGHT BULB
            </span>
          </div>
        </div>

        {/* Canvas stage physics layer */}
        <canvas 
          ref={canvasRef}
          className="absolute inset-0 w-full h-full z-0 block cursor-crosshair font-mono"
        />

        {/* Visual Cue: Stage progress counter tag */}
        <div className="absolute top-4 right-4 z-20 pointer-events-none p-3 bg-zinc-900/80 rounded-xl border border-zinc-800/60 backdrop-blur-sm flex items-center space-x-2">
          <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase tracking-wider">
            HYDRO FLOW ENGINE
          </span>
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
        </div>

      </div>

      {/* Narrative Scientific Breakdown Panels (Stage descriptions text & information cockpit) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="md:col-span-8 bg-zinc-900/50 dark:bg-zinc-950/40 border border-zinc-200/10 dark:border-zinc-800/80 rounded-2xl p-5 relative overflow-hidden backdrop-blur-md flex flex-col justify-center min-h-[140px]">
          
          <div className="absolute top-0 right-0 w-32 h-32 blur-3xl pointer-events-none rounded-full"
            style={{
              background: `radial-gradient(circle, ${activeStageDetails.glowColor.replace("0.95", "0.15")} 0%, transparent 70%)`
            }}
          />

          <span className="text-[9px] font-mono font-bold tracking-widest text-[#a855f7] dark:text-[#c084fc] uppercase mb-1.5 flex items-center gap-1.5 font-mono">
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

          <p className="text-zinc-300 text-xs sm:text-sm mt-3 leading-relaxed font-sans font-medium">
            {activeStageDetails.description}
          </p>
        </div>

        {/* Micro Gauge Cockpit Information panel */}
        <div className="md:col-span-4 bg-zinc-900/50 dark:bg-zinc-950/40 border border-zinc-200/10 dark:border-zinc-800/80 rounded-2xl p-5 backdrop-blur-md flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-[9px] font-mono font-bold tracking-widest text-zinc-500 uppercase block font-mono">
              Transformation State
            </span>

            {/* Static hydroelectric information statistics details */}
            <div className="flex flex-col space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-400">Input Source:</span>
                <span className="text-blue-400 font-semibold font-mono">Reservoir Gravity</span>
              </div>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-400">Mechanical Efficiency:</span>
                <span className="text-emerald-400 font-semibold font-mono">~80% to 90%</span>
              </div>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-400">Current Frequency:</span>
                <span className="text-rose-400 font-semibold font-mono">60Hz Alternating</span>
              </div>
            </div>
          </div>

          <div className="bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-800/50 flex items-center space-x-2 mt-4">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shrink-0" />
            <span className="text-[10px] font-mono font-medium text-zinc-400 leading-tight">
              {activeStageId === 8 && stageProgress >= 85 
                ? "Bulb is fully energized! Gravitational water kinetic force transformed to illuminate the room."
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
              className="p-1.5 rounded hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all cursor-pointer"
              title="Previous Conversion Stage"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`p-2 rounded cursor-pointer transition-all ${
                isPlaying 
                  ? "bg-blue-500/15 text-blue-400 border border-blue-500/25 shadow-sm" 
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
              className="p-1.5 rounded hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all cursor-pointer"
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

          {/* Loop toggle selection */}
          <button
            onClick={() => setIsLooping(!isLooping)}
            className={`px-3 py-1.5 rounded-lg border text-[10px] font-black font-mono transition-all cursor-pointer flex items-center space-x-1.5 ${
              isLooping 
                ? "bg-blue-500/15 border-blue-500/30 text-blue-400 font-extrabold"
                : "bg-zinc-800/60 border-zinc-700/50 text-zinc-500 hover:text-zinc-300"
            }`}
            title={isLooping ? "Auto Loop sequence is active" : "Auto Loop sequence is offline"}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLooping && isPlaying ? "animate-spin" : ""}`} />
            <span>{isLooping ? "AUTO LOOP: ON" : "AUTO LOOP: OFF"}</span>
          </button>

          {/* Status indicators */}
          <div className="font-mono text-[11px] font-bold tracking-tight text-slate-300">
            {activeStageId === 8 && stageProgress >= 85 ? (
              <span className="text-emerald-400 animate-pulse flex items-center gap-1 font-mono">
                <Zap className="w-3.5 h-3.5 fill-emerald-400" />
                CONVERTED: 100% LIGHT EMITTED
              </span>
            ) : (
              <span style={{ color: activeStageDetails.glowColor }} className="font-black font-mono">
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
            <span>Stage 1 (Stored Head)</span>
            <span>Stage 4 (Turbine)</span>
            <span>Stage 8 (Luminous Bulb)</span>
          </div>
        </div>
      </div>

      {/* Manual interactive stage roadmap selector panel */}
      <div className="bg-zinc-900/40 dark:bg-zinc-950/20 border border-zinc-250/20 dark:border-zinc-800/80 p-4 rounded-2xl relative">
        <h4 className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest mb-3 flex items-center space-x-1 font-mono">
          <Gauge className="w-3.5 h-3.5 text-blue-400" />
          <span>Interactive Stage Roadmap (Click any block to seek)</span>
        </h4>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {HYDRO_STAGES.map((st) => {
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
