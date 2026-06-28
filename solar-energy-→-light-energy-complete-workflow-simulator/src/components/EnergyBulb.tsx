import React, { useEffect, useRef, useState } from "react";
import { Sparkles, Play, Pause, RotateCcw, ChevronLeft, ChevronRight, Zap, RefreshCw, Info, Volume2, VolumeX, BarChart3, HelpCircle, Layers } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { EnergySource } from "../data";
import StageIllustration from "./StageIllustration";

// Sound synthesizer helper (safely loads audio API, offline-ready)
const playBeep = (freq: number, type: OscillatorType, duration: number, isMuted: boolean) => {
  if (isMuted) return;
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    console.warn("Audio Context blocked:", e);
  }
};

interface EnergyBulbProps {
  activeSource: EnergySource | null;
  onActivated: (sourceId: string) => void;
  currentStageIndex: number;
  setCurrentStageIndex: React.Dispatch<React.SetStateAction<number>>;
  stageProgress: number;
  setStageProgress: React.Dispatch<React.SetStateAction<number>>;
  isPlaying: boolean;
  setIsPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  playbackSpeed: number;
  setPlaybackSpeed: React.Dispatch<React.SetStateAction<number>>;
}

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
  type: "potential" | "intermediate" | "current" | "ac_wave" | "bulb_ray" | "secondary";
  angle?: number;
  amplitude?: number;
  frequency?: number;
}

