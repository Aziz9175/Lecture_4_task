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
  Award,
  Sun as SunIcon,
  Cpu,
  Layers,
  Sparkles,
  RefreshCw,
  Gauge,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Web Audio sound synthesizer (zero dependencies, safe, offline-ready)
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
  description: string;
  glowColor: string;
  accentClass: string;
  statName: string;
  statUnit: string;
  getTargetStatVal: (progress: number) => number | string;
}

const STAGES: SimulatorStage[] = [
  {
    id: 1,
    title: "The Celestial Sun",
    sub: "Photonic Fusion",
    icon: "🌞",
    description: "Deep within the Sun's core, nuclear fusion releases immense electromagnetic packets called photons, which travel through space at lightspeed near 300,000 km/s to strike our Earth.",
    glowColor: "rgba(250, 204, 21, 0.95)", // yellow
    accentClass: "border-yellow-500 bg-yellow-500/10 text-yellow-400",
    statName: "Solar Photon Flux",
    statUnit: "q/m²·s",
    getTargetStatVal: (p) => (p > 10 ? (Math.round(1361 + (Math.random() - 0.5) * 12)) : 0)
  },
  {
    id: 2,
    title: "Photovoltaic Panels",
    sub: "Silicon Cell Capture",
    icon: "🔌",
    description: "Incoming photons strike high-purity silicon semiconductor panels. Standard anti-reflective coatings absorb radiant photons, raising the cell surface temperature and energizing the grid.",
    glowColor: "rgba(56, 189, 248, 0.9)", // sky blue
    accentClass: "border-sky-500 bg-sky-500/10 text-sky-400",
    statName: "Cell Quantum Yield",
    statUnit: "W/m²",
    getTargetStatVal: (p) => (p > 5 ? (Math.round(p * 8.2)) : 0)
  },
  {
    id: 3,
    title: "Electron Excitation",
    sub: "Semiconductor Quantum Jump",
    icon: "⚛️",
    description: "Photons transfer localized kinetic energy directly to outer-shell valence electrons. The energized electrons break free from static silicon atomic bounds, escaping into the conduction band.",
    glowColor: "rgba(129, 140, 248, 0.95)", // indigo
    accentClass: "border-indigo-500 bg-indigo-500/10 text-indigo-400",
    statName: "Excited Charge Density",
    statUnit: "e⁻/cm³",
    getTargetStatVal: (p) => (p > 5 ? `${(p * 1.6).toFixed(1)} × 10¹⁶` : "0")
  },
  {
    id: 4,
    title: "DC Flow Pipeline",
    sub: "Copper Grid Transport",
    icon: "〰️",
    description: "Now liberated by photon impacts, loose electrons stream unidirectionally through high-conductivity copper terminal wires, amassing raw Direct Current (DC) electricity.",
    glowColor: "rgba(14, 165, 233, 0.95)", // blue
    accentClass: "border-cyan-500 bg-cyan-500/10 text-cyan-400",
    statName: "Direct Electric Current",
    statUnit: "Volts (DC)",
    getTargetStatVal: (p) => (p > 5 ? (Math.round(p * 3.8)) : 0)
  },
  {
    id: 5,
    title: "Micro-Inverter System",
    sub: "Solid-State DC to AC Conversion",
    icon: "🔄",
    description: "Linear DC current passes through high-frequency transistor H-bridges. Digital control logs rapidly invert polarity, generating alternating current at stable domestic grid voltage.",
    glowColor: "rgba(249, 115, 22, 0.95)", // orange
    accentClass: "border-orange-500 bg-orange-500/10 text-orange-400",
    statName: "Inversion Grid Output",
    statUnit: "Hz / VAC",
    getTargetStatVal: (p) => (p > 10 ? `60Hz / ${(Math.round(110 + p * 1.1))}V` : "0Hz / 0V")
  },
  {
    id: 6,
    title: "AC Wave Transmission",
    sub: "Resonant Sine Wave Tunnel",
    icon: "⚡",
    description: "Vibrant sinusoidal Alternating Current (AC) surges rapidly down insulated home wiring cables, pulsing at sixty cyles per second, driving electric forces directly to current consumers.",
    glowColor: "rgba(244, 63, 94, 0.95)", // rose
    accentClass: "border-rose-500 bg-rose-500/10 text-rose-400",
    statName: "Wave Transmission Rate",
    statUnit: "A (RMS)",
    getTargetStatVal: (p) => (p > 5 ? (p * 0.15 + 1.2).toFixed(2) : "0.00")
  },
  {
    id: 7,
    title: "LED Driver / Circuitry",
    sub: "Solid-State Power Regulation",
    icon: "🏮",
    description: "High-voltage AC enters the bulb base, filtered by internal drivers and capacitor coils to deliver regulated constant currents, powering solid-state LED filaments.",
    glowColor: "rgba(168, 85, 247, 0.95)", // purple
    accentClass: "border-purple-500 bg-purple-500/10 text-purple-400",
    statName: "Luminous Driver Driver Load",
    statUnit: "mA",
    getTargetStatVal: (p) => (p > 5 ? (Math.round(p * 3.5)) : 0)
  },
  {
    id: 8,
    title: "Light Output Emission",
    sub: "Visible Photon Illumination",
    icon: "💡",
    description: "Excited LED micro-chips drop carrier electrons down atomic states, emitting streams of visible photons outward in a broad glowing halo, fully illuminating the room.",
    glowColor: "rgba(234, 179, 8, 0.95)", // gold yellow
    accentClass: "border-amber-500 bg-amber-500/10 text-amber-300",
    statName: "Luminous Visible Flux",
    statUnit: "Lumens (lm)",
    getTargetStatVal: (p) => (p > 10 ? (Math.round(p * 14.5 + 50)) : 0)
  }
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  life: number;
  maxLife: number;
  type: "photon" | "electron" | "dc_elec" | "ac_wave" | "bulb_ray" | "arc";
  angle?: number;
  amplitude?: number;
  frequency?: number;
}

