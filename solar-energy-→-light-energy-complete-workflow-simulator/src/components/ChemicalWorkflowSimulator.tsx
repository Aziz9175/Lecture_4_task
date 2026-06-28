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
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Web Audio sound synthesizer for redox chemical interactions
const playChemicalChime = (freq: number, type: OscillatorType, duration: number, isMuted: boolean, gainVal = 0.08) => {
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
  getTargetStatVal: (progress: number, rxnSpeed: number, chargeLeft: number, tempVal: number) => number | string;
}

const CHEMICAL_STAGES: SimulatorStage[] = [
  {
    id: 1,
    title: "Chemical Storage",
    sub: "Static Electrochemical Potential",
    icon: "🔋",
    energyType: "Gibbs Free Energy Bond State",
    efficiency: "100%",
    description: "The chemical energy remains safely locked within the dual-chamber battery. The Zinc anode (red/orange) and Copper cathode (blue) exist in distinct electrolyte solutions, maintaining maximum electric potential difference before the circuit closes.",
    glowColor: "rgba(34, 197, 94, 0.95)", // Green glow representing full potential energy
    accentClass: "border-green-500 bg-green-950/20 text-green-400",
    statName: "Gibbs Free Potential Difference",
    statUnit: "Volts (V/Cell)",
    getTargetStatVal: (p, speed, charge, temp) => {
      const base = 1.10 * (charge / 100);
      const thermalLoss = (temp - 25) * 0.0004; // slight Nernst temp influence
      return Math.max(0, base + thermalLoss).toFixed(3);
    }
  },
  {
    id: 2,
    title: "Redox Chemical Reaction Begins",
    sub: "Spontaneous Electron Liberation",
    icon: "🧪",
    energyType: "Free Chemical Transition Energy",
    efficiency: "98%",
    description: "The moment the path completes, oxidation kicks off at the local Zinc anode. Metal Zinc atoms lose electrons, dissolving as Zn²⁺ ions in solution. Simultaneously, reduction begins at the Copper cathode where copper ions prepare to capture arriving electrons.",
    glowColor: "rgba(234, 179, 8, 0.95)", // Gold/Yellow representing chemical reaction activation
    accentClass: "border-yellow-500 bg-yellow-950/20 text-yellow-400",
    statName: "Anodic Oxidation Rate",
    statUnit: "mol/s·m² (Redox activity)",
    getTargetStatVal: (p, speed, charge, temp) => {
      if (charge <= 0) return "0.000";
      const rate = 0.038 * (speed / 100) * (temp / 25);
      return rate.toFixed(4);
    }
  },
  {
    id: 3,
    title: "Active Ion Migration",
    sub: "Closed-Loop Electrolyte Drift",
    icon: "🔄",
    energyType: "Kinetic Hydrated Solution Flux",
    efficiency: "94%",
    description: "To prevent rapid electrical choke (polarization), physical ions migrate across the salt-bridge separator. Negative anions (SO₄²⁻) swim toward the anode compartment while positive cations zip toward the cathode pool, maintaining perfect osmotic neutrality.",
    glowColor: "rgba(249, 115, 22, 0.95)", // Warm orange mapping ion exchange
    accentClass: "border-orange-500 bg-orange-950/20 text-orange-400",
    statName: "Ionic Transport Velocity",
    statUnit: "µm/s (Electrolyte drift)",
    getTargetStatVal: (p, speed, charge, temp) => {
      if (charge <= 0) return "0.0";
      const drift = 9.8 * (speed / 100) * (temp / 25) * (1 + (p / 250));
      return drift.toFixed(1);
    }
  },
  {
    id: 4,
    title: "Electron Generation",
    sub: "Electromotive Excitation",
    icon: "⚛️",
    energyType: "Electromotive Force (EMF) Pressure",
    efficiency: "99%",
    description: "Freed oxidation electrons stack up on the zinc anode conductive surface, building an active negative charge surplus with extreme electronic field density. They begin forcing their way up towards the terminal terminal.",
    glowColor: "rgba(59, 130, 246, 0.95)", // Blue electron spark theme
    accentClass: "border-blue-500 bg-blue-950/20 text-blue-400",
    statName: "Terminal Electron Concentration",
    statUnit: "e⁻/µm² (Surface charge density)",
    getTargetStatVal: (p, speed, charge, temp) => {
      if (charge <= 0) return "0.0";
      const conc = 350 * (charge / 100) * (speed / 100) * (1 + Math.sin(p * 0.1) * 0.05);
      return Math.round(conc);
    }
  },
  {
    id: 5,
    title: "Conductor Electron Wire Flow",
    sub: "Free Carrier Drift Velocity",
    icon: "〰️",
    energyType: "Kinetic Electric Current Flow",
    efficiency: "96%",
    description: "Electrons escape the anode plate and travel into the external loop. They leap between high-conduction copper lattice points. Despite slow individual drift velocity, the electromagnetic energy wave travels near lightspeed (300,000 km/s) through the wire guide.",
    glowColor: "rgba(6, 182, 212, 0.95)", // Cyan fast conduit
    accentClass: "border-cyan-500 bg-cyan-950/20 text-cyan-400",
    statName: "Drift Electrical Current Strength",
    statUnit: "Amperes (A = C/s)",
    getTargetStatVal: (p, speed, charge, temp) => {
      if (charge <= 0) return "0.000";
      const current = 1.45 * (speed / 100) * (temp / 25) * (charge / 100);
      return current.toFixed(3);
    }
  },
  {
    id: 6,
    title: "Closed Circuit Switch Hub",
    sub: "Unbroken Path Completion",
    icon: "🔌",
    energyType: "Continuous Circuit Wave Potential",
    efficiency: "100%",
    description: "With the key knife-switch set closed, the conductive gap vanishes. Electrons flow continuously without resistance-induced bottleneck, keeping the electrochemical loop entirely stable and closed.",
    glowColor: "rgba(168, 85, 247, 0.95)", // Purple path confirmation
    accentClass: "border-purple-500 bg-purple-950/20 text-purple-400",
    statName: "Path Contact Continuity",
    statUnit: "status",
    getTargetStatVal: (p, speed, charge) => (charge > 0 ? "STABLE / UNBROKEN" : "OFF / DISCHARGED")
  },
  {
    id: 7,
    title: "Electrical Energy Delivery",
    sub: "Filament/LED Collision Transfer",
    icon: "🎯",
    energyType: "Electromagnetic Potential Drop Work",
    efficiency: "99%",
    description: "Electrons reach the LED bulb lead pins on the right. Colliding with the localized semiconductor atoms, they dump their chemical-driven mechanical energy, shifting electron energy states downward and releasing packets of light.",
    glowColor: "rgba(244, 63, 94, 0.95)", // Rose energy dumping trace
    accentClass: "border-rose-500 bg-rose-950/20 text-rose-400",
    statName: "Luminous Energy Transferred Rate",
    statUnit: "Milliwatts (mW / Joule-seconds)",
    getTargetStatVal: (p, speed, charge, temp) => {
      if (charge <= 0) return "0.00";
      const pow = 480 * (speed / 100) * (temp / 25) * (charge / 100);
      return pow.toFixed(2);
    }
  },
  {
    id: 8,
    title: "Battery Active Discharge",
    sub: "Nernst Reactant Depletion",
    icon: "📉",
    energyType: "Dynamic Concentration Shift Voltage",
    efficiency: "100%",
    description: "As energy flows into light, the chemical composition of the cell changes. Pure reactants run thin, oxidation and reduction drop, and the charge meter decreases, illustrating chemical energy consumption.",
    glowColor: "rgba(239, 68, 68, 0.95)", // Red discharge alarm
    accentClass: "border-red-500 bg-red-950/24 text-red-400",
    statName: "Active Battery Charge Level",
    statUnit: "% Capacity",
    getTargetStatVal: (p, speed, charge) => `${Math.round(charge)}% SOC`
  }
];