export default function EnergyBulb({
  activeSource,
  onActivated,
  currentStageIndex,
  setCurrentStageIndex,
  stageProgress,
  setStageProgress,
  isPlaying,
  setIsPlaying,
  playbackSpeed,
  setPlaybackSpeed
}: EnergyBulbProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const lastTimeRef = useRef<number | null>(null);
  const requestRef = useRef<number | null>(null);
  const triggerHistoryRef = useRef<{ [key: string]: boolean }>({});

  // Local control preferences
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(false);

  // Synchronous ref to track currentStageIndex in animation loop closures
  const currentStageIndexRef = useRef(currentStageIndex);
  useEffect(() => {
    currentStageIndexRef.current = currentStageIndex;
  }, [currentStageIndex]);

  // Bulb activated condition
  const isBulbOn = activeSource && currentStageIndex === 7 && stageProgress >= 85;

  // Custom simulation animation angles/phases that carry over frame updates
  const turbineAngleRef = useRef<number>(0);
  const gearPhaseRef = useRef<number>(0);
  const generatorWavePhaseRef = useRef<number>(0);
  const nuclearPartTimeRef = useRef<number>(0);

  // Play synthetic tone when stage shifts
  useEffect(() => {
    if (activeSource && currentStageIndex >= 0) {
      const scaleFreqs = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];
      const freq = scaleFreqs[currentStageIndex] || 330;
      playBeep(freq, "sine", 0.3, isMuted);
    }
  }, [currentStageIndex, activeSource]);

  // Audio activation chime on completion of 8th stage
  useEffect(() => {
    if (activeSource && isBulbOn) {
      const actKey = `${activeSource.id}-chime-done`;
      if (!triggerHistoryRef.current[actKey]) {
        triggerHistoryRef.current[actKey] = true;
        onActivated(activeSource.id);
        // Play final melodic chords sequence representing light glow stabilization
        setTimeout(() => playBeep(523.25, "sine", 0.45, isMuted), 100);
        setTimeout(() => playBeep(659.25, "sine", 0.45, isMuted), 220);
        setTimeout(() => playBeep(783.99, "sine", 0.60, isMuted), 340);
      }
    }
  }, [isBulbOn, activeSource]);

  // Reset particles on source modification
  useEffect(() => {
    particlesRef.current = [];
    lastTimeRef.current = null;
  }, [activeSource]);

  // Retrieve matching real-time statistics labels & values based on source and progression
  const getDynamicStats = () => {
    if (!activeSource) return { label: "System Inactive", value: "0", unit: "---" };
    
    const progressFactor = (currentStageIndex * 100 + stageProgress) / 8;
    const isCompleted = currentStageIndex === 7 && stageProgress >= 85;

    switch (activeSource.id) {
      case "solar":
        return {
          label: "Solar irradiance Flux",
          value: isCompleted ? "1366" : Math.round(180 + progressFactor * 13.5).toString(),
          unit: "W/m²"
        };
      case "wind":
        return {
          label: "Turbine Rotor Torque",
          value: isCompleted ? "2,450" : Math.round(50 + progressFactor * 24).toString(),
          unit: "N·m"
        };
      case "hydro":
        return {
          label: "Hydrostatic Head Flow",
          value: isCompleted ? "12,800" : Math.round(100 + progressFactor * 125).toString(),
          unit: "m³/s"
        };
      case "thermal":
        return {
          label: "Boiler High Pressure Steam",
          value: isCompleted ? "480" : Math.round(80 + progressFactor * 4).toString(),
          unit: "°C"
        };
      case "nuclear":
        return {
          label: "Reactor Core Neutron Flux",
          value: isCompleted ? "2.8 × 10¹³" : `${(0.4 + progressFactor * 0.025).toFixed(2)} × 10¹³`,
          unit: "n/cm²·s"
        };
      case "biomass":
        return {
          label: "Photosynthetic Carbon Yield",
          value: isCompleted ? "18,400" : Math.round(1200 + progressFactor * 170).toString(),
          unit: "kJ/kg"
        };
      case "chemical":
        return {
          label: "Electrolyte Redox Potential",
          value: isCompleted ? "1.52" : (0.15 + (progressFactor / 100) * 1.35).toFixed(2),
          unit: "Volts"
        };
      case "mechanical":
        return {
          label: "Manual Planetary Spin Rate",
          value: isCompleted ? "88" : Math.round(10 + progressFactor * 0.8).toString(),
          unit: "RPM"
        };
      case "electrical":
        return {
          label: "Substation Voltage Stepped",
          value: isCompleted ? "345" : Math.round(12 + progressFactor * 3.3).toString(),
          unit: "kV"
        };
      default:
        return {
          label: "Process Transformation Rate",
          value: Math.round(progressFactor).toString(),
          unit: "%"
        };
    }
  };

  // Get matching 8 coordinate anchor nodes for physical connections
  const getStageCoordinates = (w: number, h: number) => {
    const centerY = h / 2 + 5;
    return [
      { x: w * 0.08, y: centerY },     // 1. Primordial Potential
      { x: w * 0.20, y: centerY },     // 2. Transformed state
      { x: w * 0.32, y: centerY },     // 3. Kinetic Accumulation
      { x: w * 0.44, y: centerY },     // 4. Transport conduit
      { x: w * 0.56, y: centerY },     // 5. Inverter converter
      { x: w * 0.68, y: centerY },     // 6. Regional Wave line
      { x: w * 0.80, y: centerY },     // 7. Regulator base circuit
      { x: w * 0.92, y: centerY }      // 8. Receptor Light bulb filament
    ];
  };

  // Main high-fidelity Canvas physics context
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const configureSize = () => {
      const box = canvas.parentElement?.getBoundingClientRect();
      canvas.width = box?.width || 800;
      canvas.height = box?.height || 280;
    };
    configureSize();

    const resizeObs = new ResizeObserver(configureSize);
    if (canvas.parentElement) resizeObs.observe(canvas.parentElement);

    const matchColor = activeSource ? activeSource.glowColor : "rgba(245, 158, 11, 0.8)";

    const animationLoop = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const elapsed = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      const delta = Math.min(elapsed, 40); // Cap frame delta to prevent physics jumps
      const cw = canvas.width;
      const ch = canvas.height;

      // Draw beautiful subtle background trail
      ctx.fillStyle = "rgba(10, 10, 14, 0.2)";
      ctx.fillRect(0, 0, cw, ch);

      const positions = getStageCoordinates(cw, ch);
      const stageCount = 8;

      // GLOBAL AMBIENT ILLUMINATION SPREAD (Simulating a real room turning brighter)
      // Centered at positions[7] (Stage 8 Bulb)
      if (isBulbOn && activeSource) {
        const CustomGlowColor = (activeSource.id === "solar" || activeSource.id === "wind")
          ? "rgba(251, 191, 36, 0.85)"
          : activeSource.glowColor;
        const illumRatio = 0.35 + 0.65 * (stageProgress / 100);
        const ambientBloom = illumRatio * 0.32; // soft maximum room brightness multiplier
        const maxRadius = 450; // wide circular pattern covering the right half
        const roomGlow = ctx.createRadialGradient(
          positions[7].x, positions[7].y - 12, 5,
          positions[7].x, positions[7].y - 12, maxRadius
        );
        // Soft golden or custom source domestic indoor home illumination
        roomGlow.addColorStop(0, CustomGlowColor.replace("0.85", "").replace("0.8", `${ambientBloom}`));
        roomGlow.addColorStop(0.25, CustomGlowColor.replace("0.85", "").replace("0.8", `${ambientBloom * 0.65}`));
        roomGlow.addColorStop(0.5, `rgba(244, 63, 94, ${ambientBloom * 0.22})`); // tint of rose/orange falloff
        roomGlow.addColorStop(1, "rgba(10, 10, 14, 0)");

        ctx.fillStyle = roomGlow;
        ctx.fillRect(0, 0, cw, ch); // fill entire canvas with the lighting map (handles falloff via radial gradient!)
      }

      // 1. Advance automatic sequential player state
      if (isPlaying && activeSource) {
        const stageDuration = 2400 / playbackSpeed;
        const progressDelta = (delta / stageDuration) * 100;

        setStageProgress((prev) => {
          let nextProgress = prev + progressDelta;
          if (nextProgress >= 100) {
            const currentIdx = currentStageIndexRef.current;
            if (currentIdx < stageCount - 1) {
              setCurrentStageIndex(currentIdx + 1);
              return 0; // reset to 0 for next stage
            } else {
              if (isLooping) {
                setCurrentStageIndex(0);
                return 0; // complete restart
              } else {
                setIsPlaying(false);
                return 100; // sustain glow
              }
            }
          }
          return nextProgress;
        });
      }

      // Increment rotation phases based on elapsed time and physics speed
      const globalSpeedFactor = 0.001 * playbackSpeed;
      turbineAngleRef.current += (timestamp * 0.00008) % (Math.PI * 2);
      gearPhaseRef.current += (timestamp * 0.00015) % (Math.PI * 2);
      generatorWavePhaseRef.current += 0.08 * playbackSpeed;
      nuclearPartTimeRef.current += 0.04 * playbackSpeed;

      // 2. EMIT PARTICLES WITH PHYSICS UNIQUE TO ENERGY TYPE
      if (activeSource) {
        const currentPos = positions[currentStageIndex];
        const nextPos = positions[currentStageIndex + 1];

        // A. Primary potential floating embers (Left core)
        if (Math.random() < 0.28) {
          const spawnCenter = positions[0];
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.random() * 15 + 5;
          particlesRef.current.push({
            x: spawnCenter.x + Math.cos(angle) * dist,
            y: spawnCenter.y + Math.sin(angle) * dist,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4 - 0.2, // float slightly upward
            size: Math.random() * 2 + 1,
            alpha: 1,
            color: activeSource.glowColor.replace("0.8", (Math.random() * 0.3 + 0.7).toFixed(2)),
            life: 0,
            maxLife: Math.random() * 40 + 20,
            type: "potential"
          });
        }

        // B. Dynamic pipeline flowing particles along the trace pathways
        if (currentStageIndex < stageCount - 1 && nextPos && Math.random() < 0.45 * playbackSpeed) {
          const ratio = stageProgress / 100;
          const currentRatio = Math.max(0, Math.min(1, ratio + (Math.random() - 0.5) * 0.15));

          let px = currentPos.x + currentRatio * (nextPos.x - currentPos.x);
          let py = currentPos.y + currentRatio * (nextPos.y - currentPos.y);

          // Path bending adjustments: represent physical components
          if (activeSource.id === "solar" && currentStageIndex === 6) {
            // Sine transmission line
            const dx = nextPos.x - currentPos.x;
            const wRatio = currentRatio * Math.PI * 4;
            py = currentPos.y + Math.sin(wRatio) * 12;
          } else if (activeSource.id === "wind" && currentStageIndex === 1) {
            // Dynamic fluid air blowing gusts
            py += Math.sin(currentRatio * 10) * 8;
          } else if (activeSource.id === "hydro" && currentStageIndex === 2) {
            // Waterfall chute velocity drops
            py += currentRatio * 14;
          }

          const dx = nextPos.x - currentPos.x;
          const dy = nextPos.y - currentPos.y;
          const speed = (Math.random() * 1.5 + 1.2) * playbackSpeed;
          const absoluteDist = Math.sqrt(dx * dx + dy * dy);
          const vx = (dx / (absoluteDist || 1)) * speed;
          const vy = (dy / (absoluteDist || 1)) * speed;

          particlesRef.current.push({
            x: px,
            y: py,
            vx: vx,
            vy: vy,
            size: Math.random() * 2.2 + 1.2,
            alpha: 1.0,
            color: activeSource.glowColor.replace("0.8", (Math.random() * 0.4 + 0.6).toFixed(2)),
            life: 0,
            maxLife: Math.random() * 30 + 15,
            type: "current"
          });
        }

        // C. Ambient Light photons released radially from final lighting bulb
        // Outward light rays and particles have been removed to prioritize soft ambient environmental illumination.
      }

      // 3. DRAW STRAND CONDUITS (INTER-STAGE WIRES & FLUID LINES)
      for (let i = 0; i < stageCount - 1; i++) {
        const start = positions[i];
        const end = positions[i + 1];

        ctx.beginPath();
        ctx.moveTo(start.x, start.y);

        // Customize connection paths visually to relate to their energy types
        if (activeSource?.id === "solar" && i === 6) {
          // AC Electric Sine wire
          const stepX = end.x - start.x;
          for (let sx = 0; sx <= stepX; sx += 4) {
            const rx = start.x + sx;
            const wRatio = sx / stepX;
            const ry = start.y + Math.sin(wRatio * Math.PI * 4) * 12;
            ctx.lineTo(rx, ry);
          }
        } else if (activeSource?.id === "wind" && i === 1) {
          // Fluid aerodynamic streamlines
          const stepX = end.x - start.x;
          ctx.lineTo(start.x + stepX * 0.3, start.y - 6);
          ctx.lineTo(start.x + stepX * 0.7, start.y + 6);
          ctx.lineTo(end.x, end.y);
        } else if (activeSource?.id === "hydro" && (i === 1 || i === 2)) {
          // Penetrating hydrostatic chutes (curving downwards)
          const stepX = end.x - start.x;
          ctx.quadraticCurveTo(start.x + stepX * 0.5, start.y + 15, end.x, end.y);
        } else {
          ctx.lineTo(end.x, end.y);
        }

        const isBOnAndFinal = isBulbOn && i === 6;
        ctx.strokeStyle = isBOnAndFinal 
          ? ((activeSource.id === "solar" || activeSource.id === "wind") ? "rgba(251, 191, 36, 0.5)" : activeSource.glowColor.replace("0.8", "0.5"))
          : "rgba(43, 44, 54, 0.4)";
        ctx.lineWidth = isBOnAndFinal ? 6 : 4;
        ctx.lineCap = "round";
        ctx.stroke();

        // Overlay active charging high-contrast pipelines
        if (activeSource && (i <= currentStageIndex || isBOnAndFinal)) {
          ctx.beginPath();
          ctx.moveTo(start.x, start.y);

          if (i < currentStageIndex || isBOnAndFinal) {
            // Already fully completed segments
            if (activeSource.id === "solar" && i === 6) {
              const stepX = end.x - start.x;
              for (let sx = 0; sx <= stepX; sx += 3) {
                const rx = start.x + sx;
                const wRatio = sx / stepX;
                const ry = start.y + Math.sin(wRatio * Math.PI * 4) * 12;
                ctx.lineTo(rx, ry);
              }
            } else if (activeSource.id === "hydro" && (i === 1 || i === 2)) {
              const stepX = end.x - start.x;
              ctx.quadraticCurveTo(start.x + stepX * 0.5, start.y + 15, end.x, end.y);
            } else {
              ctx.lineTo(end.x, end.y);
            }
          } else {
            // Partially glowing segment based on stageProgress ratio
            const currentRatio = stageProgress / 100;
            if (activeSource.id === "solar" && i === 6) {
              const stepX = (end.x - start.x) * currentRatio;
              for (let sx = 0; sx <= stepX; sx += 3) {
                const rx = start.x + sx;
                const wRatio = sx / (end.x - start.x);
                const ry = start.y + Math.sin(wRatio * Math.PI * 4) * 12;
                ctx.lineTo(rx, ry);
              }
            } else if (activeSource.id === "hydro" && (i === 1 || i === 2)) {
              const stepX = end.x - start.x;
              ctx.quadraticCurveTo(
                start.x + stepX * 0.5 * currentRatio,
                start.y + 15 * currentRatio,
                start.x + (end.x - start.x) * currentRatio,
                start.y + (end.y - start.y) * currentRatio + (15 * (1 - Math.abs(currentRatio - 0.5) * 2))
              );
            } else {
              ctx.lineTo(start.x + currentRatio * (end.x - start.x), start.y + currentRatio * (end.y - start.y));
            }
          }

          const currentGlowColor = (isBOnAndFinal && (activeSource.id === "solar" || activeSource.id === "wind"))
            ? "rgba(251, 191, 36, 0.95)"
            : activeSource.glowColor;

          ctx.strokeStyle = currentGlowColor;
          ctx.shadowBlur = isBOnAndFinal ? 12 : 8;
          ctx.shadowColor = currentGlowColor;
          ctx.lineWidth = isBOnAndFinal ? 4.5 : 3;
          ctx.stroke();
          ctx.shadowBlur = 0; // reset
        }
      }

      // 4. DRAW SPECIAL PHYSICS GRAPHIC ELEMENTS FOR EACH TYPE
      if (activeSource) {
        ctx.save();
        
        // Solar specific drawings
        if (activeSource.id === "solar") {
          // celestial sun rotation helper
          const sunPos = positions[0];
          ctx.save();
          ctx.translate(sunPos.x, sunPos.y);
          ctx.rotate(generatorWavePhaseRef.current * 0.02);
          const coronaGlow = ctx.createRadialGradient(0, 0, 1, 0, 0, 24);
          coronaGlow.addColorStop(0, "#f59e0b");
          coronaGlow.addColorStop(0.5, "rgba(245, 158, 11, 0.4)");
          coronaGlow.addColorStop(1, "rgba(245, 158, 11, 0)");
          ctx.fillStyle = coronaGlow;
          ctx.beginPath();
          ctx.arc(0, 0, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(0, 0, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Silicon atom orbit draw for PV panel capture
          if (currentStageIndex >= 2) {
            const pvPos = positions[2];
            ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(pvPos.x, pvPos.y, 16, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            const rotX = pvPos.x + Math.cos(generatorWavePhaseRef.current * 0.05) * 16;
            const rotY = pvPos.y + Math.sin(generatorWavePhaseRef.current * 0.05) * 16;
            ctx.arc(rotX, rotY, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Wind specific drawings
        else if (activeSource.id === "wind") {
          // Uneven heating grid at Stage 1
          const hotPos = positions[0];
          ctx.fillStyle = "rgba(239, 68, 68, 0.15)";
          ctx.strokeStyle = "rgba(239, 68, 68, 0.4)";
          ctx.beginPath();
          ctx.roundRect(hotPos.x - 12, hotPos.y - 12, 11, 24, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "rgba(59, 130, 246, 0.15)";
          ctx.strokeStyle = "rgba(59, 130, 246, 0.4)";
          ctx.beginPath();
          ctx.roundRect(hotPos.x + 2, hotPos.y - 12, 11, 24, 3);
          ctx.fill();
          ctx.stroke();

          // Standard Wind Turbine rotating blades under lift force
          if (currentStageIndex >= 2) {
            const rotCenter = positions[2];
            ctx.strokeStyle = currentStageIndex >= 3 ? "rgba(6, 182, 212, 0.9)" : "rgba(100, 116, 139, 0.5)";
            ctx.lineWidth = 2;
            
            // Tower pole
            ctx.beginPath();
            ctx.moveTo(rotCenter.x, rotCenter.y);
            ctx.lineTo(rotCenter.x, rotCenter.y + 24);
            ctx.stroke();

            // Rotating blades
            ctx.save();
            ctx.translate(rotCenter.x, rotCenter.y);
            ctx.rotate(generatorWavePhaseRef.current * 0.04);
            ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
            ctx.beginPath();
            ctx.arc(0, 0, 3, 0, Math.PI * 2);
            ctx.fill();
            
            for (let b = 0; b < 3; b++) {
              ctx.rotate((120 * Math.PI) / 180);
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.quadraticCurveTo(-4, -8, -1, -18);
              ctx.quadraticCurveTo(2, -8, 0, 0);
              ctx.fill();
            }
            ctx.restore();
          }

          // Mechanical Gearing Multipiler
          if (currentStageIndex >= 4) {
            const gearCenter = positions[4];
            ctx.save();
            ctx.translate(gearCenter.x, gearCenter.y);
            ctx.strokeStyle = "rgba(148, 163, 184, 0.8)";
            ctx.lineWidth = 1.8;
            
            // Render Big Gear (slow rotate)
            ctx.save();
            ctx.rotate(generatorWavePhaseRef.current * 0.012);
            ctx.beginPath();
            ctx.arc(-8, 0, 11, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            // Render Small gear (fast multiply rotate)
            ctx.save();
            ctx.rotate(-generatorWavePhaseRef.current * 0.048 + 0.5);
            ctx.beginPath();
            ctx.arc(8, 0, 4.5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            ctx.restore();
          }
        }

        // Hydro specific drawings
        else if (activeSource.id === "hydro") {
          // Elevated reservoir dam wall at Stage 1
          const reservoirPos = positions[0];
          ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
          ctx.strokeStyle = "rgba(100, 116, 139, 0.5)";
          ctx.beginPath();
          ctx.moveTo(reservoirPos.x - 16, reservoirPos.y - 18);
          ctx.lineTo(reservoirPos.x + 4, reservoirPos.y - 18);
          ctx.lineTo(reservoirPos.x - 4, reservoirPos.y + 18);
          ctx.lineTo(reservoirPos.x - 16, reservoirPos.y + 18);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Water waterpool reservoir lines
          ctx.strokeStyle = "rgba(59, 130, 246, 0.5)";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(reservoirPos.x - 15, reservoirPos.y - 10);
          ctx.lineTo(reservoirPos.x - 2, reservoirPos.y - 10);
          ctx.stroke();

          // Impeller wheel rotation at Stage 4
          if (currentStageIndex >= 3) {
            const rotPivot = positions[3];
            ctx.save();
            ctx.translate(rotPivot.x, rotPivot.y);
            ctx.rotate(-generatorWavePhaseRef.current * 0.035);
            ctx.strokeStyle = "rgba(59, 130, 246, 0.85)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 12, 0, Math.PI * 2);
            ctx.stroke();
            
            // Impeller paddle spokes
            for (let sIdx = 0; sIdx < 6; sIdx++) {
              ctx.rotate(Math.PI / 3);
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(12, 0);
              ctx.lineTo(10, -4);
              ctx.stroke();
            }
            ctx.restore();
          }
        }

        // Thermal / Biomass / Nuclear specific drawings
        else if (activeSource.id === "thermal" || activeSource.id === "biomass" || activeSource.id === "nuclear") {
          const thermalCore = positions[0];
          
          // Reactor / Furnace cores
          if (activeSource.id === "nuclear") {
            // Uranium atom splitting core
            ctx.save();
            ctx.translate(thermalCore.x, thermalCore.y);
            
            // Fission electromagnetic loop
            ctx.strokeStyle = "rgba(52, 211, 153, 0.3)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(0, 0, 15, 0, Math.PI * 2);
            ctx.stroke();

            // Heavy static nucleus core
            ctx.fillStyle = "#10b981";
            ctx.beginPath();
            ctx.arc(0, 0, 6, 0, Math.PI * 2);
            ctx.fill();

            // Collision particle waves
            if (currentStageIndex === 0 && Math.random() < 0.35) {
              ctx.strokeStyle = "#ffffff";
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(-12, -12); ctx.lineTo(12, 12);
              ctx.moveTo(12, -12); ctx.lineTo(-12, 12);
              ctx.stroke();
            }
            
            ctx.restore();
          } else {
            // Thermal / Biomass intense boiler fire flames
            ctx.save();
            ctx.translate(thermalCore.x, thermalCore.y);
            ctx.fillStyle = activeSource.id === "biomass" ? "rgba(34, 197, 94, 0.6)" : "rgba(239, 68, 68, 0.75)";
            ctx.beginPath();
            ctx.moveTo(-10, 14);
            ctx.quadraticCurveTo(-14, -2, -2, -12);
            ctx.quadraticCurveTo(8, -1, 12, 14);
            ctx.quadraticCurveTo(0, 18, -10, 14);
            ctx.fill();
            ctx.restore();
          }

          // Boiling pipeline loops with steam bubble generation
          if (currentStageIndex >= 2) {
            const boilerPos = positions[2];
            ctx.strokeStyle = "rgba(226, 232, 240, 0.8)";
            ctx.fillStyle = "rgba(30, 41, 59, 0.8)";
            ctx.lineWidth = 2.0;

            ctx.beginPath();
            ctx.roundRect(boilerPos.x - 12, boilerPos.y - 14, 24, 28, 4);
            ctx.fill();
            ctx.stroke();

            // rising vapor bubbles
            ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
            for (let b = 0; b < 3; b++) {
              const bY = boilerPos.y + ((nuclearPartTimeRef.current * 10 + b * 9) % 20) - 10;
              ctx.beginPath();
              ctx.arc(boilerPos.x + (b % 2 === 0 ? 3 : -3), bY, 1.8, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Cooling recycling condensation towers
          if (currentStageIndex >= 6) {
            const towerPivot = positions[6];
            ctx.fillStyle = "rgba(40, 45, 55, 0.85)";
            ctx.strokeStyle = "rgba(148, 163, 184, 0.6)";
            ctx.lineWidth = 2;

            ctx.beginPath();
            ctx.moveTo(towerPivot.x - 14, towerPivot.y + 16);
            ctx.quadraticCurveTo(towerPivot.x - 4, towerPivot.y, towerPivot.x - 8, towerPivot.y - 16);
            ctx.lineTo(towerPivot.x + 8, towerPivot.y - 16);
            ctx.quadraticCurveTo(towerPivot.x + 4, towerPivot.y, towerPivot.x + 14, towerPivot.y + 16);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Steam cloud puff escaping
            if (Math.random() < 0.25) {
              ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
              ctx.beginPath();
              ctx.arc(towerPivot.x + (Math.random() - 0.5) * 8, towerPivot.y - 20, 6, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Chemical battery specific drawings
        else if (activeSource.id === "chemical") {
          const batteryCore = positions[0];
          ctx.save();
          ctx.translate(batteryCore.x, batteryCore.y);
          
          // Outer casing
          ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
          ctx.strokeStyle = "rgba(168, 85, 247, 0.95)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-16, -14, 32, 28, 4);
          ctx.fill();
          ctx.stroke();

          // Split separator anode / cathode lines
          ctx.strokeStyle = "rgba(168, 85, 247, 0.35)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, -14);
          ctx.lineTo(0, 14);
          ctx.stroke();

          // Redox signs
          ctx.fillStyle = "rgba(239, 68, 68, 0.85)"; // plus
          ctx.font = "bold 9px monospace";
          ctx.fillText("+", -9, 2);
          ctx.fillStyle = "rgba(59, 130, 246, 0.85)"; // minus
          ctx.fillText("-", 4, 2);

          ctx.restore();
        }

        // Mechanical crank shaft drawings
        else if (activeSource.id === "mechanical") {
          const crankPivot = positions[0];
          ctx.save();
          ctx.translate(crankPivot.x, crankPivot.y);
          
          ctx.strokeStyle = "rgba(245, 158, 11, 0.82)";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 10, 0, Math.PI * 2);
          ctx.stroke();

          // rotating lever handles
          ctx.rotate(generatorWavePhaseRef.current * 0.025);
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(8, 0, 3, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.restore();
        }

        // Electrical long lines transmission
        else if (activeSource.id === "electrical") {
          // Steel transit pylon tower
          const pylonLoc = positions[2];
          ctx.save();
          ctx.translate(pylonLoc.x, pylonLoc.y);
          ctx.strokeStyle = "rgba(244, 63, 94, 0.75)";
          ctx.lineWidth = 1.8;

          ctx.beginPath();
          ctx.moveTo(-12, 18);
          ctx.lineTo(0, -18);
          ctx.lineTo(12, 18);
          ctx.moveTo(-14, -6);
          ctx.lineTo(14, -6);
          ctx.moveTo(-10, 4);
          ctx.lineTo(10, 4);
          ctx.stroke();

          ctx.restore();
        }

        ctx.restore(); // reset matrix transforms
      }

      // 5. UPDATE, RENDER AND COLLIDE PARTICLES
      particlesRef.current = particlesRef.current.filter((p) => {
        p.life += 1 * playbackSpeed;
        let activeFrame = p.life < p.maxLife;

        // Standard physics kinetics
        p.x += p.vx * playbackSpeed;
        p.y += p.vy * playbackSpeed;

        if (p.type === "potential") {
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        } else if (p.type === "current") {
          p.alpha = Math.max(0.2, 1 - p.life / p.maxLife);
        } else if (p.type === "bulb_ray") {
          p.alpha = Math.max(0, 1 - p.life / p.maxLife);
        }

        // Render dot frame with shadow glowing
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        if (p.type === "bulb_ray" || p.type === "potential") {
          ctx.shadowBlur = 6;
          ctx.shadowColor = p.color;
        }
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.restore();

        return activeFrame;
      });

      // 6. RENDER 8 HORIZONTAL CONNECTOR NODES
      positions.forEach((node, nodeIdx) => {
        const isCurrent = currentStageIndex === nodeIdx;
        const isPassed = currentStageIndex > nodeIdx;

        ctx.save();
        ctx.beginPath();
        ctx.arc(node.x, node.y, 11, 0, Math.PI * 2);

        if (isCurrent) {
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = activeSource ? activeSource.glowColor : "#f59e0b";
          ctx.lineWidth = 3;
          ctx.shadowBlur = 12;
          ctx.shadowColor = activeSource ? activeSource.glowColor : "#f59e0b";
        } else if (isPassed) {
          ctx.fillStyle = activeSource ? activeSource.glowColor.replace("0.8", "0.22") : "rgba(148, 163, 184, 0.22)";
          ctx.strokeStyle = activeSource ? activeSource.glowColor : "#94a3b8";
          ctx.lineWidth = 2.2;
        } else {
          ctx.fillStyle = "rgba(15, 15, 23, 0.7)";
          ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
          ctx.lineWidth = 1.5;
        }

        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Internally draw the index numbering list (01 to 08)
        ctx.save();
        ctx.fillStyle = isCurrent
          ? "#0f172a"
          : isPassed
            ? "#ffffff"
            : "rgba(148, 163, 184, 0.55)";
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(nodeIdx + 1), node.x, node.y);
        ctx.restore();
      });

      // 7. RENDER RECEPTOR ILLUMINATOR BULB ENVELOPE (Focal End)
      const endBulbCenter = positions[7];
      ctx.save();
      ctx.translate(endBulbCenter.x, endBulbCenter.y);

      // Wind and Solar both light up the physical bulb with identical warm golden lumens
      const bulbGlowColor = (activeSource && (activeSource.id === "solar" || activeSource.id === "wind"))
        ? "rgba(251, 191, 36, 0.85)"
        : (activeSource?.glowColor || "rgba(234, 179, 8, 0.85)");

      // Draw volumetric glow background behind the glass envelope (representing static instant ON state)
      if (isBulbOn) {
        const glowRadius = 45; // steady, non-animated
        const radialGlowGradient = ctx.createRadialGradient(0, -9, 1, 0, -9, glowRadius);
        radialGlowGradient.addColorStop(0, bulbGlowColor.replace("0.85", "0.45").replace("0.8", "0.45"));
        radialGlowGradient.addColorStop(0.4, bulbGlowColor.replace("0.85", "0.18").replace("0.8", "0.18"));
        radialGlowGradient.addColorStop(1, "rgba(9, 9, 11, 0)");

        ctx.fillStyle = radialGlowGradient;
        ctx.beginPath();
        ctx.arc(0, -9, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bulb base screws
      ctx.strokeStyle = isBulbOn ? "#eab308" : "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 2;
      ctx.fillStyle = "rgba(15, 17, 26, 0.9)";
      ctx.beginPath();
      ctx.rect(-8, 8, 16, 5);
      ctx.stroke();
      ctx.fill();

      // Glass Envelope shapes
      ctx.beginPath();
      ctx.arc(0, -9, 14, -Math.PI / 6, (Math.PI * 7) / 6, true);
      ctx.bezierCurveTo(-12, -1, -7, 8, -7, 8);
      ctx.lineTo(7, 8);
      ctx.bezierCurveTo(7, 8, 12, -1, 12, -9);
      ctx.strokeStyle = isBulbOn ? bulbGlowColor : "rgba(148, 163, 184, 0.35)";
      ctx.fillStyle = isBulbOn ? bulbGlowColor.replace("0.85", "0.08").replace("0.8", "0.08") : "rgba(148, 163, 184, 0.05)";
      ctx.fill();
      ctx.stroke();

      // Lead wire filaments
      ctx.strokeStyle = isBulbOn ? "#ffffff" : "rgba(148, 163, 184, 0.4)";
      ctx.lineWidth = isBulbOn ? 1.8 : 1.2;
      ctx.beginPath();
      ctx.moveTo(-5, 8);
      ctx.lineTo(-3, -3);
      ctx.lineTo(3, -3);
      ctx.lineTo(5, 8);
      ctx.stroke();

      if (isBulbOn) {
        ctx.strokeStyle = "#ffffff";
        ctx.shadowColor = bulbGlowColor;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(0, -3, 2, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();

      requestRef.current = requestAnimationFrame(animationLoop);
    };

    requestRef.current = requestAnimationFrame(animationLoop);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      resizeObs.disconnect();
    };
  }, [activeSource, currentStageIndex, stageProgress, isPlaying, playbackSpeed, isLooping]);

  const stats = getDynamicStats();

  return (
    <div className="relative w-full h-auto min-h-[580px] bg-slate-900/60 dark:bg-zinc-950/40 rounded-2xl border border-zinc-200/50 dark:border-zinc-800/80 backdrop-blur-xl overflow-hidden flex flex-col justify-between p-5 shadow-[inset_0_0_20px_rgba(255,255,255,0.02)] transition-all duration-300" id="focal-energy-bulb-container">
      
      {/* Simulation Dashboard Header Banner */}
      <div className="flex items-center justify-between z-10 pb-3 border-b border-zinc-200/10 dark:border-white/5">
        <span className="text-xs font-mono font-bold text-zinc-400 dark:text-zinc-500 flex items-center space-x-1.5 label-pulsing">
          <RefreshCw className={`w-3.5 h-3.5 text-indigo-500 ${isPlaying ? "animate-spin" : ""}`} />
          <span className="tracking-wider uppercase">8-Stage Core Physics Laboratory</span>
        </span>

        {/* Audio feedback controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsLooping(!isLooping)}
            className={`px-2 py-1 rounded text-[10px] font-bold transition-all border flex items-center space-x-1 cursor-pointer ${
              isLooping 
                ? "bg-indigo-500/15 border-indigo-500/25 text-indigo-400" 
                : "bg-zinc-800/40 border-zinc-700/50 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <span>{isLooping ? "Auto-Loop: ON" : "Auto-Loop: OFF"}</span>
          </button>
          
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-1.5 rounded bg-zinc-800/60 text-zinc-300 hover:text-white transition-all border border-zinc-700/50 cursor-pointer"
            title={isMuted ? "Unmute Synthesis" : "Mute Synthesis"}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
          </button>
        </div>
      </div>

      {/* Main physics visual viewport */}
      <div className="relative flex-1 w-full flex flex-col justify-between pt-4" id="simulation-viewport-box">
        
        {/* Upper Big HTML5 Physics Canvas with background glowing highlights */}
        <div className="relative h-[200px] w-full flex items-center justify-center rounded-xl overflow-hidden bg-zinc-950/40 border border-zinc-200/10 shadow-inner">
          <AnimatePresence>
            {isBulbOn && activeSource && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="absolute right-2 w-[240px] h-[240px] rounded-full filter blur-3xl pointer-events-none"
                style={{
                  background: `radial-gradient(circle, ${
                    (activeSource.id === "solar" || activeSource.id === "wind")
                      ? "rgba(251, 191, 36, 0.22)"
                      : activeSource.glowColor.replace("0.8", "0.2").replace("0.9", "0.2")
                  } 0%, transparent 75%)`
                }}
              />
            )}
          </AnimatePresence>

          {/* Real-time Dynamic Gauge Box */}
          <div className="absolute top-3 left-3 z-20 pointer-events-none p-2 rounded-lg border border-zinc-800/80 bg-zinc-950/70 backdrop-blur-sm min-w-[170px]">
            <div className="flex items-center justify-between text-[8px] font-mono font-bold tracking-wider text-zinc-500 uppercase">
              <span>{stats.label}</span>
              <span className="text-yellow-400 animate-pulse">{stats.unit}</span>
            </div>
            <p className="text-base font-black text-slate-100 font-mono mt-0.5">
              {stats.value}
            </p>
            <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden mt-1.5">
              <div 
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${stageProgress}%`,
                  backgroundColor: activeSource ? activeSource.glowColor : "#eab308"
                }}
              />
            </div>
          </div>

          <div className="absolute top-3 right-3 z-10 pointer-events-none flex flex-col items-end">
            {activeSource && (
              <span 
                className="text-[9px] font-mono font-extrabold px-2.5 py-0.5 rounded-full flex items-center space-x-1.5 shadow-sm border transition-all duration-300"
                style={{
                  borderColor: activeSource.glowColor,
                  backgroundColor: activeSource.glowColor.replace("0.8", "0.2"),
                  color: activeSource.glowColor
                }}
              >
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse mr-1" />
                <span>{activeSource.name}</span>
              </span>
            )}
          </div>

          {/* Interactive HTML5 Canvas on top of viewports */}
          <canvas 
            ref={canvasRef} 
            className="absolute inset-0 w-full h-full z-0 pointer-events-none"
          />
        </div>

        {/* Lower Horizontal 8-Stage Grid Roadmap Nodes */}
        {activeSource && (
          <div className="grid grid-cols-4 md:grid-cols-8 gap-2 border border-zinc-200/10 bg-zinc-400/5 dark:bg-zinc-950/15 p-2 rounded-2xl relative z-20 mt-4 mb-4 select-none">
            {activeSource.stages.map((stage, sIdx) => {
              const remainsActive = currentStageIndex === sIdx;
              const hasPassed = currentStageIndex > sIdx;

              return (
                <div 
                  key={stage.id}
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentStageIndex(sIdx);
                    setStageProgress(0);
                  }}
                  className={`
                    flex flex-col items-center text-center p-2 rounded-xl transition-all duration-300 relative border cursor-pointer
                    ${remainsActive 
                      ? sIdx === 7
                        ? "bg-amber-950/45 border-amber-500/55 text-yellow-100 shadow-[0_0_18px_rgba(251,191,36,0.35)] scale-[1.04]"
                        : "bg-slate-900 border-yellow-400/30 shadow-md scale-102" 
                      : hasPassed 
                        ? "bg-zinc-850 border-zinc-200/15 opacity-80 hover:opacity-100" 
                        : "bg-transparent border-transparent opacity-45 hover:opacity-65"
                    }
                  `}
                >
                  <span className="text-[8px] font-mono font-black text-zinc-400 dark:text-zinc-500 absolute top-1 left-2">
                    0{stage.id}
                  </span>

                  {/* Icon illustration render */}
                  <div className="w-8 h-8 flex items-center justify-center">
                    <StageIllustration 
                      sourceId={activeSource.id} 
                      stageId={stage.id} 
                      active={remainsActive || hasPassed} 
                      animate={isPlaying}
                      glowColor={activeSource.glowColor}
                      className="w-6 h-6"
                    />
                  </div>

                  {/* Stage titles abbreviated */}
                  <h5 className="text-[9px] font-black tracking-tight text-zinc-100 leading-tight mt-1 truncate w-full">
                    {stage.title}
                  </h5>

                  {/* Micro timeline loading strip bar */}
                  {remainsActive && (
                    <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden mt-1 max-w-[30px]">
                      <div 
                        className="h-full rounded-full animate-pulse" 
                        style={{ 
                          width: `${stageProgress}%`,
                          backgroundColor: activeSource.glowColor 
                        }} 
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Narrative Scientific Breakdown Bubbles */}
      <div className="z-10 mx-1 mb-4 p-4 rounded-xl bg-slate-900/50 border border-zinc-200/5 dark:border-white/5 space-y-2 relative overflow-hidden">
        
        {activeSource && (
          <div className="absolute top-0 right-0 w-24 h-24 blur-2xl pointer-events-none rounded-full"
            style={{
              background: `radial-gradient(circle, ${activeSource.glowColor.replace("0.8", "0.15")} 0%, transparent 70%)`
            }}
          />
        )}

        {!activeSource ? (
          <div className="flex items-center space-x-2 text-xs text-zinc-400 justify-center py-2">
            <Info className="w-4 h-4 text-indigo-500 shrink-0 animate-bounce" />
            <span>Select any of the energy sources on the left column to launch physical simulations.</span>
          </div>
        ) : (
          <div className="space-y-1 relative z-10">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold font-mono tracking-widest text-[#a855f7] dark:text-[#c084fc] uppercase">
                Active Physics Phase:
              </span>
              <span 
                className="text-[10px] font-bold tracking-widest uppercase font-mono px-2.5 py-0.5 rounded-full border border-white/5"
                style={{
                  color: activeSource.glowColor,
                  backgroundColor: activeSource.glowColor.replace("0.8", "0.15")
                }}
              >
                Stage {currentStageIndex + 1} of 8
              </span>
            </div>
            <h4 className="text-sm font-black text-slate-100 w-full flex items-center space-x-1 font-display">
              <span className="inline-block w-1.5 h-3 rounded bg-amber-400 mr-2" style={{ backgroundColor: activeSource.glowColor }} />
              <span className="text-zinc-900 dark:text-slate-100">{activeSource.stages[currentStageIndex]?.title}</span>
              <span className="text-xs font-mono font-medium text-zinc-500 pl-2">
                • {activeSource.stages[currentStageIndex]?.sub}
              </span>
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed font-sans font-medium">
              {activeSource.stages[currentStageIndex]?.description}
            </p>
          </div>
        )}
      </div>

      {/* Controllers and timing dials cockpit */}
      <div className="z-10 flex flex-col gap-3 p-3 rounded-xl bg-zinc-950/40 border border-zinc-800/80">
        
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          
          {/* Main button collection matrix */}
          <div className="flex items-center space-x-1.5 bg-white/5 p-1 rounded-lg border border-white/10" id="controls-panel-keys">
            
            <button
              onClick={() => {
                setIsPlaying(false);
                if (currentStageIndex > 0) {
                  setCurrentStageIndex((prev) => prev - 1);
                  setStageProgress(0);
                } else {
                  setStageProgress(0);
                }
              }}
              disabled={!activeSource}
              className="p-1.5 rounded hover:bg-white/10 text-zinc-400 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed transition-all"
              title="Previous Conversion Stage"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              disabled={!activeSource}
              className={`p-2 rounded cursor-pointer disabled:cursor-not-allowed disabled:opacity-30 transition-all ${
                isPlaying 
                  ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/25" 
                  : "bg-amber-500/15 text-amber-400 border border-amber-500/25"
              }`}
              title={isPlaying ? "Pause Timeline" : "Engage Timeline"}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            </button>

            <button
              onClick={() => {
                setIsPlaying(false);
                if (currentStageIndex < 7) {
                  setCurrentStageIndex((prev) => prev + 1);
                  setStageProgress(0);
                } else {
                  setStageProgress(100);
                }
              }}
              disabled={!activeSource}
              className="p-1.5 rounded hover:bg-white/10 text-zinc-400 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed transition-all"
              title="Next Conversion Stage"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                setCurrentStageIndex(0);
                setStageProgress(0);
                setIsPlaying(true);
              }}
              disabled={!activeSource}
              className="p-1.5 rounded hover:bg-white/10 text-zinc-400 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed transition-all"
              title="Restart Sequence"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Speed settings selections */}
          <div className="flex items-center space-x-1.5 bg-white/5 p-1 rounded-lg border border-white/10">
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider pl-1.5 font-mono">RATE:</span>
            {[0.5, 1, 1.5, 2].map((speed) => (
              <button
                key={speed}
                onClick={() => setPlaybackSpeed(speed)}
                className={`px-2.5 py-1 rounded text-[10px] font-black font-mono transition-all cursor-pointer ${
                  playbackSpeed === speed
                    ? "bg-white/20 text-white font-extrabold"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>

          {/* Conversion indicators */}
          {activeSource && (
            <div className="font-mono text-[11px] font-black tracking-tight text-slate-300">
              {isBulbOn ? (
                <span className="text-emerald-400 animate-pulse flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 fill-emerald-400" />
                  STABLE LUMENS (100%)
                </span>
              ) : (
                <span style={{ color: activeSource.glowColor }}>
                  CONVERTING: {Math.round((currentStageIndex / 7) * 100)}%
                </span>
              )}
            </div>
          )}

        </div>

        {/* Long range progress pipeline bar */}
        <div className="relative w-full">
          <div className="w-full bg-zinc-800/80 h-3 rounded overflow-hidden p-0.5 border border-zinc-700/30">
            {activeSource && (
              <div 
                className="h-full rounded transition-all duration-100 ease-out"
                style={{
                  width: `${((currentStageIndex * 100) + stageProgress) / 8}%`,
                  background: `linear-gradient(to right, ${activeSource.glowColor.replace("0.8", "0.4")}, ${activeSource.glowColor})`
                }}
              />
            )}
          </div>
          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500 mt-1">
            <span>POTENTIAL (0%)</span>
            <span>KINETIC STEP</span>
            <span>TRANSMISSION</span>
            <span>LUMENS OUT (100%)</span>
          </div>
        </div>

      </div>

    </div>
  );
}