export default function SolarWorkflowSimulator() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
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

  // High performance particle references
  const particlesRef = useRef<Particle[]>([]);
  const lastTimeRef = useRef<number | null>(null);
  const requestRef = useRef<number | null>(null);

  // Custom simulation variables
  const solarPanelAngleRef = useRef<number>(0);
  const sineWavePhaseRef = useRef<number>(0);
  const stageTransitionTimeRef = useRef<number>(0);

  // Play chimes and beeps when changing active stages
  useEffect(() => {
    if (activeStageId > 0) {
      const baseFreqs = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];
      playBeep(baseFreqs[activeStageId - 1], "sine", 0.35, isMuted);
    }
  }, [activeStageId]);

  // Handle Canvas loops
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeAndPosition = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      canvas.width = rect?.width || 1200;
      canvas.height = rect?.height || 360;
    };
    resizeAndPosition();

    const resizeObserver = new ResizeObserver(resizeAndPosition);
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const renderLoop = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const elapsed = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      // Ensure stable physics updates
      const delta = Math.min(elapsed, 40);

      // Simple physics simulator parameters
      const cw = canvas.width;
      const ch = canvas.height;

      // Coordinate anchors first declarations
      const sunCenter = { x: 70, y: ch / 2 };
      const panelCenter = { x: cw * 0.18, y: ch / 2 - 20 };
      const exitExcitation = { x: cw * 0.32, y: ch / 2 };
      const dcWireStart = { x: cw * 0.34, y: ch / 2 };
      const dcWireEnd = { x: cw * 0.46, y: ch / 2 };
      const inverterCenter = { x: cw * 0.52, y: ch / 2 };
      const acWireStart = { x: cw * 0.58, y: ch / 2 };
      const acWireEnd = { x: cw * 0.72, y: ch / 2 };
      const driverCenter = { x: cw * 0.78, y: ch / 2 };
      const bulbCenter = { x: cw * 0.92, y: ch / 2 };

      // Clear with very slight fade for trailing effects
      ctx.fillStyle = "rgba(9, 9, 11, 0.16)"; // Deep zinc-950 slate trails
      ctx.fillRect(0, 0, cw, ch);

      // GLOBAL AMBIENT ILLUMINATION SPREAD (Simulating a real room turning brighter)
      // Centered at bulbCenter (Stage 8 Bulb)
      if (activeStageId === 8) {
        const illumRatio = 0.35 + 0.65 * (stageProgress / 100);
        const ambientBloom = illumRatio * 0.32; // soft maximum room brightness multiplier
        const maxRadius = 450; // wide circular pattern covering the right half
        const roomGlow = ctx.createRadialGradient(
          bulbCenter.x, bulbCenter.y - 12, 5,
          bulbCenter.x, bulbCenter.y - 12, maxRadius
        );
        // Soft golden domestic indoor home illumination
        roomGlow.addColorStop(0, `rgba(251, 191, 36, ${ambientBloom})`);
        roomGlow.addColorStop(0.25, `rgba(251, 191, 36, ${ambientBloom * 0.65})`);
        roomGlow.addColorStop(0.5, `rgba(244, 63, 94, ${ambientBloom * 0.22})`); // tint of rose/orange falloff
        roomGlow.addColorStop(1, "rgba(9, 9, 11, 0)");

        ctx.fillStyle = roomGlow;
        ctx.fillRect(0, 0, cw, ch); // fill entire canvas with the lighting map (handles falloff via radial gradient!)
      }

      // Update state machine sequentially
      if (isPlaying) {
        // Advanced stage progress using customizable playback speed multiplier (duration roughly 2500ms)
        const duration = 2500 / playbackSpeed;
        setStageProgress((prev) => {
          const nextProgress = prev + (delta / duration) * 100;
          if (nextProgress >= 100) {
            // Trigger transition to next stage
            const currentStage = activeStageIdRef.current;
            if (currentStage < 8) {
              setActiveStageId(currentStage + 1);
              return 0; // Reset progress
            } else {
              if (isLooping) {
                setActiveStageId(1);
                return 0;
              } else {
                setIsPlaying(false);
                return 100;
              }
            }
          }
          return nextProgress;
        });
      }

      // Generate particles based on current active stage
      // 1. Stage 1 - Sun is constantly alive, emitting yellow photons towards the Panel
      if (activeStageId === 1 || Math.random() < 0.6) {
        // Emit photons from Sun radially towards panel
        const spawnCount = Math.floor(Math.random() * 2) + 1;
        for (let i = 0; i < spawnCount; i++) {
          const angle = (Math.random() - 0.5) * 0.5; // narrow cone facing right
          const speed = Math.random() * 2.8 + 2.0;
          particlesRef.current.push({
            x: sunCenter.x + Math.cos(angle) * 35,
            y: sunCenter.y + Math.sin(angle) * 35,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: Math.random() * 2.5 + 1.2,
            alpha: 1,
            color: "rgba(253, 224, 71, 0.9)", // yellow
            life: 0,
            maxLife: 200,
            type: "photon"
          });
        }
      }

      // 2. Stage 2 - Photons hit Photovoltaic cells
      if (activeStageId >= 2) {
        // Let Photons make the Cells glow. On hit, produce minor blue sparks represent absorption
        if (activeStageId === 2 && Math.random() < 0.45) {
          const px = panelCenter.x + (Math.random() - 0.5) * 44;
          const py = panelCenter.y + (Math.random() - 0.5) * 60;
          particlesRef.current.push({
            x: px,
            y: py,
            vx: (Math.random() - 0.5) * 0.8,
            vy: (Math.random() - 0.5) * 0.8,
            size: Math.random() * 2 + 1,
            alpha: 1,
            color: "rgba(14, 165, 233, 0.85)", // blue glow
            life: 0,
            maxLife: 40,
            type: "electron"
          });
        }
      }

      // 3. Stage 3 - Electron Excitation
      if (activeStageId >= 3) {
        // Generate blue excited electrons moving outward from excitation hub
        if (activeStageId === 3 && Math.random() < 0.5) {
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 0.8 + 0.4;
          particlesRef.current.push({
            x: exitExcitation.x - 30 + (Math.random() - 0.5) * 15,
            y: exitExcitation.y + (Math.random() - 0.5) * 40,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: Math.random() * 2 + 1,
            alpha: 1,
            color: "rgba(129, 140, 248, 0.9)", // indie-go
            life: 0,
            maxLife: 60,
            type: "electron"
          });
        }
      }

      // 4. Stage 4 - DC Current
      if (activeStageId >= 4) {
        // Run energetic blue particles through copper wire
        const particlesNeeded = activeStageId === 4 ? 3 : 1;
        for (let i = 0; i < particlesNeeded; i++) {
          if (Math.random() < 0.4) {
            particlesRef.current.push({
              x: dcWireStart.x + Math.random() * 4,
              y: dcWireStart.y + (Math.random() - 0.5) * 8,
              vx: Math.random() * 1.5 + 2.0,
              vy: (Math.random() - 0.5) * 0.1,
              size: Math.random() * 2.2 + 1.2,
              alpha: 0.95,
              color: "rgba(14, 165, 233, 0.95)", // DC Blue energy
              life: 0,
              maxLife: 200,
              type: "dc_elec"
            });
          }
        }
      }

      // 5. Stage 5 - Inverter
      if (activeStageId >= 5) {
        // Inside the inverter, emit transforming particles. Blue changes to Orange
        if (activeStageId === 5 && Math.random() < 0.6) {
          const progressScalar = stageProgress / 100;
          particlesRef.current.push({
            x: inverterCenter.x,
            y: inverterCenter.y + (Math.random() - 0.5) * 45,
            vx: Math.random() * 0.8 + 1.2,
            vy: (Math.random() - 0.5) * 0.8,
            size: Math.random() * 3 + 1,
            alpha: 1,
            color: Math.random() > progressScalar ? "rgba(14, 165, 233, 0.9)" : "rgba(249, 115, 22, 0.9)", // morph color
            life: 0,
            maxLife: 50,
            type: "dc_elec"
          });
        }
      }

      // 6. Stage 6 - AC Wave Tunnel
      if (activeStageId >= 6) {
        // Run orange particles down a beautiful sine wave path (sine wave tunnel)
        if (Math.random() < 0.5) {
          particlesRef.current.push({
            x: acWireStart.x,
            y: acWireStart.y,
            vx: Math.random() * 2.5 + 3.0, // faster velocity
            vy: 0, 
            size: Math.random() * 2.5 + 1.5,
            alpha: 1,
            color: "rgba(244, 63, 94, 0.95)", // AC vibrant pink/rose
            life: 0,
            maxLife: 150,
            type: "ac_wave",
            amplitude: Math.random() * 20 + 10,
            frequency: Math.random() * 0.05 + 0.03,
            angle: Math.random() * Math.PI
          });
        }

        // Random electric arcs on active AC wire
        if (activeStageId === 6 && Math.random() < 0.12) {
          const arcPointX = acWireStart.x + Math.random() * (acWireEnd.x - acWireStart.x);
          const arcPhase = (arcPointX - acWireStart.x) * 0.04 - sineWavePhaseRef.current;
          const arcPointY = acWireStart.y + Math.sin(arcPhase) * 22;
          
          particlesRef.current.push({
            x: arcPointX,
            y: arcPointY,
            vx: (Math.random() - 0.5) * 1.5,
            vy: (Math.random() - 0.5) * 1.5,
            size: Math.random() * 1.8 + 0.8,
            alpha: 1,
            color: "rgba(253, 244, 180, 0.95)", // white arc
            life: 0,
            maxLife: 15,
            type: "arc"
          });
        }
      }

      // 7. Stage 7 - LED Driver / Bulb Circuit
      if (activeStageId >= 7) {
        if (activeStageId === 7 && Math.random() < 0.4) {
          particlesRef.current.push({
            x: driverCenter.x,
            y: driverCenter.y + (Math.random() - 0.5) * 12,
            vx: Math.random() * 0.8 + 1.2,
            vy: (Math.random() - 0.5) * 0.5,
            size: Math.random() * 2.2 + 1,
            alpha: 1,
            color: "rgba(168, 85, 247, 0.95)", // purple
            life: 0,
            maxLife: 80,
            type: "electron"
          });
        }
      }

      // 8. Stage 8 - Light Energy Output
      // Outward particle photons/rays have been removed to prioritize soft ambient environmental illumination.

      // ---- CONNECTING STRAND GRAPHICS ----
      // Draw standard connection background pipelines
      ctx.strokeStyle = "rgba(63, 63, 70, 0.4)"; // dark grey copper
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Sun To Panel conduit
      ctx.beginPath();
      ctx.moveTo(sunCenter.x + 35, sunCenter.y);
      ctx.lineTo(panelCenter.x - 45, panelCenter.y);
      ctx.stroke();

      // Panel to Excitation
      ctx.beginPath();
      ctx.moveTo(panelCenter.x + 45, panelCenter.y);
      ctx.lineTo(exitExcitation.x - 30, exitExcitation.y);
      ctx.stroke();

      // DC Cable (Microscopic Excite to Inverter Input)
      ctx.beginPath();
      ctx.moveTo(dcWireStart.x, dcWireStart.y);
      ctx.lineTo(dcWireEnd.x, dcWireEnd.y);
      ctx.stroke();

      // Inverter to Transmission Cable (AC)
      ctx.beginPath();
      ctx.moveTo(inverterCenter.x + 22, inverterCenter.y);
      ctx.lineTo(acWireStart.x, acWireStart.y);
      ctx.stroke();

      // AC Cable (Tunnel representation)
      ctx.beginPath();
      ctx.moveTo(acWireStart.x, acWireStart.y);
      ctx.lineTo(acWireEnd.x, acWireEnd.y);
      ctx.stroke();

      // AC to Bulb driver
      ctx.beginPath();
      ctx.moveTo(acWireEnd.x, acWireEnd.y);
      ctx.lineTo(driverCenter.x - 22, driverCenter.y);
      ctx.stroke();

      // Driver to Bulb base
      ctx.beginPath();
      ctx.moveTo(driverCenter.x + 22, driverCenter.y);
      ctx.lineTo(bulbCenter.x - 28, bulbCenter.y - 12);
      ctx.strokeStyle = activeStageId === 8 ? "rgba(251, 191, 36, 0.5)" : "rgba(63, 63, 70, 0.4)";
      ctx.lineWidth = activeStageId === 8 ? 6 : 4;
      ctx.stroke();

      // --- DYNAMIC PATH FLOW GLOWS ---
      // We overlay colorful glowing lines on top of conduits depending on stage activation state
      ctx.shadowBlur = 10;
      
      if (activeStageId >= 1) {
        ctx.strokeStyle = "rgba(250, 204, 21, 0.4)";
        ctx.shadowColor = "rgba(250, 204, 21, 0.7)";
        ctx.beginPath();
        ctx.moveTo(sunCenter.x + 35, sunCenter.y);
        ctx.lineTo(panelCenter.x - 45, panelCenter.y);
        ctx.stroke();
      }

      if (activeStageId >= 2) {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
        ctx.shadowColor = "rgba(56, 189, 248, 0.7)";
        ctx.beginPath();
        ctx.moveTo(panelCenter.x + 45, panelCenter.y);
        ctx.lineTo(exitExcitation.x - 30, exitExcitation.y);
        ctx.stroke();
      }

      if (activeStageId >= 4) {
        ctx.strokeStyle = "rgba(14, 165, 233, 0.65)";
        ctx.shadowColor = "rgba(14, 165, 233, 0.85)";
        ctx.beginPath();
        ctx.moveTo(dcWireStart.x, dcWireStart.y);
        ctx.lineTo(dcWireEnd.x, dcWireEnd.y);
        ctx.stroke();
      }

      if (activeStageId >= 6) {
        // Orange neon glowing sine AC cable line
        ctx.strokeStyle = "rgba(244, 63, 94, 0.75)";
        ctx.shadowColor = "rgba(244, 63, 94, 0.85)";
        ctx.beginPath();
        sineWavePhaseRef.current += 0.08 * playbackSpeed;
        ctx.moveTo(acWireStart.x, acWireStart.y);
        for (let x = acWireStart.x; x <= acWireEnd.x; x += 4) {
          const phase = (x - acWireStart.x) * 0.04 - sineWavePhaseRef.current;
          const y = acWireStart.y + Math.sin(phase) * 14;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      if (activeStageId >= 7) {
        const isBOn = activeStageId === 8;
        ctx.strokeStyle = isBOn ? "rgba(251, 191, 36, 0.95)" : "rgba(168, 85, 247, 0.7)";
        ctx.shadowColor = isBOn ? "rgba(251, 191, 36, 1.0)" : "rgba(168, 85, 247, 0.8)";
        ctx.lineWidth = isBOn ? 4.5 : 2;
        ctx.beginPath();
        ctx.moveTo(acWireEnd.x, acWireEnd.y);
        ctx.lineTo(driverCenter.x - 22, driverCenter.y);
        ctx.lineTo(driverCenter.x + 22, driverCenter.y);
        ctx.lineTo(bulbCenter.x - 28, bulbCenter.y - 12);
        ctx.stroke();
      }

      ctx.shadowBlur = 0; // reset shadow glow

      // ---- SYSTEM VISUAL ELEMENTS (SUN, PANEL, CELLS, etc.) ----
      // 1. LEFT PIECE: THE THERMONUCLEAR SUN (Stage 1)
      ctx.save();
      const sunRotation = (timestamp * 0.0004) % (Math.PI * 2);
      ctx.translate(sunCenter.x, sunCenter.y);
      ctx.rotate(sunRotation);
      // Outer solar plasma corona swirl
      const coronaRad = 36 + Math.sin(timestamp * 0.005) * 2;
      const sunGlow = ctx.createRadialGradient(0, 0, 5, 0, 0, coronaRad);
      sunGlow.addColorStop(0, "rgba(253, 224, 71, 0.95)");
      sunGlow.addColorStop(0.3, "rgba(234, 179, 8, 0.85)");
      sunGlow.addColorStop(0.7, "rgba(249, 115, 22, 0.45)");
      sunGlow.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(0, 0, coronaRad, 0, Math.PI * 2);
      ctx.fill();

      // Core plasma shape
      ctx.fillStyle = "#ffffff";
      ctx.shadowBlur = 15;
      ctx.shadowColor = "rgba(234, 179, 8, 0.95)";
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      
      // Solar crown rotating plasma flares
      ctx.strokeStyle = "rgba(234, 179, 8, 0.82)";
      ctx.lineWidth = 1.8;
      for (let s = 0; s < 12; s++) {
        const rad = (s * Math.PI) / 6;
        const flareLen = 14 + Math.sin(timestamp * 0.004 + s) * 5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(rad) * 18, Math.sin(rad) * 18);
        ctx.quadraticCurveTo(
          Math.cos(rad + 0.2) * (18 + flareLen / 2),
          Math.sin(rad + 0.2) * (18 + flareLen / 2),
          Math.cos(rad) * (18 + flareLen),
          Math.sin(rad) * (18 + flareLen)
        );
        ctx.stroke();
      }
      ctx.restore();

      // 2. STAGE 2: PHOTOVOLTAIC PANEL GRID
      ctx.save();
      ctx.translate(panelCenter.x, panelCenter.y);
      // Glass body
      ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
      ctx.strokeStyle = activeStageId >= 2 ? "rgba(56, 189, 248, 0.9)" : "rgba(63, 63, 70, 0.6)";
      ctx.shadowBlur = activeStageId === 2 ? 12 : 0;
      ctx.shadowColor = "rgba(56, 189, 248, 0.75)";
      ctx.lineWidth = 2.5;
      // Draw tilted PV isometric frame
      ctx.beginPath();
      ctx.moveTo(-30, -45);
      ctx.lineTo(30, -51);
      ctx.lineTo(24, 49);
      ctx.lineTo(-36, 55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Draw cellular micro silicon grid lines
      ctx.strokeStyle = "rgba(56, 189, 248, 0.18)";
      ctx.lineWidth = 1;
      for (let step = -4; step <= 4; step++) {
        // horizontal lines
        const ratio = (step + 5) / 10;
        ctx.beginPath();
        ctx.moveTo(-30 + ratio * 54, -45 + ratio * 100);
        ctx.lineTo(30 - (1 - ratio) * 6, -51 + ratio * 100);
        ctx.stroke();
      }
      for (let step = -2; step <= 2; step++) {
        // vertical grid meshes
        const ratio = (step + 3) / 6;
        ctx.beginPath();
        ctx.moveTo(-30 + ratio * 60, -45 - ratio * 6);
        ctx.lineTo(-36 + ratio * 60, 55 - ratio * 6);
        ctx.stroke();
      }

      // If panel is absorbing photons, render high contrast flashing core grid
      if (activeStageId >= 2) {
        const waveIntensity = activeStageId === 2 ? (Math.sin(timestamp * 0.008) * 0.45 + 0.55) : 0.4;
        ctx.fillStyle = `rgba(56, 189, 248, ${waveIntensity * 0.35})`;
        ctx.beginPath();
        ctx.moveTo(-30, -45);
        ctx.lineTo(30, -51);
        ctx.lineTo(24, 49);
        ctx.lineTo(-36, 55);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 3. STAGE 3: ELECTRON EXCITATION CHAMBER
      ctx.save();
      ctx.translate(exitExcitation.x - 30, exitExcitation.y);
      // Microscopic viewport circle border
      ctx.fillStyle = "rgba(9, 9, 11, 0.95)";
      ctx.strokeStyle = activeStageId >= 3 ? "rgba(129, 140, 248, 0.95)" : "rgba(63, 63, 70, 0.6)";
      ctx.shadowBlur = activeStageId === 3 ? 12 : 0;
      ctx.shadowColor = "rgba(129, 140, 248, 0.7)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Draw Silicon atomic core in center
      ctx.fillStyle = "#818cf8";
      ctx.beginPath();
      ctx.arc(0, 0, 5.8, 0, Math.PI * 2);
      ctx.fill();
      // Draw Orbit shell wire rings
      ctx.strokeStyle = "rgba(129, 140, 248, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.stroke();

      // Draw active orbiting electron beads
      const orbSpd1 = (timestamp * 0.003) % (Math.PI * 2);
      const orbSpd2 = (timestamp * -0.0018) % (Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      
      // Atoms beads
      ctx.beginPath();
      ctx.arc(Math.cos(orbSpd1) * 15, Math.sin(orbSpd1) * 15, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(Math.cos(orbSpd2) * 26, Math.sin(orbSpd2) * 26, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Particle break-off flashes
      if (activeStageId === 3 && Math.random() < 0.18) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-10, -10);
        ctx.lineTo(10, 10);
        ctx.moveTo(10, -10);
        ctx.lineTo(-10, 10);
        ctx.stroke();
      }
      ctx.restore();

      // 4. STAGE 5: MICRO-INVERTER COMPONENT (H-BRIDGE BLOCK)
      ctx.save();
      ctx.translate(inverterCenter.x, inverterCenter.y);
      // Inverter casing
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.strokeStyle = activeStageId >= 5 ? "rgba(249, 115, 22, 0.95)" : "rgba(63, 63, 70, 0.6)";
      ctx.shadowBlur = activeStageId === 5 ? 12 : 0;
      ctx.shadowColor = "rgba(249, 115, 22, 0.7)";
      ctx.lineWidth = 2.5;
      
      ctx.beginPath();
      ctx.roundRect(-22, -36, 44, 72, 8);
      ctx.fill();
      ctx.stroke();

      // Minor heatsink lines
      ctx.strokeStyle = "rgba(63, 63, 70, 0.8)";
      ctx.lineWidth = 2.5;
      for (let line = -22; line <= 22; line += 8) {
        ctx.beginPath();
        ctx.moveTo(line, -35);
        ctx.lineTo(line, -26);
        ctx.stroke();
      }

      // Draw digital oscillosope LED waveform display inside the glass block
      ctx.fillStyle = "#0c0a09"; // screen body
      ctx.beginPath();
      ctx.roundRect(-15, -15, 30, 30, 3);
      ctx.fill();
      
      // Wave pulse graphics inside small display
      ctx.strokeStyle = activeStageId >= 5 ? "rgba(249, 115, 22, 0.9)" : "rgba(249, 115, 22, 0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let ox = -14; ox <= 14; ox += 2) {
        const phase = ox * 0.4 + (timestamp * 0.008);
        const oy = activeStageId >= 5 ? Math.sin(phase) * 11 : 0;
        if (ox === -14) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
      }
      ctx.stroke();
      ctx.restore();

      // 5. STAGE 7: SOLID-STATE LED DRIVER CIRCUIT
      ctx.save();
      ctx.translate(driverCenter.x, driverCenter.y);
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.strokeStyle = activeStageId >= 7 ? "rgba(168, 85, 247, 0.95)" : "rgba(63, 63, 70, 0.6)";
      ctx.shadowBlur = activeStageId === 7 ? 12 : 0;
      ctx.shadowColor = "rgba(168, 85, 247, 0.7)";
      ctx.lineWidth = 2.5;
      
      // Draw rectangular micro-driver housing
      ctx.beginPath();
      ctx.roundRect(-22, -26, 44, 52, 6);
      ctx.fill();
      ctx.stroke();

      // IC microprocessor chip on driver
      ctx.fillStyle = "#18181b";
      ctx.strokeStyle = "rgba(168, 85, 247, 0.4)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-11, -11, 22, 22, 2);
      ctx.fill();
      ctx.stroke();

      // Side contact leads
      ctx.fillStyle = "rgba(156, 163, 175, 0.75)";
      for (let py = -8; py <= 8; py += 6) {
        ctx.fillRect(-15, py - 1, 4, 2);
        ctx.fillRect(11, py - 1, 4, 2);
      }
      ctx.restore();

      // 6. RIGHT PIECE: SUSPENDED HALO LIGHT BULB (Stage 8)
      ctx.save();
      ctx.translate(bulbCenter.x, bulbCenter.y);
      
      // Calculate dynamic bulb brightness output
      let bulbBrightness = 0;
      if (activeStageId === 8) {
        bulbBrightness = stageProgress / 100; // 0 to 1
      } else if (activeStageId > 8) {
        bulbBrightness = 1;
      }
      
      // Ambient radial bloom behind the glass envelope (representing static instant ON state)
      if (activeStageId === 8) {
        const glowRad = 80; // steady, non-animated
        const radialBackGlow = ctx.createRadialGradient(0, -10, 2, 0, -10, glowRad);
        radialBackGlow.addColorStop(0, "rgba(253, 224, 71, 0.45)");
        radialBackGlow.addColorStop(0.4, "rgba(234, 179, 8, 0.18)");
        radialBackGlow.addColorStop(1, "rgba(9, 9, 11, 0)");
        
        ctx.fillStyle = radialBackGlow;
        ctx.beginPath();
        ctx.arc(0, -10, glowRad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Glass Envelope contours
      ctx.strokeStyle = activeStageId >= 8 ? "rgba(253, 224, 71, 0.95)" : "rgba(82, 82, 91, 0.5)";
      ctx.lineWidth = 2.5;
      
      ctx.beginPath();
      // Smooth classic key bulb silhouette path
      ctx.moveTo(-18, 14);
      ctx.bezierCurveTo(-34, -2, -34, -28, -18, -44);
      ctx.bezierCurveTo(-5, -57, 18, -57, 31, -44);
      ctx.bezierCurveTo(47, -28, 47, -2, 31, 14);
      ctx.lineTo(21, 26);
      ctx.lineTo(-8, 26);
      ctx.lineTo(-18, 14);
      ctx.stroke();

      // Internal support wires & emitting filament circuit
      ctx.strokeStyle = "rgba(156, 163, 175, 0.6)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-8, 26);
      ctx.lineTo(-6, -8);
      ctx.moveTo(11, 26);
      ctx.lineTo(9, -8);
      ctx.stroke();

      // Emitting Filament core
      const filGlowColor = activeStageId >= 7 ? `rgb(254, 240, 138)` : "rgba(113, 113, 122, 0.8)";
      ctx.strokeStyle = filGlowColor;
      ctx.lineWidth = activeStageId >= 8 ? 2.5 : 1.5;
      if (activeStageId >= 8) {
        ctx.shadowBlur = 8;
        ctx.shadowColor = "rgba(253, 224, 71, 0.95)";
      }
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.quadraticCurveTo(1.5, -16, 9, -8);
      ctx.stroke();
      ctx.shadowBlur = 0; // reset

      // Filament core glow bead representing high density photons
      if (activeStageId >= 8) {
        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#ffffff";
        ctx.beginPath();
        ctx.arc(1.5, -11, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Metal socket base
      ctx.fillStyle = "rgba(113, 113, 122, 0.85)";
      ctx.strokeStyle = "rgba(63, 63, 70, 0.9)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-10, 26, 23, 14, 2);
      ctx.fill();
      ctx.stroke();
      
      ctx.restore();

      // ---- PHYSICS ENGINE: UPDATE, RENDER AND FILTER PARTICLES ----
      particlesRef.current = particlesRef.current.filter((p) => {
        // Advance frame life
        p.life += 1 * playbackSpeed;
        
        let shouldKeep = p.life < p.maxLife;

        // Apply physics motion based on category
        if (p.type === "photon") {
          // Yellow photons gravity/convection-free flight towards panel
          p.x += p.vx * playbackSpeed;
          p.y += p.vy * playbackSpeed;
          
          // Check collision with the solar panel boundary
          const distToPanelX = p.x - panelCenter.x;
          const distToPanelY = p.y - panelCenter.y;
          if (Math.abs(distToPanelX) < 30 && Math.abs(distToPanelY) < 50) {
            shouldKeep = false; // photon absorbed!
            // Launch excited absorption blue dots on collision
            if (activeStageId === 2) {
              for (let d = 0; d < 2; d++) {
                particlesRef.current.push({
                  x: p.x,
                  y: p.y,
                  vx: (Math.random() - 0.5) * 1.5,
                  vy: (Math.random() - 0.5) * 1.5,
                  size: Math.random() * 2 + 1,
                  alpha: 1,
                  color: "rgba(56, 189, 248, 0.9)", // Sky blue absorption flash
                  life: 0,
                  maxLife: 35,
                  type: "electron"
                });
              }
            }
          }
        } 
        else if (p.type === "electron") {
          // Micro orbits or kinetic drifting
          p.x += p.vx * playbackSpeed;
          p.y += p.vy * playbackSpeed;
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        } 
        else if (p.type === "dc_elec") {
          // Direct blue pipeline travel along copper wire
          p.x += p.vx * playbackSpeed;
          p.y += p.vy * playbackSpeed;
          
          // Fade when near end of loop base
          if (p.x >= dcWireEnd.x) {
            shouldKeep = false;
          }
        } 
        else if (p.type === "ac_wave") {
          // Sinusoidal movement along wire path
          p.x += p.vx * playbackSpeed;
          // Apply sinusoidal y-ordinate offset
          const dx = p.x - acWireStart.x;
          const phase = dx * (p.frequency || 0.04) - sineWavePhaseRef.current * 0.5;
          p.y = acWireStart.y + Math.sin(phase) * (p.amplitude || 14);
          
          if (p.x >= acWireEnd.x) {
            shouldKeep = false;
          }
        } 
        else if (p.type === "bulb_ray") {
          // Radially expanding photons launched from illuminated bulb
          p.x += p.vx * playbackSpeed;
          p.y += p.vy * playbackSpeed;
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        }
        else if (p.type === "arc") {
          // Static discharges decay rapidly with zero physics speed
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        }

        // Draw individual particle to Canvas screen
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        if (p.type === "photon" || p.type === "bulb_ray") {
          ctx.shadowBlur = 6;
          ctx.shadowColor = p.color;
        }
        ctx.fillStyle = p.color;
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        return shouldKeep;
      });

      requestRef.current = requestAnimationFrame(renderLoop);
    };

    requestRef.current = requestAnimationFrame(renderLoop);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      resizeObserver.disconnect();
    };
  }, [isPlaying, activeStageId, stageProgress, playbackSpeed, isLooping]);

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleStepPrev = () => {
    setIsPlaying(false);
    if (activeStageId > 1) {
      setActiveStageId((prev) => prev - 1);
      setStageProgress(0);
    } else {
      setStageProgress(0);
    }
  };

  const handleStepNext = () => {
    setIsPlaying(false);
    if (activeStageId < 8) {
      setActiveStageId((prev) => prev + 1);
      setStageProgress(0);
    } else {
      setStageProgress(100);
    }
  };

  const handleReset = () => {
    setActiveStageId(1);
    setStageProgress(0);
    setIsPlaying(true);
    particlesRef.current = [];
  };

  const activeStageDetails = STAGES.find((s) => s.id === activeStageId) || STAGES[0];

  return (
    <div className="w-full flex flex-col space-y-6" id="solar-light-workflow-dashboard-wrapper">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-900/60 dark:bg-black/40 border border-zinc-800/80 p-5 rounded-2xl backdrop-blur-md">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
            <span className="bg-yellow-400 text-slate-950 p-1 rounded-lg">
              <SunIcon className="w-5 h-5 animate-spin-slow" />
            </span>
            Solar Energy → Light Energy Complete Workflow Simulator
          </h1>
          <p className="text-xs text-zinc-400 mt-1.5 font-medium leading-relaxed max-w-3xl">
            A real-time physical simulation charting cellular electron excitation, dual solid-state polarization inversions, and high velocity photon dispersion inside resistance bulbs.
          </p>
        </div>
        
        {/* Sound & looping sliders */}
        <div className="flex items-center space-x-3 self-start md:self-center">
          <button
            onClick={() => setIsLooping(!isLooping)}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border flex items-center space-x-1.5 cursor-pointer ${
              isLooping 
                ? "bg-yellow-500/15 border-yellow-500/35 text-yellow-400" 
                : "bg-zinc-800/40 border-zinc-700/50 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLooping && isPlaying ? "animate-spin" : ""}`} />
            <span>{isLooping ? "Auto Loop: ON" : "Auto Loop: OFF"}</span>
          </button>

          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 rounded-xl bg-zinc-800/60 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-all border border-zinc-700/50 cursor-pointer"
            title={isMuted ? "Unmute Audio Synthesis" : "Mute Audio Synthesis"}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>
      </div>

      {/* Main interactive Simulation Canvas with physical models */}
      <div 
        ref={containerRef}
        className="w-full h-[360px] bg-zinc-950 border border-zinc-800/90 rounded-2xl overflow-hidden relative shadow-[0_12px_40px_rgba(0,0,0,0.5)] select-none group"
        id="physics-fluid-canvas-container"
      >
        {/* Digital overlay text boxes and HUD elements */}
        <div className="absolute top-4 left-4 z-20 pointer-events-none flex flex-col space-y-1 bg-zinc-950/70 p-3 rounded-xl border border-zinc-900/80 backdrop-blur-sm">
          <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-yellow-400 animate-ping" />
            Active Micro-physics Grid
          </span>
          <span className="text-sm font-black text-yellow-400 font-display">
            {activeStageDetails.id}. {activeStageDetails.title}
          </span>
        </div>

        {/* Real-time Dynamic Gauge Box */}
        <div className="absolute bottom-4 left-4 z-20 pointer-events-none p-3.5 rounded-xl border border-zinc-800/80 bg-zinc-900/60 backdrop-blur-sm min-w-[200px]">
          <div className="flex items-center justify-between text-[10px] font-mono font-bold tracking-wider text-zinc-500 uppercase">
            <span>{activeStageDetails.statName}</span>
            <span className="text-yellow-400 animate-pulse">{activeStageDetails.statUnit}</span>
          </div>
          <p className="text-lg font-black text-slate-100 font-mono mt-1">
            {activeStageDetails.getTargetStatVal(stageProgress)}
          </p>
          <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden mt-2">
            <div 
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${stageProgress}%`,
                backgroundColor: activeStageDetails.glowColor
              }}
            />
          </div>
        </div>

        {/* Main interactive flow layout overlay - Left: Sun, Center: connected stages labels, Right: Bulb */}
        <div className="absolute inset-x-0 top-18 bottom-16 pointer-events-none z-10 flex justify-between px-6">
          {/* Sun visual boundary */}
          <div className="w-24 flex flex-col justify-end items-center mb-2">
            <span className="text-[9px] font-mono font-bold tracking-widest text-zinc-500 bg-zinc-900 px-2 py-0.5 rounded-full border border-zinc-800/80">
              SOLAR FUSION
            </span>
          </div>

          {/* Connected central workflow stages text overlay */}
          <div className="flex-1 flex justify-evenly items-center px-12">
            {STAGES.slice(1, 7).map((st) => {
              const active = activeStageId === st.id;
              const hasPassed = activeStageId > st.id;
              
              return (
                <div 
                  key={st.id}
                  className={`flex flex-col items-center transition-all duration-300 ${
                    active ? "scale-105" : "opacity-40"
                  }`}
                  style={{ width: "12%" }}
                >
                  <div 
                    className={`w-9 h-9 rounded-full flex items-center justify-center border font-mono text-xs font-black transition-all ${
                      active 
                        ? "bg-zinc-100 text-slate-950 font-bold shadow-[0_0_15px_rgba(255,255,255,0.3)] animate-pulse" 
                        : hasPassed 
                          ? "bg-zinc-800/40 text-yellow-400 border-yellow-500/30" 
                          : "bg-zinc-950 text-zinc-600 border-zinc-800"
                    }`}
                  >
                    0{st.id}
                  </div>
                  <span className="text-[8px] font-mono tracking-tighter mt-1 hover:text-white truncate text-center text-zinc-400 max-w-full">
                    {st.title.split(" ")[0]}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Light bulb boundary */}
          <div className="w-24 flex flex-col justify-end items-center mb-2">
            <span className={`text-[9px] font-mono font-bold tracking-widest px-2 py-0.5 rounded-full border transition-all duration-300
              ${activeStageId === 8
                ? "text-yellow-200 bg-yellow-400/20 border-yellow-400/40 shadow-[0_0_12px_rgba(251,191,36,0.5)]"
                : "text-zinc-500 bg-zinc-900 border-zinc-800/80 opacity-55"
              }
            `}>
              BULB STABILIZED
            </span>
          </div>
        </div>

        {/* Master HTML Canvas layer for particles physics simulation */}
        <canvas 
          ref={canvasRef}
          className="absolute inset-0 w-full h-full z-0 block cursor-crosshair"
          title="Dynamic physics canvas - Drag or interact to stimulate photons"
        />

        {/* Visual Cue: "Glow when active" stage indicator panel */}
        <div className="absolute top-4 right-4 z-20 pointer-events-none p-3.5 bg-zinc-950/70 rounded-xl border border-zinc-900/80 backdrop-blur-sm flex items-center space-x-2.5">
          <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase tracking-wider">
            TRANSFORMATION STABILIZATION:
          </span>
          <span 
            className="text-xs font-black font-mono transition-colors duration-300 border px-2 py-0.5 rounded"
            style={{
              color: activeStageDetails.glowColor,
              borderColor: activeStageDetails.glowColor,
              backgroundColor: activeStageDetails.glowColor.replace("0.95", "0.15").replace("0.9", "0.15")
            }}
          >
            {activeStageId === 8 && stageProgress >= 90 ? "LIGHT EMITTED (100%)" : `${Math.round((activeStageId - 1) * 12.5 + (stageProgress * 0.125))}%`}
          </span>
        </div>

        {/* Prompt condition text when photovoltaic absorption triggers */}
        <AnimatePresence>
          {activeStageId === 2 && (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute top-1/4 left-1/2 -translate-x-1/2 z-20 bg-sky-500/20 border border-sky-400/40 text-sky-200 px-4 py-2.5 rounded-full text-xs font-mono font-bold backdrop-blur-md shadow-xl text-center flex items-center gap-2"
            >
              <Cpu className="w-4 h-4 text-sky-400 animate-spin-slow" />
              <span>Photons absorbed by photovoltaic cells</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Control center panel HUD (Glassmorphism design) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5" id="controls-and-stats-dashboard-grid">
        
        {/* Left Side: Controllers Deck */}
        <div className="col-span-1 md:col-span-5 bg-zinc-900/60 dark:bg-black/30 border border-zinc-800/80 p-5 rounded-2xl flex flex-col justify-between gap-5 backdrop-blur-md">
          
          <div className="space-y-1">
            <h3 className="text-xs font-bold font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-yellow-400" />
              Interactive Control Deck
            </h3>
            <p className="text-[11px] text-zinc-400">
              Initiate automatic sequential conversions or manually step through quantum states.
            </p>
          </div>

          {/* Interactive buttons row */}
          <div className="flex flex-wrap items-center gap-2">
            
            <button
              onClick={handleStepPrev}
              className="p-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-xl border border-zinc-700/50 cursor-pointer transition-all flex items-center space-x-1"
              title="Previous Transformation Stage"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="text-[10px] uppercase font-bold font-mono hidden sm:inline">Prev</span>
            </button>

            <button
              onClick={handleTogglePlay}
              className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs uppercase font-mono transition-all flex items-center justify-center space-x-2 border cursor-pointer ${
                isPlaying 
                  ? "bg-yellow-400 text-slate-950 border-yellow-300 hover:bg-yellow-300 shadow-[0_0_15px_rgba(250,204,21,0.2)]" 
                  : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25"
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Pause Wave</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Resume Flow</span>
                </>
              )}
            </button>

            <button
              onClick={handleStepNext}
              className="p-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-xl border border-zinc-700/50 cursor-pointer transition-all flex items-center space-x-1"
              title="Next Transformation Stage"
            >
              <span className="text-[10px] uppercase font-bold font-mono hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={handleReset}
              className="p-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-xl border border-zinc-700/50 cursor-pointer transition-all"
              title="Restart Sequence from Phase 1"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Speed Flow Control Segment */}
          <div className="flex items-center justify-between p-2.5 bg-zinc-950/60 rounded-xl border border-zinc-900">
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider font-mono pl-1">
              CONVERSION RATE:
            </span>
            <div className="flex space-x-1">
              {[0.5, 1, 1.5, 2].map((spd) => (
                <button
                  key={spd}
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black font-mono transition-all cursor-pointer ${
                    playbackSpeed === spd
                      ? "bg-yellow-400 text-slate-950 hover:bg-yellow-300 font-extrabold shadow-sm"
                      : "text-zinc-400 bg-zinc-800/40 hover:bg-zinc-800 hover:text-zinc-200"
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side: Educational Stage Explanation Card (Glassmorphism layout) */}
        <div className="col-span-1 md:col-span-7 bg-zinc-900/60 dark:bg-black/30 border border-zinc-800/80 p-5 rounded-2xl flex flex-col justify-between backdrop-blur-md relative overflow-hidden">
          
          <div className="absolute top-0 right-0 w-32 h-32 blur-3xl pointer-events-none rounded-full"
            style={{
              background: `radial-gradient(circle, ${activeStageDetails.glowColor.replace("0.95", "0.22").replace("0.9", "0.22")} 0%, transparent 70%)`
            }}
          />

          <div className="space-y-3.5 z-10">
            
            {/* Active Stage metadata header badge */}
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold font-mono tracking-widest text-zinc-500 uppercase">
                Active Science Breakdown Bubble
              </span>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase font-mono border ${activeStageDetails.accentClass}`}>
                Stage {activeStageDetails.id} of 8
              </span>
            </div>

            {/* Main Stage description */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-yellow-400 font-mono">
                {activeStageDetails.sub.toUpperCase()}
              </span>
              <h2 className="text-lg font-black text-slate-100 flex items-center gap-2">
                <span>{activeStageDetails.icon}</span>
                <span>{activeStageDetails.title}</span>
              </h2>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed font-sans font-medium">
              {activeStageDetails.description}
            </p>
          </div>

          {/* Quick interactive checklist block */}
          <div className="z-10 mt-4 pt-3.5 border-t border-zinc-850 flex flex-wrap items-center justify-between text-[10px] font-mono text-zinc-500 gap-3">
            <span className="flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full ${activeStageId >= 1 ? "bg-yellow-400" : "bg-zinc-800"}`} />
              Solar Absorption
            </span>
            <span className="text-zinc-600">•</span>
            <span className="flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full ${activeStageId >= 4 ? "bg-sky-400" : "bg-zinc-800"}`} />
              DC Electric
            </span>
            <span className="text-zinc-600">•</span>
            <span className="flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full ${activeStageId >= 6 ? "bg-rose-400" : "bg-zinc-800"}`} />
              Resonant AC
            </span>
            <span className="text-zinc-600">•</span>
            <span className="flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full ${activeStageId >= 8 && stageProgress >= 80 ? "bg-yellow-400" : "bg-zinc-800"}`} />
              Bulb Output
            </span>
          </div>

        </div>

      </div>

      {/* Connected 8-Stage Educational Roadmap (Grid flow cards) */}
      <div className="bg-zinc-900/40 dark:bg-black/20 border border-zinc-800/60 p-5 rounded-2xl backdrop-blur-md">
        <h3 className="text-xs font-bold font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-1.5 mb-4">
          <Layers className="w-4 h-4 text-yellow-400" />
          Linear Workflow Sequence mesh
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3" id="educational-roadmap-grid-8">
          {STAGES.map((st) => {
            const active = activeStageId === st.id;
            const hasPassed = activeStageId > st.id;
            
            return (
              <button
                key={st.id}
                onClick={() => {
                  setActiveStageId(st.id);
                  setStageProgress(0);
                  setIsPlaying(false);
                }}
                className={`text-left p-3.5 rounded-xl border transition-all duration-300 relative select-none hover:shadow-lg hover:border-zinc-700/80 cursor-pointer ${
                  active 
                    ? st.id === 8
                      ? "bg-amber-950/45 border-amber-500/55 text-yellow-100 shadow-[0_0_18px_rgba(251,191,36,0.35)] scale-[1.04]"
                      : "bg-zinc-900 border-yellow-500/40 shadow-inner scale-102" 
                    : hasPassed 
                      ? "bg-zinc-950/60 border-zinc-800 text-zinc-400 opacity-75" 
                      : "bg-transparent border-zinc-900/50 text-zinc-500 opacity-50"
                }`}
              >
                {/* Stage number */}
                <span className="text-[9px] font-mono font-black text-zinc-500 absolute top-2 right-2.5">
                  0{st.id}
                </span>

                <div 
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold bg-zinc-950/80 border border-zinc-850 shadow-sm"
                  style={{
                    color: active ? st.glowColor : "inherit"
                  }}
                >
                  {st.icon}
                </div>

                <h4 className="text-[11px] font-extrabold text-slate-100 tracking-tight leading-snug mt-2 truncate">
                  {st.title.replace("The Celestial ", "").replace("Micro-", "")}
                </h4>

                <span className="text-[8px] font-mono text-zinc-500 block truncate">
                  {st.sub}
                </span>

                {/* Micro active progress band */}
                {active && (
                  <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden mt-1.5">
                    <div 
                      className="h-full rounded-full"
                      style={{
                        width: `${stageProgress}%`,
                        backgroundColor: st.glowColor
                      }}
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}