export default function ChemicalWorkflowSimulator() {
  const [activeStageId, setActiveStageId] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.5);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [stageProgress, setStageProgress] = useState<number>(0);

  // STEM Adjustable Lab Parameters
  const [reactionSpeed, setReactionSpeed] = useState<number>(100); // 10% - 150%
  const [electrolyteTemp, setElectrolyteTemp] = useState<number>(25); // 0°C - 50°C
  const [stateOfCharge, setStateOfCharge] = useState<number>(90); // 0% - 100% capacity
  const [showParticleLables, setShowParticleLabels] = useState<boolean>(true);

  // Redox Quiz Panel States
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastTimeRef = useRef<number>(0);

  // Particle cache pools to simulate fluid microchemistry
  const positiveIons = useRef<{ x: number; y: number; vx: number; vy: number; label: string; charge: string; size: number }[]>([]);
  const negativeIons = useRef<{ x: number; y: number; vx: number; vy: number; label: string; charge: string; size: number }[]>([]);
  const electronsWire = useRef<{ x: number; y: number; progress: number; speed: number; id: number }[]>([]);
  const redoxCracks = useRef<{ x: number; y: number; length: number; color: string; speed: number }[]>([]);
  const reactionBubbles = useRef<{ x: number; y: number; vy: number; r: number; alpha: number }[]>([]);

  const activeStage = CHEMICAL_STAGES.find((s) => s.id === activeStageId) || CHEMICAL_STAGES[0];

  // Redox quiz questions
  const REDOX_QUIZ = [
    {
      q: "Which specific half-reaction represents the chemistry occurring at the battery's active Zinc Anode?",
      a: [
        "Zn²⁺ + 2e⁻ → Zn (Reduction of ions into plating)",
        "Zn → Zn²⁺ + 2e⁻ (Oxidation of solid zinc metal, releasing electrons)",
        "Cu²⁺ + 2e⁻ → Cu (Reduction of copper ions into solid metal)",
        "H₂O + e⁻ → OH⁻ + H (Water electrolysis and localized gas formation)"
      ],
      correct: 1,
      exp: "Oxidation occurs at the anode! Here, solid Zinc atoms release 2 electrons into the conductor wire, becoming soluble Zn²⁺ ions that drift into the electrolyte solution."
    },
    {
      q: "What is the primary scientific purpose of the electrolyte salt bridge in the electrochemical cell?",
      a: [
        "To transport high-speed electrons directly between the electrodes",
        "To block all chemistry to prevent corrosion of metal components",
        "To allow ion migration (anions/cations) and maintain electrical neutrality",
        "To filter out large wood chips and carbon ash from the combustion chamber"
      ],
      correct: 2,
      exp: "Without ion migration to balance charges, positive charge would build up at the anode and negative charge at the cathode, instantly stopping electron flow (polarization)."
    },
    {
      q: "How does raising the electrolyte temperature affect battery voltage and current according to Nernst principles?",
      a: [
        "Voltage and current drop immediately to zero as battery boils",
        "Current remains the same because wire resistance controls all electrons",
        "Temp has no impact on chemical reaction kinetics or ion velocities",
        "Current increases due to accelerated ionic drift velocity and higher redox kinetics"
      ],
      correct: 3,
      exp: "Higher temperature lowers electrolyte viscosity and increases kinetic movement, allowing ions to drift faster across the bridge, resulting in higher current output."
    }
  ];

  // Toggle active stage chime triggers
  useEffect(() => {
    if (activeStageId === 1) {
      playChemicalChime(262, "sine", 0.35, isMuted, 0.08); // high potential chime
    } else if (activeStageId === 2) {
      playChemicalChime(330, "triangle", 0.25, isMuted, 0.07); // chemical reaction start
    } else if (activeStageId === 3) {
      playChemicalChime(392, "sine", 0.4, isMuted, 0.06); // fluid ion drift humming
    } else if (activeStageId === 5) {
      playChemicalChime(523, "sine", 0.2, isMuted, 0.05); // high speed electron pulse
    } else if (activeStageId === 8) {
      playChemicalChime(196, "sine", 0.5, isMuted, 0.1); // low-battery warning tone
    } else {
      playChemicalChime(440, "sine", 0.15, isMuted, 0.04);
    }
  }, [activeStageId]);

  // Main Canvas animation logic (updates chemistry details & Point light bulb physics)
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

    // Populate initial ion particles for drift
    if (positiveIons.current.length === 0) {
      for (let i = 0; i < 18; i++) {
        positiveIons.current.push({
          x: 0.12 + Math.random() * 0.18, // dispersed around anode/cathode compartments
          y: 0.4 + Math.random() * 0.4,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          label: "Zn²⁺",
          charge: "++",
          size: 4.5
        });
        negativeIons.current.push({
          x: 0.12 + Math.random() * 0.18,
          y: 0.4 + Math.random() * 0.4,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          label: "SO₄²⁻",
          charge: "--",
          size: 5.5
        });
      }
    }

    // Populate electrons moving along path
    if (electronsWire.current.length === 0) {
      for (let i = 0; i < 24; i++) {
        electronsWire.current.push({
          x: 0,
          y: 0,
          progress: i / 24, // split uniformly along linear wire circuit length
          speed: 0.005 + Math.random() * 0.001,
          id: i
        });
      }
    }

    // Reaction bubbling triggers
    for (let i = 0; i < 15; i++) {
      reactionBubbles.current.push({
        x: Math.random(),
        y: Math.random(),
        vy: 0.2 + Math.random() * 0.4,
        r: 1 + Math.random() * 2,
        alpha: 0.2 + Math.random() * 0.5
      });
    }

    const animate = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const elapsed = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      const cw = canvas.width / (window.devicePixelRatio || 1);
      const ch = 400; // static logical height

      // Deep dark sci-fi charcoal black slate with soft blue overlay
      ctx.fillStyle = "rgba(7, 9, 15, 0.4)";
      ctx.fillRect(0, 0, cw, ch);

      const speedMultiplier = playbackSpeed * 0.6;
      const rxnFactor = reactionSpeed / 100;
      const isDischarged = stateOfCharge <= 0;

      // Automatically tick progress
      if (isPlaying) {
        setStageProgress((prev) => {
          // speed depends on reaction velocity! If discharged, timeline slows to a halt
          const tick = 0.23 * speedMultiplier * (isDischarged ? 0.02 : rxnFactor);
          const next = prev + tick;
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

        // Deplete charge slowly if simulating active flow (Stage 8)
        if (activeStageId >= 2 && !isDischarged) {
          setStateOfCharge((prev) => {
            const decay = 0.015 * rxnFactor * speedMultiplier;
            return Math.max(0, prev - decay);
          });
        }
      }

      // --- LAYOUT COORDINATES FOR CORE OBJECTS ---
      // LEFT COMPARTMENT: The Transparent Battery Cell
      const battW = cw * 0.24;
      const battH = ch * 0.55;
      const battX = cw * 0.05;
      const battY = ch * 0.28;
      const battHalfW = battW / 2;

      // ANODE (Left chamber inside battery)
      const anodePltX = battX + battHalfW * 0.4;
      const anodePltY = battY + 15;
      const anodePltW = 12;
      const anodePltH = battH - 30;

      // CATHODE (Right chamber inside battery)
      const cathodePltX = battX + battHalfW + battHalfW * 0.4;
      const cathodePltY = battY + 15;
      const cathodePltW = 12;
      const cathodePltH = battH - 30;

      // RIGHT COMPARTMENT: Realistic Point Light Bulb
      const bulbX = cw * 0.90;
      const bulbY = ch * 0.5;

      // CENTER COMPARTMENT: Circuit Wires & Knife Switch Controls
      // Circuit path flows:
      // Negative terminal (top of Anode) -> up to wire line -> right to Switch -> right to light bulb input -> back along bottom wire to Cathode.
      const wireTopY = ch * 0.16;
      const terminalAnodeX = anodePltX + anodePltW / 2;
      const terminalCathodeX = cathodePltX + cathodePltW / 2;
      const switchX = cw * 0.45;

      // --- POINT-LIGHT EMISSIONS OVERLAY (BULB ILLUMINATING ENVIRONMENT) ---
      // Real point light rendering based on battery discharge state & active step factor
      if (activeStageId >= 4 && !isDischarged) {
        ctx.save();
        // Brightness scaled by stage activation and Lab sliders
        let stageDim = 0.1;
        if (activeStageId === 4) stageDim = 0.3 * (stageProgress / 100);
        else if (activeStageId === 5) stageDim = 0.5;
        else if (activeStageId === 6) stageDim = 0.72;
        else if (activeStageId >= 7) stageDim = 1.0;

        const energyIntensity = stageDim * (stateOfCharge / 100) * rxnFactor;
        const beamCap = 580;

        const pointLightGrad = ctx.createRadialGradient(
          bulbX, bulbY - 15, 2,
          bulbX, bulbY - 15, beamCap
        );
        // Realistic golden amber with tiny soft green elements representing battery output
        pointLightGrad.addColorStop(0, `rgba(254, 240, 138, ${0.46 * energyIntensity})`);
        pointLightGrad.addColorStop(0.2, `rgba(234, 179, 8, ${0.28 * energyIntensity})`);
        pointLightGrad.addColorStop(0.55, `rgba(168, 85, 247, ${0.07 * energyIntensity})`); // violet dispersion
        pointLightGrad.addColorStop(1, "rgba(7, 9, 15, 0)");

        ctx.fillStyle = pointLightGrad;
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
      }


      // --- DRAW STAGE 1 & 2: Transparent Electrochemical Battery Cell & Fluid ---
      ctx.save();
      // Compartment liquid background
      ctx.fillStyle = "rgba(10, 20, 30, 0.45)";
      ctx.fillRect(battX, battY, battW, battH);

      // Draw aqueous electrolyte liquid fill waves
      const waterY = battY + 20;
      const waterH = battH - 20;
      ctx.fillStyle = activeStageId >= 3 ? "rgba(14, 165, 233, 0.18)" : "rgba(100, 116, 139, 0.12)";
      ctx.fillRect(battX + 2, waterY, battW - 4, waterH - 2);

      // Midpoint separator membrane (Salt Bridge)
      ctx.strokeStyle = activeStageId >= 3 ? "rgba(244, 63, 94, 0.72)" : "rgba(148, 163, 184, 0.3)";
      ctx.lineWidth = 4.0;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(battX + battHalfW, battY + 4);
      ctx.lineTo(battX + battHalfW, battY + battH - 4);
      ctx.stroke();
      ctx.setLineDash([]);

      // Ion drift animation logic (Stage 3 physics)
      // Cations (Zn²⁺) drift right through membrane towards cathode, anions (SO₄²⁻) drift left
      const driftSpeedVal = 0.8 * rxnFactor * (electrolyteTemp / 25) * speedMultiplier;

      // Positive Ions Zn²⁺
      for (let p of positiveIons.current) {
        if (isPlaying && activeStageId >= 3 && !isDischarged) {
          p.x += (0.003 + Math.random() * 0.002) * driftSpeedVal;
          p.y += (Math.random() - 0.5) * 0.008;
          // boundaries to bounce off electrodes
          if (p.x * cw > battX + battW - 20) {
            p.x = 0.12 + Math.random() * 0.08; // reset back anode side
          }
        }
        const pxCoords = battX + p.x * battW;
        const pyCoords = battY + p.y * battH;

        ctx.fillStyle = activeStageId >= 3 ? "rgba(34, 197, 94, 0.85)" : "rgba(148, 163, 184, 0.5)";
        ctx.beginPath();
        ctx.arc(pxCoords, pyCoords, p.size, 0, Math.PI * 2);
        ctx.fill();

        if (showParticleLables) {
          ctx.font = "8px font-mono, monospace";
          ctx.fillStyle = "#ffffff";
          ctx.fillText("+", pxCoords - 3, pyCoords + 3);
        }
      }

      // Negative Ions SO₄²⁻
      for (let n of negativeIons.current) {
        if (isPlaying && activeStageId >= 3 && !isDischarged) {
          n.x -= (0.003 + Math.random() * 0.002) * driftSpeedVal;
          n.y += (Math.random() - 0.5) * 0.008;
          if (n.x * cw < battX + 15) {
            n.x = 0.16 + Math.random() * 0.08; // reset back cathode side
          }
        }
        const nxCoords = battX + n.x * battW;
        const nyCoords = battY + n.y * battH;

        ctx.fillStyle = activeStageId >= 3 ? "rgba(239, 68, 68, 0.75)" : "rgba(148, 163, 184, 0.4)";
        ctx.beginPath();
        ctx.arc(nxCoords, nyCoords, n.size, 0, Math.PI * 2);
        ctx.fill();

        if (showParticleLables) {
          ctx.font = "8px font-mono, monospace";
          ctx.fillStyle = "#ffffff";
          ctx.fillText("-", nxCoords - 2, nyCoords + 3);
        }
      }

      // Microchemical reaction bubbling (visual feedback of chemical activity inside electrolyte)
      if (activeStageId >= 2 && !isDischarged) {
        ctx.fillStyle = "rgba(224, 242, 254, 0.5)";
        for (let b of reactionBubbles.current) {
          b.y -= b.vy * rxnFactor * speedMultiplier;
          if (b.y < 0) {
            b.y = 1.0;
            b.x = Math.random();
          }
          const bx = battX + b.x * battW;
          const by = waterY + b.y * waterH;
          ctx.beginPath();
          ctx.arc(bx, by, b.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw Anode plate (Zinc - RED/ORANGE block)
      ctx.fillStyle = activeStageId >= 2 ? "rgba(180, 83, 9, 0.9)" : "rgba(115, 115, 115, 0.8)";
      if (activeStageId >= 8) {
        // Show solid Zinc plate decaying/shrinking as battery discharges
        const plateWeight = Math.max(4, anodePltW * (stateOfCharge / 100));
        ctx.fillRect(anodePltX + (anodePltW - plateWeight) / 2, anodePltY, plateWeight, anodePltH);
      } else {
        ctx.fillRect(anodePltX, anodePltY, anodePltW, anodePltH);
      }
      ctx.strokeStyle = "rgba(249, 115, 22, 0.5)";
      ctx.strokeRect(anodePltX, anodePltY, anodePltW, anodePltH);

      // Draw Cathode plate (Copper - COPPER BLUE block)
      ctx.fillStyle = activeStageId >= 2 ? "rgba(30, 64, 175, 0.95)" : "rgba(82, 82, 82, 0.85)";
      ctx.fillRect(cathodePltX, cathodePltY, cathodePltW, cathodePltH);
      ctx.strokeStyle = "rgba(59, 130, 246, 0.5)";
      ctx.strokeRect(cathodePltX, cathodePltY, cathodePltW, cathodePltH);

      // Labels inside compartments
      ctx.font = "bold 9px font-mono, monospace";
      ctx.fillStyle = "rgba(249, 115, 22, 0.9)";
      ctx.fillText("ANODE (-)", anodePltX - 18, anodePltY - 5);
      ctx.fillStyle = "rgba(59, 130, 246, 0.9)";
      ctx.fillText("CATHODE (+)", cathodePltX - 16, cathodePltY - 5);

      // Battery Outer Glass Casing
      ctx.strokeStyle = activeStageId === 1 ? "rgba(34, 197, 94, 0.92)" : "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = 2.4;
      ctx.strokeRect(battX, battY, battW, battH);

      // Solid glass battery top contacts representation
      ctx.fillStyle = "rgba(71, 85, 105, 1)";
      ctx.fillRect(terminalAnodeX - 5, battY - 6, 10, 6);
      ctx.fillRect(terminalCathodeX - 5, battY - 6, 10, 6);
      ctx.restore();


      // --- DRAW STAGE 4 & 5: Circuit Wiring & Electron Flow Particles ---
      ctx.save();
      ctx.strokeStyle = "rgba(100, 116, 139, 0.8)";
      ctx.lineWidth = 1.8;

      // Define circuit wire path points:
      // Anode Terminal -> up -> right -> Switch -> right -> Bulb input
      // Bulb output -> bottom wire -> Cathode Terminal
      const p1 = { x: terminalAnodeX, y: battY - 4 };
      const p2 = { x: terminalAnodeX, y: wireTopY };
      const p3 = { x: switchX, y: wireTopY };
      const p4 = { x: bulbX - 16, y: wireTopY };
      const p5 = { x: bulbX - 16, y: bulbY - 14 };

      const p6 = { x: bulbX + 16, y: bulbY - 14 };
      const p7 = { x: bulbX + 16, y: ch * 0.82 };
      const p8 = { x: terminalCathodeX, y: ch * 0.82 };
      const p9 = { x: terminalCathodeX, y: battY - 4 };

      // Top electrical circuit conduit
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.stroke();

      // Top post-switch loop
      ctx.beginPath();
      ctx.moveTo(p3.x + 18, wireTopY); // space for physical switch gap
      ctx.lineTo(p4.x, p4.y);
      ctx.lineTo(p5.x, p5.y);
      ctx.stroke();

      // Bottom return loop
      ctx.beginPath();
      ctx.moveTo(p6.x, p6.y);
      ctx.lineTo(p7.x, p7.y);
      ctx.lineTo(p8.x, p8.y);
      ctx.lineTo(p9.x, p9.y);
      ctx.stroke();

      // Stage 6 Switch animation
      const switchClosed = activeStageId >= 6;
      ctx.strokeStyle = switchClosed ? "rgba(168, 85, 247, 0.95)" : "rgba(239, 68, 68, 0.95)";
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(p3.x, wireTopY);
      if (switchClosed) {
        // Knife switch connects bridging gap directly
        ctx.lineTo(p3.x + 18, wireTopY);
      } else {
        // Angle open diagonally
        ctx.lineTo(p3.x + 12, wireTopY - 12);
      }
      ctx.stroke();

      // Switch contact nodes
      ctx.fillStyle = "rgba(255, 255, 255, 1)";
      ctx.beginPath();
      ctx.arc(p3.x, wireTopY, 3, 0, Math.PI * 2);
      ctx.arc(p3.x + 18, wireTopY, 3, 0, Math.PI * 2);
      ctx.fill();

      // Scrolling flow of blue electrons (Stage 4, 5, 6 action)
      if (activeStageId >= 4 && !isDischarged) {
        const flowLimit = switchClosed ? 1.0 : 0.0; // blocked if switch is open
        const speedVal = 0.006 * rxnFactor * speedMultiplier;

        // Draw electrons along wire path segments
        for (let e of electronsWire.current) {
          if (isPlaying) {
            e.progress += speedVal;
            if (e.progress > 1.0) e.progress = 0;
          }

          // Calculate visual x,y based on segmented percentage path
          let ex = 0;
          let ey = 0;

          const seg = e.progress;
          // Segment 1: Anode up (0% to 15%)
          if (seg < 0.15) {
            const f = seg / 0.15;
            ex = p1.x;
            ey = p1.y + f * (p2.y - p1.y);
          }
          // Segment 2: to Switch input (15% to 35%)
          else if (seg < 0.35) {
            const f = (seg - 0.15) / 0.2;
            ex = p2.x + f * (p3.x - p2.x);
            ey = p2.y;
          }
          // Segment 3: across Switch gap to bulb input (35% to 60%)
          else if (seg < 0.60) {
            if (!switchClosed && seg > 0.35) {
              // block progression beyond switch node! They accumulate at terminal input
              ex = p3.x;
              ey = wireTopY;
            } else {
              const f = (seg - 0.35) / 0.25;
              ex = p3.x + f * (p4.x - p3.x);
              ey = p2.y;
            }
          }
          // Segment 4: down into bulb input (60% to 70%)
          else if (seg < 0.70) {
            const f = (seg - 0.60) / 0.1;
            ex = p4.x;
            ey = p4.y + f * (p5.y - p4.y);
          }
          // Segment 5: down return line to p7 (70% to 85%)
          else if (seg < 0.85) {
            const f = (seg - 0.70) / 0.15;
            ex = p6.x;
            ey = p6.y + f * (p7.y - p6.y);
          }
          // Segment 6: across bottom wire return (85% to 100%)
          else {
            const f = (seg - 0.85) / 0.15;
            ex = p7.x + f * (p8.x - p7.x);
            ey = p7.y;
          }

          ctx.fillStyle = activeStageId >= 5 ? "rgba(56, 189, 248, 0.95)" : "rgba(100, 116, 139, 0.5)";
          ctx.beginPath();
          ctx.arc(ex, ey, 2.5, 0, Math.PI * 2);
          ctx.fill();

          // Sparkle halo surrounding electrons at stage 5!
          if (activeStageId === 5 && Math.sin(timestamp * 0.05 + e.id) > 0.7) {
            ctx.strokeStyle = "rgba(56, 189, 248, 0.36)";
            ctx.lineWidth = 1.0;
            ctx.beginPath();
            ctx.arc(ex, ey, 5.5, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }
      ctx.restore();


      // --- DRAW FINAL STAGE: LIGHT BULB INTEGRATION ---
      ctx.save();
      ctx.translate(bulbX, bulbY);

      // Glass body outline
      ctx.strokeStyle = activeStageId >= 7 && !isDischarged ? "rgba(253, 224, 71, 0.94)" : "rgba(100, 116, 139, 0.4)";
      ctx.lineWidth = 2.0;

      // Draw glass bulb geometry shape
      ctx.beginPath();
      ctx.moveTo(-8, 14);
      ctx.bezierCurveTo(-24, 0, -24, -28, 0, -32);
      ctx.bezierCurveTo(24, -28, 24, 0, 8, 14);
      ctx.closePath();
      ctx.stroke();

      // Metal base cap threads
      ctx.fillStyle = activeStageId >= 7 ? "rgba(212, 163, 115, 0.9)" : "rgba(100, 116, 139, 0.8)";
      ctx.fillRect(-11, 14, 22, 10);
      ctx.fillStyle = "rgba(50, 50, 50, 1)";
      ctx.fillRect(-8, 24, 16, 3);
      ctx.strokeStyle = "rgba(7, 9, 15, 0.4)";
      ctx.strokeRect(-11, 14, 22, 10);

      // Internal support wires
      ctx.strokeStyle = activeStageId >= 7 && !isDischarged ? "rgba(251, 146, 60, 0.8)" : "rgba(148, 163, 184, 0.4)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-4, 14); ctx.lineTo(-4, -10);
      ctx.moveTo(4, 14); ctx.lineTo(4, -10);
      ctx.stroke();

      // Direct semiconductor LED active emitter bead (no laser rays or unphysical beams)
      if (activeStageId >= 4 && !isDischarged) {
        let brightnessPercent = 0.1;
        if (activeStageId === 4) brightnessPercent = 0.25 * (stageProgress / 100);
        else if (activeStageId === 5) brightnessPercent = 0.48;
        else if (activeStageId === 6) brightnessPercent = 0.7;
        else if (activeStageId >= 7) brightnessPercent = 1.0;

        const scaledOutput = brightnessPercent * (stateOfCharge / 100) * rxnFactor;

        // Solid physical emission core (highly realistic light source)
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, -11, 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Localized soft halo bloom reflecting real Point Light behaviour
        const microGlow = ctx.createRadialGradient(0, -11, 1, 0, -11, 24 * scaledOutput);
        microGlow.addColorStop(0, `rgba(253, 224, 71, ${0.82 * scaledOutput})`);
        microGlow.addColorStop(0.5, `rgba(249, 115, 22, ${0.35 * scaledOutput})`);
        microGlow.addColorStop(1, "rgba(7, 9, 15, 0)");
        ctx.fillStyle = microGlow;
        ctx.beginPath();
        ctx.arc(0, -11, 24 * scaledOutput, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Darkened diode
        ctx.fillStyle = "rgba(148, 163, 184, 0.7)";
        ctx.beginPath();
        ctx.arc(0, -11, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();


      // --- OVERLAY DASHED HIGHLIGHT OUTLINE BOXES FOR TIMELINE TRACKING ---
      ctx.save();
      const drawStageHighlight = (id: number, rx: number, ry: number, rw: number, rh: number, color: string) => {
        if (activeStageId === id) {
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.8;
          ctx.setLineDash([4, 4]);

          ctx.shadowBlur = 6;
          ctx.shadowColor = color;
          ctx.strokeRect(rx, ry, rw, rh);
          ctx.shadowBlur = 0;
          ctx.setLineDash([]);

          ctx.fillStyle = color;
          ctx.font = "bold 8.5px font-mono, monospace";
          ctx.fillText(`STAGE ${id}: ACTIVE WORKFLOW`, rx + 4, ry - 6);
        }
      };

      // Draw dashed visual trackers on compartments
      drawStageHighlight(1, battX - 3, battY - 20, battW + 6, battH + 26, "rgba(34, 197, 94, 0.95)");
      drawStageHighlight(2, anodePltX - 6, anodePltY - 12, anodePltW + 12, anodePltH + 18, "rgba(234, 179, 8, 0.95)");
      drawStageHighlight(3, battX + battHalfW - 14, battY + 12, 28, battH - 24, "rgba(249, 115, 22, 0.95)");
      drawStageHighlight(4, terminalAnodeX - 12, battY - 12, 24, 25, "rgba(59, 130, 246, 0.95)");
      drawStageHighlight(5, terminalAnodeX + 15, wireTopY - 10, switchX - terminalAnodeX - 15, 20, "rgba(6, 182, 212, 0.95)");
      drawStageHighlight(6, switchX - 8, wireTopY - 18, 34, 30, "rgba(168, 85, 247, 0.95)");
      drawStageHighlight(7, bulbX - 34, bulbY - 42, 68, 74, "rgba(244, 63, 94, 0.95)");
      drawStageHighlight(8, battX + 10, battY + battH - 22, battW - 20, 16, "rgba(239, 68, 68, 0.95)");
      ctx.restore();


      // --- RENDER REAL-TIME DIAGNOSTICS STAT OVERLAY PANEL ---
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(15, 15, 220, 60);
      ctx.strokeStyle = isDischarged ? "rgba(239, 68, 68, 0.45)" : "rgba(34, 197, 94, 0.4)";
      ctx.lineWidth = 1.0;
      ctx.strokeRect(15, 15, 220, 60);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9px font-mono, monospace";
      ctx.fillText("OXIDATION-REDUCTION MONITOR", 22, 28);

      ctx.fillStyle = "rgba(71, 85, 105, 1)";
      ctx.fillRect(22, 34, 206, 6);

      // Chemical potential progression bar
      ctx.fillStyle = isDischarged ? "#ef4444" : "#10b981";
      ctx.fillRect(22, 34, 206 * (stateOfCharge / 100), 6);

      ctx.font = "8px font-mono, monospace";
      ctx.fillStyle = "rgba(148, 163, 184, 1)";
      ctx.fillText(`SOC: ${Math.round(stateOfCharge)}%`, 22, 54);
      ctx.fillText(`TEMP: ${electrolyteTemp}°C`, 85, 54);
      ctx.fillText(`REACTION: ${reactionSpeed}%`, 150, 54);
      ctx.restore();

      // Request next frame
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [isPlaying, playbackSpeed, activeStageId, stageProgress, reactionSpeed, electrolyteTemp, stateOfCharge, isLooping, showParticleLables]);

  const handleNextStage = () => {
    setActiveStageId((prev) => {
      const next = prev < 8 ? prev + 1 : 1;
      setStageProgress(0);
      return next;
    });
  };

  const handlePrevStage = () => {
    setActiveStageId((prev) => {
      const next = prev > 1 ? prev - 1 : 8;
      setStageProgress(0);
      return next;
    });
  };

  const resetCellSimulation = () => {
    setStateOfCharge(100);
    setActiveStageId(1);
    setStageProgress(0);
    setIsPlaying(true);
    setSelectedAns(null);
    setQuizSubmitted(false);
    playChemicalChime(440, "sine", 0.45, isMuted, 0.08);
  };

  const handleAnswerSubmit = (optionIndex: number) => {
    if (quizSubmitted) return;
    setSelectedAns(optionIndex);
  };

  const verifyQuizAnswer = () => {
    if (selectedAns === null) return;
    setQuizSubmitted(true);
    const correct = selectedAns === REDOX_QUIZ[quizIndex].correct;
    if (correct) {
      setQuizScore((s) => s + 10);
      playChemicalChime(587.3, "sine", 0.35, isMuted, 0.12); // happy tone
    } else {
      playChemicalChime(196, "sawtooth", 0.4, isMuted, 0.1); // error tone
    }
  };

  const handleNextQuestion = () => {
    setSelectedAns(null);
    setQuizSubmitted(false);
    setQuizIndex((prev) => (prev + 1) % REDOX_QUIZ.length);
  };

  const activeStageProgVal = Number(activeStage.getTargetStatVal(stageProgress, reactionSpeed, stateOfCharge, electrolyteTemp));

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl relative">
      
      {/* Header element within simulator frame */}
      <div className="p-5 bg-gradient-to-r from-teal-950/40 via-zinc-900 to-indigo-950/40 border-b border-zinc-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="p-1 px-2.5 rounded-lg text-[10px] font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/10">
              New STEM Module
            </div>
            <span className="text-[11px] font-mono text-zinc-400">Electrochemical cell physics</span>
          </div>
          <h1 className="text-xl font-extrabold text-white tracking-tight mt-1">
            "Chemical Energy → Light Energy" Complete Workflow
          </h1>
        </div>

        {/* Audio Mute & Reset */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2.5 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white transition cursor-pointer border border-zinc-700/60"
            title={isMuted ? "Unmute sounds" : "Mute sounds"}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={resetCellSimulation}
            className="p-2.5 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 text-white font-semibold text-xs flex items-center space-x-1.5 transition hover:brightness-110 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Cell</span>
          </button>
        </div>
      </div>

      {/* Main Screen Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
        
        {/* Left column info panels: 8 interconnected stages list */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 bg-zinc-950/70 rounded-2xl border border-zinc-800/80">
            <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center space-x-2">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              <span>Interconnected Process Stages</span>
            </h2>

            <div className="mt-3.5 space-y-2 max-h-[295px] overflow-y-auto pr-2 custom-scrollbar">
              {CHEMICAL_STAGES.map((s) => {
                const isActive = s.id === activeStageId;
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      setActiveStageId(s.id);
                      setStageProgress(0);
                    }}
                    className={`w-full text-left p-3 rounded-xl transition flex items-center justify-between border cursor-pointer ${
                      isActive 
                        ? "bg-gradient-to-r from-indigo-950/50 to-zinc-900 border-indigo-500/40 text-white" 
                        : "bg-zinc-900/40 hover:bg-zinc-800/40 border-zinc-800/50 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className={`w-6 h-6 rounded-lg text-xs flex items-center justify-center font-bold ${
                        isActive ? "bg-indigo-500 text-white font-extrabold" : "bg-zinc-800 text-zinc-500"
                      }`}>
                        {s.id}
                      </span>
                      <div>
                        <p className="text-xs font-bold leading-none">{s.title}</p>
                        <p className="text-[10px] text-zinc-500 mt-1">{s.sub}</p>
                      </div>
                    </div>
                    <span className="text-sm">{s.icon}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Core chemical efficiency info card */}
          <div className="p-4 bg-gradient-to-b from-indigo-950/20 to-zinc-950 rounded-2xl border border-zinc-800/80">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-[10px] font-mono text-zinc-500">STAGE {activeStage.id} COEFF</p>
                <p className="text-sm font-bold text-white mt-1">{activeStage.energyType}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-zinc-800 border border-zinc-700/60 text-center">
                <p className="text-[9px] font-mono text-zinc-400 font-bold leading-none">EFFICIENCY</p>
                <p className="text-xs font-extrabold text-teal-400 mt-1 leading-none">{activeStage.efficiency}</p>
              </div>
            </div>
            
            <p className="text-xs text-zinc-400 leading-relaxed mt-4 bg-zinc-900/50 p-2.5 rounded-xl border border-zinc-800/40">
              {activeStage.description}
            </p>
          </div>
        </div>

        {/* Center column simulation canvas rendering */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          
          {/* Main Drawing Canvas Container */}
          <div className="relative rounded-2xl border border-zinc-800 bg-zinc-950 overflow-hidden flex-1 min-h-[400px]">
            <canvas 
              ref={canvasRef} 
              className="w-full h-full block" 
              style={{ minHeight: "400px" }}
            />

            {/* Stage Info Watermark Labels */}
            <div className="absolute bottom-5 left-5 right-5 flex justify-between items-center pointer-events-none">
              <div className="p-2 bg-zinc-900/90 border border-zinc-800/85 rounded-xl text-[11px] text-zinc-300 backdrop-blur-md font-mono">
                🔋 <b className="text-white">Active Stage {activeStageId}/8:</b> {activeStage.title}
              </div>
              
              <div className="p-2 bg-zinc-900/90 border border-zinc-800/85 rounded-xl text-[11px] text-zinc-300 backdrop-blur-md font-mono">
                📈 <b className="text-white">{activeStage.statName}:</b> <span className="text-teal-400 font-extrabold">{activeStage.getTargetStatVal(stageProgress, reactionSpeed, stateOfCharge, electrolyteTemp)} {activeStage.statUnit}</span>
              </div>
            </div>

            {/* Flow line guide indicators overlay toggle */}
            <div className="absolute top-5 right-5 flex space-x-2">
              <button
                onClick={() => setShowParticleLabels(!showParticleLables)}
                className={`p-2 rounded-xl text-[10px] font-bold font-mono transition border cursor-pointer ${
                  showParticleLables 
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                    : "bg-zinc-800 text-zinc-400 border-zinc-700/60"
                }`}
              >
                {showParticleLables ? "Show Ions On" : "Show Ions Off"}
              </button>
            </div>
          </div>

          {/* Interactive workflow state controls bar */}
          <div className="p-4 bg-zinc-950/70 rounded-2xl border border-zinc-800/80 flex flex-wrap gap-4 items-center justify-between">
            
            {/* Timeline action items */}
            <div className="flex items-center space-x-3">
              <button
                onClick={handlePrevStage}
                className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white transition cursor-pointer"
                title="Previous sequential stage"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-3 rounded-full text-white font-black hover:scale-105 transition shadow-lg cursor-pointer ${
                  isPlaying ? "bg-amber-600 hover:bg-amber-500" : "bg-emerald-600 hover:bg-emerald-500"
                }`}
                title={isPlaying ? "Pause simulation cycle" : "Play simulation cycle"}
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
              </button>

              <button
                onClick={handleNextStage}
                className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white transition cursor-pointer"
                title="Next sequential stage"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <div className="h-6 w-[1.5px] bg-zinc-800" />

              {/* Loop toggle */}
              <button
                onClick={() => setIsLooping(!isLooping)}
                className={`text-xs px-3 py-2 rounded-lg font-mono font-bold transition border cursor-pointer ${
                  isLooping 
                    ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" 
                    : "bg-zinc-900 border-zinc-800 text-zinc-500"
                }`}
              >
                {isLooping ? "Auto-Loop: ON" : "Auto-Loop: OFF"}
              </button>
            </div>

            {/* Speed rates toggler selectors */}
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-mono text-zinc-500 font-bold uppercase">Speed:</span>
              {[0.5, 1, 2].map((s) => (
                <button
                  key={s}
                  onClick={() => setPlaybackSpeed(s)}
                  className={`text-[10px] font-mono px-2.5 py-1 rounded-md transition font-black cursor-pointer ${
                    playbackSpeed === s
                      ? "bg-indigo-500 text-white"
                      : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Lab Parameters Sliders + Science Redox interactive quiz sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6 border-t border-zinc-800/80 bg-zinc-950/20">
        
        {/* Lab controls parameters columns */}
        <div className="p-5 bg-zinc-950/70 border border-zinc-800/85 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-white tracking-wide flex items-center space-x-2">
                <Settings className="w-4 h-4 text-indigo-400" />
                <span>Electrode STEM Lab Adjustments</span>
              </h2>
              <span className="text-[10px] font-mono text-zinc-500">Live calibration variables</span>
            </div>

            {/* Slider 1: Electrode Reaction Velocity */}
            <div className="mt-5 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 flex items-center space-x-1">
                  <Gauge className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Chemical Reaction Speed (Redox Kinetics)</span>
                </span>
                <span className="font-mono text-amber-400 font-extrabold">{reactionSpeed}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="150"
                value={reactionSpeed}
                onChange={(e) => setReactionSpeed(Number(e.target.value))}
                className="w-full accent-amber-500 bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
              />
              <p className="text-[10px] text-zinc-500">
                Increases raw zinc atomic dissolution rate. Directly outputs higher electron count and maximum bulb illumination.
              </p>
            </div>

            {/* Slider 2: Electrolyte Temperature */}
            <div className="mt-5 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 flex items-center space-x-1">
                  <Thermometer className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Electrolyte Temperature</span>
                </span>
                <span className="font-mono text-emerald-400 font-extrabold">{electrolyteTemp}°C</span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                value={electrolyteTemp}
                onChange={(e) => setElectrolyteTemp(Number(e.target.value))}
                className="w-full accent-emerald-500 bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
              />
              <p className="text-[10px] text-zinc-500">
                Warms aqueous compounds to accelerate ionic drift velocity (cations & anions) through the cell Separator.
              </p>
            </div>

            {/* Slider 3: State of Charge (Discharge controller) */}
            <div className="mt-5 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 flex items-center space-x-1">
                  <Layers className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Simulated Battery Charge Status</span>
                </span>
                <span className="font-mono text-sky-400 font-extrabold">{Math.round(stateOfCharge)}% Capacity</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={stateOfCharge}
                onChange={(e) => setStateOfCharge(Number(e.target.value))}
                className="w-full accent-sky-500 bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
              />
              <p className="text-[10px] text-zinc-500">
                Calibrate real concentration levels. Solid zinc plate decays visually when empty, forcing zero point-light output.
              </p>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-zinc-800 flex justify-between items-center text-[10px] text-zinc-500 font-mono">
            <span>*Based on Daniell Cell Redox (Zn/CuS0₄)</span>
            <span>Steady flow = stable current</span>
          </div>
        </div>

        {/* Science Redox interactive quiz sections */}
        <div className="p-5 bg-zinc-950/70 border border-zinc-800/85 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
              <h2 className="text-sm font-extrabold text-white tracking-wide flex items-center space-x-2">
                <BookOpen className="w-4 h-4 text-emerald-400" />
                <span>Chemistry Concept Quiz</span>
              </h2>
              <span className="text-[10px] font-mono text-zinc-400">Score: <b className="text-emerald-400">{quizScore} pts</b></span>
            </div>

            <div className="mt-4">
              <span className="text-[10px] font-mono font-bold text-zinc-500 uppercase">Question {quizIndex + 1} of {REDOX_QUIZ.length}</span>
              <p className="text-xs font-bold text-zinc-100 mt-1 leading-relaxed">
                {REDOX_QUIZ[quizIndex].q}
              </p>

              {/* Answers block list */}
              <div className="mt-3.5 space-y-2">
                {REDOX_QUIZ[quizIndex].a.map((ans, idx) => {
                  const isSelected = selectedAns === idx;
                  const isCorrect = idx === REDOX_QUIZ[quizIndex].correct;
                  let optionClass = "bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-800/50";
                  
                  if (isSelected) {
                    optionClass = "bg-indigo-950/74 border-indigo-500 text-indigo-300";
                  }
                  if (quizSubmitted) {
                    if (isCorrect) {
                      optionClass = "bg-green-950/40 border-green-500 text-green-400 font-bold";
                    } else if (isSelected) {
                      optionClass = "bg-red-950/40 border-red-500 text-red-400";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleAnswerSubmit(idx)}
                      disabled={quizSubmitted}
                      className={`w-full text-left p-2.5 rounded-xl text-xs border transition cursor-pointer ${optionClass}`}
                    >
                      {ans}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-800 flex justify-between items-center">
            {quizSubmitted ? (
              <div className="flex-1 space-y-2">
                <div className="flex items-center space-x-2 text-[11px]">
                  {selectedAns === REDOX_QUIZ[quizIndex].correct ? (
                    <span className="text-green-400 font-bold flex items-center space-x-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Correct (+10 score!)</span>
                    </span>
                  ) : (
                    <span className="text-red-400 font-bold flex items-center space-x-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Incorrect answer</span>
                    </span>
                  )}
                  <span className="text-zinc-500">•</span>
                  <span className="text-zinc-400 text-[10px] leading-relaxed">{REDOX_QUIZ[quizIndex].exp}</span>
                </div>
                <button
                  onClick={handleNextQuestion}
                  className="w-full py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold uppercase tracking-wider transition cursor-pointer"
                >
                  Next Concept Question
                </button>
              </div>
            ) : (
              <button
                onClick={verifyQuizAnswer}
                disabled={selectedAns === null}
                className={`w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                  selectedAns === null 
                    ? "bg-zinc-800 text-zinc-500 cursor-not-allowed" 
                    : "bg-emerald-600 hover:bg-emerald-500 text-white"
                }`}
              >
                Verify Answer Selection
              </button>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
