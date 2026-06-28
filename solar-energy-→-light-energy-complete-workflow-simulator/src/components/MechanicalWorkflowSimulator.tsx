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
  Activity,
  Maximize2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Web Audio sound synthesizer for mechanical whirs and induction hums
const playMechanicalSound = (freq: number, type: OscillatorType, duration: number, isMuted: boolean, gainVal = 0.08) => {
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
  getTargetStatVal: (progress: number, crankSpeed: number, gearRatio: number, coilWindings: number) => number | string;
}

const MECHANICAL_STAGES: SimulatorStage[] = [
  {
    id: 1,
    title: "Mechanical Hand Crank",
    sub: "Manual Kinetic Input",
    icon: "💪",
    energyType: "Human Mechanical Energy",
    efficiency: "100%",
    description: "The user supplies primary torque to the hand crank system. Rotational kinetic energy is physically introduced as the handle sweeps through a complete 360° circular orbit, transferring mechanical force to the drive wheel.",
    glowColor: "rgba(16, 185, 129, 0.95)", // Green Kinetic theme
    accentClass: "border-emerald-500 bg-emerald-950/20 text-emerald-400",
    statName: "Applied Input Torque",
    statUnit: "N·m (Rotary Work)",
    getTargetStatVal: (p, speed) => {
      const base = 4.5 * (speed / 100);
      return base.toFixed(2);
    }
  },
  {
    id: 2,
    title: "Rotating Drive Shaft",
    sub: "Torsional Rigid Transmission",
    icon: "🔩",
    energyType: "Rotational Kinetic Energy",
    efficiency: "98%",
    description: "Torsional force transfers downstream through the hardened steel drive shaft. Solid mechanical coupling allows the rotation to travel through the rigid system axis with minimal friction losses.",
    glowColor: "rgba(14, 165, 233, 0.95)", // Sky Blue metal theme
    accentClass: "border-sky-500 bg-sky-950/20 text-sky-450",
    statName: "Shaft Torsional Strain",
    statUnit: "MPa (Rigid Strain)",
    getTargetStatVal: (p, speed) => {
      const strain = 14.8 * (speed / 100);
      return strain.toFixed(1);
    }
  },
  {
    id: 3,
    title: "Meshing Gear Train",
    sub: "Rotational Mechanical Amplification",
    icon: "⚙️",
    energyType: "Kinetic Angular Acceleration",
    efficiency: "94%",
    description: "Gears engage each other inside a transparent housing. A larger, higher-tooth drive gear meshes with a smaller pinion gear. This mechanical advantage alters the torque-to-speed ratio, significantly amplifying angular velocity.",
    glowColor: "rgba(139, 92, 246, 0.95)", // Purple gear theme
    accentClass: "border-purple-500 bg-purple-950/20 text-purple-400",
    statName: "Pinion Speed Multiplier",
    statUnit: "ratio (Angular Amp)",
    getTargetStatVal: (p, speed, ratio) => {
      return `1:${ratio.toFixed(1)}`;
    }
  },
  {
    id: 4,
    title: "High-Speed Dynamo Rotor",
    sub: "Electromechanical Interface",
    icon: "🌀",
    energyType: "High-RPM Rotating Torque",
    efficiency: "97%",
    description: "The accelerated rotations enter the dynamo rotor shaft. Heavy permanent neodymium magnets are mounted directly onto the rotating core assembly, spinning rapidly to generate a moving magnetomotive loop.",
    glowColor: "rgba(236, 72, 153, 0.95)", // Pink thermal mechanical theme
    accentClass: "border-pink-500 bg-pink-950/20 text-pink-400",
    statName: "Dynamo Core Axis velocity",
    statUnit: "RPM (High Speed)",
    getTargetStatVal: (p, speed, ratio) => {
      const rpm = 120 * (speed / 100) * ratio;
      return Math.round(rpm);
    }
  },
  {
    id: 5,
    title: "Magnetic Flux Induction",
    sub: "Faraday-Lenz Law Action",
    icon: "🧲",
    energyType: "Electro-Magnetic Potential Field",
    efficiency: "92%",
    description: "As mechanical rotor magnets spin past static copper coil cores, magnetic flux densities fluctuate. Faraday's law of induction takes hold: a varying magnetic field induces a continuous electromotive force (EMF).",
    glowColor: "rgba(249, 115, 22, 0.95)", // Orange field theme
    accentClass: "border-orange-500 bg-orange-950/20 text-orange-400",
    statName: "Magnetic Flux Density",
    statUnit: "Tesla (Wb/m²)",
    getTargetStatVal: (p, speed, ratio, coils) => {
      if (speed <= 0) return "0.00";
      const tesla = 1.25 * (speed / 100) * (coils / 200) * (1 + Math.sin(p * 0.1) * 0.04);
      return tesla.toFixed(2);
    }
  },
  {
    id: 6,
    title: "Induced Electron Generation",
    sub: "Valence Electron Separation",
    icon: "⚛️",
    energyType: "Conductor Terminal Potential",
    efficiency: "98%",
    description: "The electromagnetic field liberates valence electrons from static outer copper wire windings. Blue electron particles begin forming and exit the coils, initiating a flowing alternating current loop.",
    glowColor: "rgba(59, 130, 246, 0.95)", // Blue electron theme
    accentClass: "border-blue-500 bg-blue-950/20 text-blue-400",
    statName: "Induced Electromagnetic Force",
    statUnit: "Volts (AC Sine Peak)",
    getTargetStatVal: (p, speed, ratio, coils) => {
      if (speed <= 0) return "0.0";
      const emf = 12.0 * (speed / 100) * ratio * (coils / 200);
      return emf.toFixed(1);
    }
  },
  {
    id: 7,
    title: "Overhead Distribution Transmission",
    sub: "Closed Conduit Electron Flow",
    icon: "〰️",
    energyType: "Conductive Drift Current Flow",
    efficiency: "96%",
    description: "Blue electrons travel continuously through the copper conductor wires. The closed path ensures current transfers downstream towards the filament at high electromagnetic wavespeeds.",
    glowColor: "rgba(6, 182, 212, 0.95)", // Cyan path theme
    accentClass: "border-cyan-500 bg-cyan-950/20 text-cyan-400",
    statName: "Active Electric Current Flow",
    statUnit: "Amperes (A)",
    getTargetStatVal: (p, speed, ratio, coils) => {
      if (speed <= 0) return "0.00";
      const current = 1.35 * (speed / 100) * (coils / 200);
      return current.toFixed(2);
    }
  },
  {
    id: 8,
    title: "Electrical Load Transfer",
    sub: "Semiconductor Collision Drop",
    icon: "🔌",
    energyType: "Joule Thermal Electron Exchange",
    efficiency: "99%",
    description: "The high-voltage current enters the terminal pins at the base of the LED bulb on the right. Rapid electron collisions drop charges to lower energy orbits, ejecting photons from the transparent diode.",
    glowColor: "rgba(234, 179, 8, 0.95)", // Golden glow theme
    accentClass: "border-yellow-500 bg-yellow-950/20 text-yellow-400",
    statName: "Power Delivered to Bulb",
    statUnit: "Watts (Active Load)",
    getTargetStatVal: (p, speed, ratio, coils) => {
      if (speed <= 0) return "0.00";
      const power = 16.2 * (speed / 100) * ratio * (coils / 200);
      return power.toFixed(2);
    }
  }
];

export default function MechanicalWorkflowSimulator() {
  const [activeStageId, setActiveStageId] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.5);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [stageProgress, setStageProgress] = useState<number>(0);

  // STEM Lab Adjustments
  const [handCrankSpeed, setHandCrankSpeed] = useState<number>(80); // 0% to 150%
  const [gearingRatio, setGearingRatio] = useState<number>(3.0); // 1.0 to 5.0 speed multiplier
  const [coilWindings, setCoilWindings] = useState<number>(200); // 100 to 400 windings count
  const [showFluxFields, setShowFluxFields] = useState<boolean>(true);

  // Mechanical STEM lab quiz sections
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastTimeRef = useRef<number>(0);

  // Animation angle trackers inside physics refs
  const crankRotorAngle = useRef<number>(0);
  const shaftRotorAngle = useRef<number>(0);
  const bigGearAngle = useRef<number>(0);
  const smallGearAngle = useRef<number>(0);
  const dynamoMagneticAngle = useRef<number>(0);
  const fieldFluxWaveTime = useRef<number>(0);

  // Electron state tracking arrays
  const conductiveElectrons = useRef<{ x: number; y: number; progress: number; id: number }[]>([]);
  const magneticFieldRays = useRef<{ x: number; y: number; radius: number; angle: number; speed: number; alpha: number }[]>([]);
  const frictionHeatVibrators = useRef<{ x: number; y: number; scale: number }[]>([]);

  const activeStage = MECHANICAL_STAGES.find((s) => s.id === activeStageId) || MECHANICAL_STAGES[0];

  const KINETIC_QUIZ = [
    {
      q: "According to physics laws, how does increasing the number of static Copper Coil Windings inside the dynamo framework affect electricity generation?",
      a: [
        "It decreases voltage because more copper blocks mechanical motion",
        "It directly increases induced voltage (EMF) based on Faraday's Law",
        "It turns alternating current into high-pressure water waves",
        "It cancels out magnetic flux fields, causing battery discharge"
      ],
      correct: 1,
      exp: "Faraday's Law of induction (EMF = -N * dΦ/dt) proves that the induced electric potential is directly proportional to the number of wire loops (N) cutting magnetic flux lines!"
    },
    {
      q: "What is the primary thermodynamic purpose of a Gear Train in the mechanical setup?",
      a: [
        "To switch chemical reactants into positive ions",
        "To trade torque for speed, amplifying rotor RPM to make the dynamo spin rapidly",
        "To store physical energy forever without friction losses",
        "To absorb ambient point-light rays from the household LED bulb"
      ],
      correct: 1,
      exp: "A large gear driving a smaller gear acts as a speed multiplier. While torque is decreased, angular velocity is amplified, which significantly increases magnetic flux variation per second."
    },
    {
      q: "Why must electrons move in a complete closed circuit path rather than a single wire strand to keep the light bulb glowing?",
      a: [
        "So that positive ions can dissolve directly in wood ash",
        "A closed circuit is required to prevent immediate charge bottleneck and allow continuous electronic loop flow",
        "Open wires allow electrons to evaporate into hot gas",
        "To decrease voltage to absolute zero"
      ],
      correct: 1,
      exp: "An unbroken closed circuit lets electrons exit the negative terminal, drop energy inside the LED semiconductor junction, and return to cathode terminals without building static charge blocking flow."
    }
  ];

  // Sound cues on stage step change
  useEffect(() => {
    if (activeStageId === 1) {
      playMechanicalSound(180, "triangle", 0.45, isMuted, 0.12); // mechanical torque hum
    } else if (activeStageId === 3) {
      playMechanicalSound(280, "sawtooth", 0.2, isMuted, 0.05); // heavy tooth meshing teeth
    } else if (activeStageId === 5) {
      playMechanicalSound(440, "sine", 0.35, isMuted, 0.08); // dynamic magnetic whistle
    } else if (activeStageId === 6) {
      playMechanicalSound(580, "sine", 0.22, isMuted, 0.06); // energy sparks chime
    } else if (activeStageId === 8) {
      playMechanicalSound(660, "sine", 0.5, isMuted, 0.1); // glowing load transfer
    } else {
      playMechanicalSound(330, "sine", 0.15, isMuted, 0.04);
    }
  }, [activeStageId]);

  // Canvas Core Animation & Physics Update loop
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

    // Initial load for flowing wire electrons
    if (conductiveElectrons.current.length === 0) {
      for (let i = 0; i < 28; i++) {
        conductiveElectrons.current.push({
          x: 0,
          y: 0,
          progress: i / 28,
          id: i
        });
      }
    }

    // Initial load for shimmering magnetic field rays flux indicators
    if (magneticFieldRays.current.length === 0) {
      for (let i = 0; i < 15; i++) {
        magneticFieldRays.current.push({
          x: 0,
          y: 0,
          radius: 12 + Math.random() * 28,
          angle: Math.random() * Math.PI * 2,
          speed: 0.02 + Math.random() * 0.03,
          alpha: 0.2 + Math.random() * 0.6
        });
      }
    }

    const animate = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const elapsed = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      const cw = canvas.width / (window.devicePixelRatio || 1);
      const ch = 400; // static coordinate height of canvas viewport

      // Deep laboratory charcoal dark canvas with high-contrast subtle layout
      ctx.fillStyle = "rgba(8, 10, 16, 0.42)";
      ctx.fillRect(0, 0, cw, ch);

      const frameSpeedMultiplier = playbackSpeed * 0.7;
      const rawCrankFactor = handCrankSpeed / 100;

      // Increment workflow stage timeline sequentially
      if (isPlaying) {
        setStageProgress((prev) => {
          const stepVal = 0.23 * frameSpeedMultiplier * Math.max(0.08, rawCrankFactor);
          const next = prev + stepVal;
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

      // --- COORDINATES LAYOUT DESIGN FOR MECHANICAL SYSTEMS ---
      // LEFT COMPARTMENT: Physical Hand Crank & Drive Wheel
      const crankCenterX = cw * 0.12;
      const crankCenterY = ch * 0.52;
      const crankArmLength = 32;

      // CENTER MODULES: Gears & Dynamo Coils
      const driveShaftStartX = crankCenterX;
      const bigGearX = cw * 0.30;
      const bigGearY = ch * 0.52;
      const bigGearRadius = 38;

      const smallGearX = bigGearX + 54;
      const smallGearY = bigGearY;
      const smallGearRadius = 16; // 38 teeth vs 16 teeth = speed step-up amplification

      const dynamoBaseX = smallGearX + 74;
      const dynamoBaseY = ch * 0.52;
      const coilTopY = dynamoBaseY - 30;
      const coilBottomY = dynamoBaseY + 30;

      // RIGHT COMPARTMENT: Point Light Bulb
      const bulbCenterX = cw * 0.90;
      const bulbCenterY = ch * 0.52;

      // Circuits wires coordinates
      const wireTopY = ch * 0.18;
      const switchX = cw * 0.52;

      // Calculate dynamic rotational shaft angles based on speed and gearing
      // Fast geared pinion drive speeds up core magnetic spin!
      const currentCrankPower = (isPlaying ? 1.0 : 0.1) * rawCrankFactor;
      crankRotorAngle.current += 0.035 * currentCrankPower * frameSpeedMultiplier;
      shaftRotorAngle.current = crankRotorAngle.current;

      bigGearAngle.current = crankRotorAngle.current;
      // Meshing gears spin in opposite directions! Speed increases by inverse radius ratio (approx 2.4x speed increase)
      smallGearAngle.current -= 0.035 * currentCrankPower * gearingRatio * frameSpeedMultiplier;
      dynamoMagneticAngle.current = smallGearAngle.current;

      fieldFluxWaveTime.current += 0.07 * currentCrankPower * gearingRatio * frameSpeedMultiplier;

      // --- POINT-LIGHT INDUCTIVE BULB ILLUMINATING WORLD (Stage 8) ---
      // No unphysical laser grids or beams. Bulb behaves like a real point light source
      if (activeStageId >= 5 && currentCrankPower > 0.02) {
        ctx.save();
        let brightnessScalar = 0.08;
        if (activeStageId === 5) brightnessScalar = 0.22 * (stageProgress / 100);
        else if (activeStageId === 6) brightnessScalar = 0.45;
        else if (activeStageId === 7) brightnessScalar = 0.74;
        else if (activeStageId >= 8) brightnessScalar = 1.0;

        // Bulb output depends directly on active STEM dial factors! (Windings strength * gear multiplier * crank speed)
        const loadWattageValue = brightnessScalar * rawCrankFactor * (coilWindings / 200) * (gearingRatio / 3.0);
        const lightBloomRadius = 580;

        const roomPointLight = ctx.createRadialGradient(
          bulbCenterX, bulbCenterY - 14, 2,
          bulbCenterX, bulbCenterY - 14, lightBloomRadius
        );
        // Golden warm solar spectrum
        roomPointLight.addColorStop(0, `rgba(254, 240, 138, ${0.45 * loadWattageValue})`);
        roomPointLight.addColorStop(0.22, `rgba(234, 179, 8, ${0.28 * loadWattageValue})`);
        roomPointLight.addColorStop(0.6, `rgba(139, 92, 246, ${0.06 * loadWattageValue})`); // violet atmospheric split
        roomPointLight.addColorStop(1, "rgba(8, 10, 16, 0)");

        ctx.fillStyle = roomPointLight;
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
      }


      // --- RENDER STAGE 1: MECHANICAL INPUT (Hand Crank & Handle) ---
      ctx.save();
      // Outer drive mount bracket
      ctx.fillStyle = "rgba(20, 24, 30, 0.9)";
      ctx.fillRect(crankCenterX - 22, crankCenterY - 14, 44, 28);
      ctx.strokeStyle = activeStageId === 1 ? "rgba(16, 185, 129, 0.92)" : "rgba(100, 116, 139, 0.4)";
      ctx.lineWidth = 2.0;
      ctx.strokeRect(crankCenterX - 22, crankCenterY - 14, 44, 28);

      // Rotating kinetic hand wheel behind handle
      ctx.strokeStyle = "rgba(71, 85, 105, 0.6)";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(crankCenterX, crankCenterY, 18, 0, Math.PI * 2);
      ctx.stroke();

      // Hand Crank Arm Sweeping Orbits
      const armEndX = crankCenterX + Math.cos(crankRotorAngle.current) * crankArmLength;
      const armEndY = crankCenterY + Math.sin(crankRotorAngle.current) * crankArmLength;

      ctx.strokeStyle = activeStageId >= 1 ? "rgba(16, 185, 129, 1)" : "rgba(148, 163, 184, 0.8)";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(crankCenterX, crankCenterY);
      ctx.lineTo(armEndX, armEndY);
      ctx.stroke();

      // Hand grip handle knob (draw with micro-shadow for thickness)
      ctx.fillStyle = "rgb(251, 146, 60)"; // amber physical peg
      ctx.beginPath();
      ctx.arc(armEndX, armEndY, 5.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(7, 9, 15, 0.7)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.font = "bold 8px font-mono, monospace";
      ctx.fillStyle = "rgba(16, 185, 129, 0.95)";
      ctx.fillText("CRANK CORE", crankCenterX - 22, crankCenterY - 18);
      ctx.restore();


      // --- RENDER STAGE 2: ROTATING STEEL DRIVE SHAFT ---
      ctx.save();
      // Transmission shaft couples crank drive wheel to gear train box
      const shaftEndX = bigGearX;
      ctx.strokeStyle = activeStageId >= 2 ? "rgba(14, 165, 233, 0.85)" : "rgba(100, 116, 139, 0.4)";
      ctx.lineWidth = 5.0; // thick rigid metal
      ctx.beginPath();
      ctx.moveTo(crankCenterX + 12, crankCenterY);
      ctx.lineTo(shaftEndX, bigGearY);
      ctx.stroke();

      // Visual spin indicator dots on shaft face
      ctx.strokeStyle = activeStageId >= 2 ? "rgba(255, 255, 255, 0.92)" : "rgba(255, 255, 255, 0.12)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let sx = crankCenterX + 16; sx < bigGearX; sx += 6) {
        const spiralY = bigGearY + Math.sin(sx * 0.2 + shaftRotorAngle.current * 4.2) * 2.2;
        ctx.lineTo(sx, spiralY);
      }
      ctx.stroke();
      ctx.restore();


      // --- RENDER STAGE 3: GEAR AMPLIFICATION TRAIN ---
      ctx.save();
      // Transparent gearbox frame casing
      ctx.fillStyle = "rgba(15, 23, 40, 0.4)";
      ctx.fillRect(bigGearX - 44, bigGearY - 44, 118, 88);
      ctx.strokeStyle = activeStageId === 3 ? "rgba(139, 92, 246, 0.9)" : "rgba(100, 116, 139, 0.45)";
      ctx.lineWidth = 2.0;
      ctx.strokeRect(bigGearX - 44, bigGearY - 44, 118, 88);

      // Function to draw individual mechanical gears with actual teeth shapes
      const drawIndGears = (gX: number, gY: number, radius: number, teeth: number, currentAngle: number, color: string) => {
        ctx.save();
        ctx.translate(gX, gY);
        ctx.rotate(currentAngle);

        ctx.strokeStyle = color;
        ctx.lineWidth = 2.4;
        ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
        
        // Inner wheel
        ctx.beginPath();
        ctx.arc(0, 0, radius - 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Gear teeth outline geometry
        ctx.fillStyle = color;
        for (let t = 0; t < teeth; t++) {
          const tAngle = (t * Math.PI * 2) / teeth;
          ctx.rotate(tAngle);

          ctx.beginPath();
          ctx.moveTo(-3, -radius + 4);
          ctx.lineTo(-2, -radius - 3); // tip
          ctx.lineTo(2, -radius - 3);
          ctx.lineTo(3, -radius + 4);
          ctx.closePath();
          ctx.fill();

          ctx.rotate(-tAngle);
        }

        // Mechanical center axle hole
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      // Draw Big Cog Gear (Anode/Crank input side, 24 teeth)
      const bigGearColor = activeStageId >= 3 ? "rgba(139, 92, 246, 0.9)" : "rgba(148, 163, 184, 0.5)";
      drawIndGears(bigGearX, bigGearY, bigGearRadius, 24, bigGearAngle.current, bigGearColor);

      // Draw Geared Pinion Small Gear (Cathode side, accelerated speed, 10 teeth)
      const smallGearColor = activeStageId >= 3 ? "rgba(168, 85, 247, 1)" : "rgba(113, 113, 122, 0.55)";
      // Gearing ratio scales small pinion teeth index visually
      const pinionTeethCount = Math.round(24 / gearingRatio);
      drawIndGears(smallGearX, smallGearY, smallGearRadius, pinionTeethCount, smallGearAngle.current, smallGearColor);
      ctx.restore();


      // --- RENDER SHAFT LINK FROM PINION TO DYNAMO (Stage 4) ---
      ctx.save();
      ctx.strokeStyle = activeStageId >= 4 ? "rgba(236, 72, 153, 0.9)" : "rgba(100, 116, 139, 0.4)";
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.moveTo(smallGearX, smallGearY);
      ctx.lineTo(dynamoBaseX, dynamoBaseY);
      ctx.stroke();
      ctx.restore();


      // --- RENDER STAGE 4 & 5: DYNAMO ROTOR MAGNETS & ELECTROMAGNETIC FIELD COILS ---
      ctx.save();
      // Outer dynamo enclosing container
      ctx.strokeStyle = activeStageId === 4 || activeStageId === 5 ? "rgba(236, 72, 153, 0.9)" : "rgba(100, 116, 139, 0.4)";
      ctx.lineWidth = 2.0;
      ctx.strokeRect(dynamoBaseX - 30, dynamoBaseY - 44, 60, 88);

      // Draw Top static copper coil generator winding block
      const coilColor = activeStageId >= 6 ? "rgba(251, 146, 60, 0.95)" : "rgba(180, 83, 9, 0.55)";
      ctx.fillStyle = coilColor;
      ctx.fillRect(dynamoBaseX - 18, coilTopY - 6, 36, 12);
      ctx.strokeStyle = "rgba(7, 9, 15, 0.4)";
      ctx.strokeRect(dynamoBaseX - 18, coilTopY - 6, 36, 12);

      // Cooper loops details inside top coil core
      ctx.strokeStyle = activeStageId >= 6 ? "#fdba74" : "#c2410c";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let cx = dynamoBaseX - 14; cx <= dynamoBaseX + 14; cx += 4) {
        ctx.moveTo(cx, coilTopY - 5);
        ctx.lineTo(cx, coilTopY + 5);
      }
      ctx.stroke();

      // Draw Bottom static copper coil generator winding block
      ctx.fillStyle = coilColor;
      ctx.fillRect(dynamoBaseX - 18, coilBottomY - 6, 36, 12);
      ctx.strokeRect(dynamoBaseX - 18, coilBottomY - 6, 36, 12);

      // Cooper loops details inside bottom coil core
      ctx.beginPath();
      for (let cx = dynamoBaseX - 14; cx <= dynamoBaseX + 14; cx += 4) {
        ctx.moveTo(cx, coilBottomY - 5);
        ctx.lineTo(cx, coilBottomY + 5);
      }
      ctx.stroke();

      // Spinning Internal Neodymium Magnet Rotor core (polar block)
      ctx.save();
      ctx.translate(dynamoBaseX, dynamoBaseY);
      ctx.rotate(dynamoMagneticAngle.current);

      // North Pole (Red Magnet block)
      ctx.fillStyle = activeStageId >= 4 ? "rgba(239, 68, 68, 0.95)" : "rgba(120, 120, 120, 0.85)";
      ctx.fillRect(-12, -18, 24, 18);
      // South Pole (Steel/Blue Magnet block)
      ctx.fillStyle = activeStageId >= 4 ? "rgba(59, 130, 246, 0.95)" : "rgba(75, 75, 75, 0.85)";
      ctx.fillRect(-12, 0, 24, 18);

      // North and South labels
      ctx.font = "bold 9px font-mono, monospace";
      ctx.fillStyle = "#ffffff";
      ctx.fillText("N", -3, -6);
      ctx.fillText("S", -3, 11);
      ctx.restore();

      // Stage 5 core: Pulsating magnetic flux waves connecting rotor magnet to static coils
      if (activeStageId >= 5 && showFluxFields && currentCrankPower > 0.05) {
        ctx.strokeStyle = `rgba(249, 115, 22, ${0.4 + Math.sin(fieldFluxWaveTime.current * 2.5) * 0.25})`;
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 4]);

        // Draw magnetic looping flux paths
        ctx.beginPath();
        // Flux loops upper side
        ctx.ellipse(dynamoBaseX, dynamoBaseY - 16, 26, 18, 0, 0, Math.PI * 2);
        // Flux loops lower side
        ctx.ellipse(dynamoBaseX, dynamoBaseY + 16, 26, 18, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();


      // --- STAGE 6: INDUCED ELECTRONS DEPARTING COPPER WINDINGS ---
      // Conductor terminal poles connecting generator windings to wire circuit loops
      ctx.save();
      const terminalPoleX = dynamoBaseX + 42;
      ctx.strokeStyle = "rgba(100, 116, 139, 0.8)";
      ctx.lineWidth = 1.5;

      // Draw connection lines from Top Coil & Bottom Coil to terminal poles
      ctx.beginPath();
      ctx.moveTo(dynamoBaseX, coilTopY - 6);
      ctx.lineTo(terminalPoleX, wireTopY);
      
      const bottomCircuitY = ch * 0.82;
      ctx.moveTo(dynamoBaseX, coilBottomY + 6);
      ctx.lineTo(terminalPoleX, bottomCircuitY);
      ctx.stroke();

      // Electron flow particles (Blue carriers traveling continuously along circuit)
      if (activeStageId >= 6 && currentCrankPower > 0.05) {
        // Linear wire nodes layout
        const pt1 = { x: terminalPoleX, y: wireTopY };
        const pt2 = { x: switchX, y: wireTopY };
        const pt3 = { x: bulbCenterX - 18, y: wireTopY };
        const pt4 = { x: bulbCenterX - 18, y: bulbCenterY - 15 };

        const pt5 = { x: bulbCenterX + 18, y: bulbCenterY - 15 };
        const pt6 = { x: bulbCenterX + 18, y: bottomCircuitY };
        const pt7 = { x: terminalPoleX, y: bottomCircuitY };

        const switchClosed = activeStageId >= 6;
        const currentSpeedVal = 0.007 * currentCrankPower * (coilWindings / 200) * frameSpeedMultiplier;

        for (let e of conductiveElectrons.current) {
          if (isPlaying) {
            e.progress += currentSpeedVal;
            if (e.progress > 1.0) e.progress = 0;
          }

          let ex = 0;
          let ey = 0;
          const seg = e.progress;

          // Segment 1: Terminal pole right to Switch (0% to 25%)
          if (seg < 0.25) {
            const f = seg / 0.25;
            ex = pt1.x + f * (pt2.x - pt1.x);
            ey = pt1.y;
          }
          // Segment 2: Across switch contact gap to bulb input (25% to 55%)
          else if (seg < 0.55) {
            const f = (seg - 0.25) / 0.3;
            ex = pt2.x + f * (pt3.x - pt2.x);
            ey = pt1.y;
          }
          // Segment 3: down into bulb filament input (55% to 70%)
          else if (seg < 0.70) {
            const f = (seg - 0.55) / 0.15;
            ex = pt3.x;
            ey = pt3.y + f * (pt4.y - pt3.y);
          }
          // Segment 4: return down from bulb output to bottom circuit (70% to 85%)
          else if (seg < 0.85) {
            const f = (seg - 0.70) / 0.15;
            ex = pt5.x;
            ey = pt5.y + f * (pt6.y - pt5.y);
          }
          // Segment 5: back returning left to coils negative terminal (85% to 100%)
          else {
            const f = (seg - 0.85) / 0.15;
            ex = pt6.x + f * (pt7.x - pt6.x);
            ey = pt6.y;
          }

          ctx.fillStyle = activeStageId >= 7 ? "rgba(56, 189, 248, 0.95)" : "rgba(100, 116, 139, 0.55)";
          ctx.beginPath();
          ctx.arc(ex, ey, 2.5, 0, Math.PI * 2);
          ctx.fill();

          // micro-sparkle
          if (activeStageId === 6 && Math.sin(timestamp * 0.05 + e.id) > 0.8) {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(ex - 1.5, ey - 1.5, 3, 3);
          }
        }

        // Draw active switch knife handle (Stage 6)
        ctx.strokeStyle = switchClosed ? "rgba(139, 92, 246, 0.95)" : "rgba(239, 68, 68, 0.95)";
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(pt2.x, wireTopY);
        ctx.lineTo(pt2.x + 20, wireTopY); // fully closed
        ctx.stroke();

        ctx.fillStyle = "rgba(255, 255, 255, 1)";
        ctx.beginPath();
        ctx.arc(pt2.x, wireTopY, 3, 0, Math.PI * 2);
        ctx.arc(pt2.x + 20, wireTopY, 3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Draw open Switch knife diagonally (inactive state feedback)
        const pt2X = switchX;
        ctx.strokeStyle = "rgba(239, 68, 68, 0.95)";
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(pt2X, wireTopY);
        ctx.lineTo(pt2X + 12, wireTopY - 12);
        ctx.stroke();

        ctx.fillStyle = "rgba(148, 163, 184, 1)";
        ctx.beginPath();
        ctx.arc(pt2X, wireTopY, 3, 0, Math.PI * 2);
        ctx.arc(pt2X + 20, wireTopY, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();


      // --- FINAL STAGE: LIGHT BULB DESIGN MODULE ---
      ctx.save();
      ctx.translate(bulbCenterX, bulbCenterY);

      // Glowing light bloom overlay (local environment illumination)
      if (activeStageId >= 5 && currentCrankPower > 0.02) {
        let brightnessScalar = 0.05;
        if (activeStageId === 5) brightnessScalar = 0.2 * (stageProgress / 100);
        else if (activeStageId === 6) brightnessScalar = 0.42;
        else if (activeStageId === 7) brightnessScalar = 0.7;
        else if (activeStageId >= 8) brightnessScalar = 1.0;

        const dynamicBloomVal = brightnessScalar * rawCrankFactor * (coilWindings / 200) * (gearingRatio / 3.0);
        const microBloomGrad = ctx.createRadialGradient(0, -11, 1, 0, -11, 28 * dynamicBloomVal);
        microBloomGrad.addColorStop(0, `rgba(253, 224, 71, ${0.85 * dynamicBloomVal})`);
        microBloomGrad.addColorStop(0.44, `rgba(249, 115, 22, ${0.34 * dynamicBloomVal})`);
        microBloomGrad.addColorStop(1, "rgba(8, 10, 16, 0)");

        ctx.fillStyle = microBloomGrad;
        ctx.beginPath();
        ctx.arc(0, -11, 28 * dynamicBloomVal, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glass bulb outline
      ctx.strokeStyle = activeStageId >= 5 && currentCrankPower > 0.05 ? "rgba(253, 224, 71, 0.9)" : "rgba(148, 163, 184, 0.4)";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-8, 14);
      ctx.bezierCurveTo(-24, 0, -24, -28, 0, -32);
      ctx.bezierCurveTo(24, -28, 24, 0, 8, 14);
      ctx.closePath();
      ctx.stroke();

      // Metal base screw cap threads
      ctx.fillStyle = activeStageId >= 8 ? "rgba(212, 163, 115, 0.9)" : "rgba(100, 116, 139, 0.8)";
      ctx.fillRect(-11, 14, 22, 10);
      ctx.fillStyle = "rgba(40, 40, 40, 1)";
      ctx.fillRect(-8, 24, 16, 3);
      ctx.strokeStyle = "rgba(7, 9, 15, 0.3)";
      ctx.strokeRect(-11, 14, 22, 10);

      // Support interior terminal lead wires
      ctx.strokeStyle = activeStageId >= 7 && currentCrankPower > 0.05 ? "rgba(251, 146, 60, 0.85)" : "rgba(113, 113, 122, 0.45)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-4, 14); ctx.lineTo(-4, -10);
      ctx.moveTo(4, 14); ctx.lineTo(4, -10);
      ctx.stroke();

      // LED active micro emitter diod bead
      if (activeStageId >= 5 && currentCrankPower > 0.05) {
        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = 8;
        ctx.shadowColor = "#fde047";
        ctx.beginPath();
        ctx.arc(0, -11, 3.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      } else {
        ctx.fillStyle = "rgba(148, 163, 184, 0.7)";
        ctx.beginPath();
        ctx.arc(0, -11, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();


      // --- RENDER Sequential Outline Boxes overlays ---
      ctx.save();
      const drawSequentialStepBorder = (id: number, rx: number, ry: number, rw: number, rh: number, color: string) => {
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

      // Coordinates to box up the 8 stages
      drawSequentialStepBorder(1, crankCenterX - 28, crankCenterY - 32, 56, 52, "rgba(16, 185, 129, 0.95)");
      drawSequentialStepBorder(2, crankCenterX + 25, crankCenterY - 10, bigGearX - crankCenterX - 35, 20, "rgba(14, 165, 233, 0.95)");
      drawSequentialStepBorder(3, bigGearX - 48, bigGearY - 48, 126, 96, "rgba(139, 92, 246, 0.95)");
      drawSequentialStepBorder(4, dynamoBaseX - 34, dynamoBaseY - 36, 68, 72, "rgba(236, 72, 153, 0.95)");
      drawSequentialStepBorder(5, dynamoBaseX - 22, coilTopY - 14, 44, coilBottomY - coilTopY + 28, "rgba(249, 115, 22, 0.95)");
      drawSequentialStepBorder(6, terminalPoleX - 6, wireTopY - 8, 12, bottomCircuitY - wireTopY + 16, "rgba(59, 130, 246, 0.95)");
      drawSequentialStepBorder(7, terminalPoleX + 15, wireTopY - 14, switchX - terminalPoleX - 10, bottomCircuitY - wireTopY + 28, "rgba(6, 182, 212, 0.95)");
      drawSequentialStepBorder(8, bulbCenterX - 34, bulbCenterY - 44, 68, 78, "rgba(234, 179, 8, 0.95)");
      ctx.restore();


      // --- DIAGNOSTICS SYSTEMS MONITOR OVERLAY ---
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 40, 0.85)";
      ctx.fillRect(15, 15, 240, 60);
      ctx.strokeStyle = activeStageId >= 5 ? "rgba(139, 92, 246, 0.45)" : "rgba(16, 185, 129, 0.4)";
      ctx.lineWidth = 1.0;
      ctx.strokeRect(15, 15, 240, 60);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9px font-mono, monospace";
      ctx.fillText("MECHANICAL DYNAMO MONITOR", 22, 28);

      // Torque progress gauge
      ctx.fillStyle = "rgba(71, 85, 105, 1)";
      ctx.fillRect(22, 34, 226, 5);

      const activeBarPct = Math.min(1.0, currentCrankPower);
      ctx.fillStyle = activeStageId >= 5 ? "#a78bfa" : "#10b981";
      ctx.fillRect(22, 34, 226 * activeBarPct, 5);

      ctx.font = "8px font-mono, monospace";
      ctx.fillStyle = "rgba(148, 163, 184, 1)";
      ctx.fillText(`CRANK: ${handCrankSpeed}%`, 22, 54);
      ctx.fillText(`GEARING: ${gearingRatio.toFixed(1)}x`, 100, 54);
      ctx.fillText(`WINDINGS: ${coilWindings}T`, 175, 54);
      ctx.restore();

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [isPlaying, playbackSpeed, activeStageId, stageProgress, handCrankSpeed, gearingRatio, coilWindings, isLooping, showFluxFields]);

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

  const resetMechanicalSimulation = () => {
    setHandCrankSpeed(80);
    setGearingRatio(3.0);
    setCoilWindings(200);
    setActiveStageId(1);
    setStageProgress(0);
    setIsPlaying(true);
    setSelectedAns(null);
    setQuizSubmitted(false);
    playMechanicalSound(440, "sine", 0.4, isMuted, 0.08);
  };

  const selectReviewAnswer = (index: number) => {
    if (quizSubmitted) return;
    setSelectedAns(index);
  };

  const inspectQuizSubmission = () => {
    if (selectedAns === null) return;
    setQuizSubmitted(true);
    const correct = selectedAns === KINETIC_QUIZ[quizIndex].correct;
    if (correct) {
      setQuizScore((v) => v + 10);
      playMechanicalSound(523.2, "sine", 0.3, isMuted, 0.1); // happy check
    } else {
      playMechanicalSound(196, "sawtooth", 0.45, isMuted, 0.08); // sad buzz
    }
  };

  const advanceNextQuestion = () => {
    setSelectedAns(null);
    setQuizSubmitted(false);
    setQuizIndex((prev) => (prev + 1) % KINETIC_QUIZ.length);
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl relative">
      
      {/* Header element */}
      <div className="p-5 bg-gradient-to-r from-emerald-950/40 via-zinc-900 to-purple-950/40 border-b border-zinc-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="p-1 px-2.5 rounded-lg text-[10px] font-bold uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/10">
              STEM Physical Sandbox
            </div>
            <span className="text-[11px] font-mono text-zinc-400">Faraday electromagnetic induction laboratory</span>
          </div>
          <h1 className="text-xl font-extrabold text-white tracking-tight mt-1">
            "Mechanical Energy → Light Energy" Complete Workflow
          </h1>
        </div>

        {/* Action Items reset */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2.5 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white transition cursor-pointer border border-zinc-700/60"
            title={isMuted ? "Unmute sound effects" : "Mute sound effects"}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={resetMechanicalSimulation}
            className="p-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 text-white font-semibold text-xs flex items-center space-x-1.5 transition hover:brightness-110 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Laboratory</span>
          </button>
        </div>
      </div>

      {/* Main Multi-Column Interactive Structure Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
        
        {/* Left Side: Interconnected stage lists */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 bg-zinc-950/70 rounded-2xl border border-zinc-800/80">
            <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center space-x-2">
              <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
              <span>Rotary Kinematic Process Stages</span>
            </h2>

            <div className="mt-3.5 space-y-2 max-h-[295px] overflow-y-auto pr-2 custom-scrollbar">
              {MECHANICAL_STAGES.map((s) => {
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
                        ? "bg-gradient-to-r from-emerald-950/50 to-zinc-900 border-emerald-500/40 text-white" 
                        : "bg-zinc-900/40 hover:bg-zinc-800/40 border-zinc-800/50 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className={`w-6 h-6 rounded-lg text-xs flex items-center justify-center font-bold ${
                        isActive ? "bg-emerald-500 text-white font-extrabold" : "bg-zinc-800 text-zinc-500"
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

          {/* Core thermodynamics physics details */}
          <div className="p-4 bg-gradient-to-b from-indigo-950/20 to-zinc-950 rounded-2xl border border-zinc-800/80">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-[10px] font-mono text-zinc-500">STAGE {activeStage.id} COEFF</p>
                <p className="text-sm font-bold text-white mt-1">{activeStage.energyType}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-zinc-800 border border-zinc-700/60 text-center">
                <p className="text-[9px] font-mono text-zinc-400 font-bold leading-none">EFFICIENCY</p>
                <p className="text-xs font-extrabold text-indigo-400 mt-1 leading-none">{activeStage.efficiency}</p>
              </div>
            </div>
            
            <p className="text-xs text-zinc-400 leading-relaxed mt-4 bg-zinc-900/50 p-2.5 rounded-xl border border-zinc-800/40">
              {activeStage.description}
            </p>
          </div>
        </div>

        {/* Right Side: Visualizing Canvas rendering screen */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          
          <div className="relative rounded-2xl border border-zinc-800 bg-zinc-950 overflow-hidden flex-1 min-h-[400px]">
            <canvas 
              ref={canvasRef} 
              className="w-full h-full block" 
              style={{ minHeight: "400px" }}
            />

            {/* Bottom Floating Watermark Metrics */}
            <div className="absolute bottom-5 left-5 right-5 flex justify-between items-center pointer-events-none">
              <div className="p-2 bg-zinc-900/90 border border-zinc-800/85 rounded-xl text-[11px] text-zinc-300 backdrop-blur-md font-mono">
                ⚙️ <b className="text-white">Active Stage {activeStageId}/8:</b> {activeStage.title}
              </div>
              
              <div className="p-2 bg-zinc-900/90 border border-zinc-800/85 rounded-xl text-[11px] text-zinc-300 backdrop-blur-md font-mono">
                📈 <b className="text-white">{activeStage.statName}:</b> <span className="text-indigo-400 font-extrabold">{activeStage.getTargetStatVal(stageProgress, handCrankSpeed, gearingRatio, coilWindings)} {activeStage.statUnit}</span>
              </div>
            </div>

            {/* Top Toggle buttons overlay */}
            <div className="absolute top-5 right-5 flex space-x-2">
              <button
                onClick={() => setShowFluxFields(!showFluxFields)}
                className={`p-2 rounded-xl text-[10px] font-bold font-mono transition border cursor-pointer ${
                  showFluxFields 
                    ? "bg-purple-500/10 text-purple-400 border-purple-500/20" 
                    : "bg-zinc-800 text-zinc-400 border-zinc-700/60"
                }`}
              >
                {showFluxFields ? "Faraday Lines: ON" : "Faraday Lines: OFF"}
              </button>
            </div>
          </div>

          {/* Playback action items */}
          <div className="p-4 bg-zinc-950/70 rounded-2xl border border-zinc-800/80 flex flex-wrap gap-4 items-center justify-between">
            
            <div className="flex items-center space-x-3">
              <button
                onClick={handlePrevStage}
                className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white transition cursor-pointer"
                title="Previous stage"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-3 rounded-full text-white font-black hover:scale-105 transition shadow-lg cursor-pointer ${
                  isPlaying ? "bg-amber-600 hover:bg-amber-500" : "bg-emerald-600 hover:bg-emerald-500"
                }`}
                title={isPlaying ? "Pause visual loop" : "Begin visual loop"}
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
              </button>

              <button
                onClick={handleNextStage}
                className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white transition cursor-pointer"
                title="Next stage"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <div className="h-6 w-[1.5px] bg-zinc-800" />

              {/* Loop check */}
              <button
                onClick={() => setIsLooping(!isLooping)}
                className={`text-xs px-3 py-2 rounded-lg font-mono font-bold transition border cursor-pointer ${
                  isLooping 
                    ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" 
                    : "bg-zinc-900 border-zinc-800 text-zinc-500"
                }`}
              >
                {isLooping ? "Auto-Sequence: ON" : "Auto-Sequence: OFF"}
              </button>
            </div>

            {/* Play speed factors */}
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-mono text-zinc-500 font-bold uppercase">Multi:</span>
              {[0.5, 1, 2].map((m) => (
                <button
                  key={m}
                  onClick={() => setPlaybackSpeed(m)}
                  className={`text-[10px] font-mono px-2.5 py-1 rounded-md transition font-black cursor-pointer ${
                    playbackSpeed === m
                      ? "bg-emerald-500 text-white"
                      : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                  }`}
                >
                  {m}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Slide calibrations and interactive quiz question panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6 border-t border-zinc-800/80 bg-zinc-950/20">
        
        {/* Sliders Calibration */}
        <div className="p-5 bg-zinc-950/70 border border-zinc-800/85 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-extrabold text-white flex items-center space-x-2">
                <Settings className="w-4 h-4 text-emerald-400" />
                <span>Interconnected Physics Sliders</span>
              </h2>
              <span className="text-[10px] font-mono text-zinc-500">Live Calibration</span>
            </div>

            {/* SLIDER 1: Hand crank speed */}
            <div className="mt-5 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 flex items-center space-x-1.5 animate-pulse">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span>Manual Hand Crank Speed (Torque Input)</span>
                </span>
                <span className="font-mono text-emerald-400 font-extrabold">{handCrankSpeed}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="150"
                value={handCrankSpeed}
                onChange={(e) => setHandCrankSpeed(Number(e.target.value))}
                className="w-full accent-emerald-500 bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
              />
              <p className="text-[10px] text-zinc-500">
                Alters input hand crank work rate. Decreasing to 0% halts all mechanical rotations and subsequent electricity flow.
              </p>
            </div>

            {/* SLIDER 2: Gearing gear multiplier ratio */}
            <div className="mt-5 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 flex items-center space-x-1.5">
                  <Maximize2 className="w-4 h-4 text-purple-400" />
                  <span>Pinion Cog Gearing Ratio (Speed Step-Up)</span>
                </span>
                <span className="font-mono text-purple-400 font-extrabold">{gearingRatio.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="5.0"
                step="0.5"
                value={gearingRatio}
                onChange={(e) => setGearingRatio(Number(e.target.value))}
                className="w-full accent-purple-500 bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
              />
              <p className="text-[10px] text-zinc-500">
                Alters teeth count ratio meshing. Higher ratios ramp up final dynamo rotor RPM, increasing magnetic changes per second.
              </p>
            </div>

            {/* SLIDER 3: Copper windings looping count */}
            <div className="mt-5 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 flex items-center space-x-1.5">
                  <Layers className="w-4 h-4 text-amber-400" />
                  <span>Copper Coil Windings loops (N)</span>
                </span>
                <span className="font-mono text-amber-400 font-extrabold">{coilWindings} loops</span>
              </div>
              <input
                type="range"
                min="100"
                max="400"
                step="50"
                value={coilWindings}
                onChange={(e) => setCoilWindings(Number(e.target.value))}
                className="w-full accent-amber-500 bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
              />
              <p className="text-[10px] text-zinc-500">
                Determines coil counts cutting magnetic files. Higher windings increase final electric current peak load output.
              </p>
            </div>
          </div>

          {/* Quick Faraday Law display badge */}
          <div className="mt-4 p-3 rounded-xl bg-zinc-900 border border-zinc-800/80 text-[10.5px] text-zinc-400 font-mono">
            💡 <b className="text-white">Faraday's Inductive Law formula:</b> <code className="text-teal-400">EMF = -N * (dΦ / dt)</code>. Dynamic coils winding factor and gear multi are fully calculated in the visual render.
          </div>
        </div>

        {/* Left Side: Faraday Electromechanical Quiz Check */}
        <div className="p-5 bg-zinc-950/70 border border-zinc-800/85 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-extrabold text-white flex items-center space-x-2">
                <BookOpen className="w-4 h-4 text-teal-400" />
                <span>Induction Science Review Q&A</span>
              </h2>
              <span className="text-[10px] font-mono text-teal-400 font-extrabold">Score: {quizScore} GP</span>
            </div>

            <div className="mt-4">
              <p className="text-xs font-bold text-zinc-200 bg-zinc-900 p-3 rounded-xl border border-zinc-800/40">
                {KINETIC_QUIZ[quizIndex].q}
              </p>

              <div className="mt-3.5 space-y-2">
                {KINETIC_QUIZ[quizIndex].a.map((option, idx) => {
                  const isSelected = selectedAns === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => selectReviewAnswer(idx)}
                      className={`w-full text-left p-2.5 rounded-xl text-xs transition border cursor-pointer ${
                        isSelected 
                          ? "bg-teal-500/10 border-teal-500 text-teal-300 font-bold" 
                          : "bg-zinc-900/50 hover:bg-zinc-850/50 border-zinc-800/80 text-zinc-400 hover:text-zinc-300"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-zinc-800/60 flex items-center justify-between">
            <div>
              {quizSubmitted && (
                <div className="flex items-center space-x-1.5 text-xs">
                  {selectedAns === KINETIC_QUIZ[quizIndex].correct ? (
                    <span className="text-emerald-400 font-extrabold flex items-center space-x-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Correct (+10 GP)</span>
                    </span>
                  ) : (
                    <span className="text-red-400 font-extrabold flex items-center space-x-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Incorrect</span>
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex space-x-2">
              {!quizSubmitted ? (
                <button
                  onClick={inspectQuizSubmission}
                  disabled={selectedAns === null}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Verify Answer
                </button>
              ) : (
                <button
                  onClick={advanceNextQuestion}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-white cursor-pointer"
                >
                  Next Question
                </button>
              )}
            </div>
          </div>

          {/* Explanation reveal */}
          {quizSubmitted && (
            <p className="mt-3 text-[10.5px] leading-relaxed text-zinc-400 bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800/60 font-mono">
              {KINETIC_QUIZ[quizIndex].exp}
            </p>
          )}
        </div>
      </div>

    </div>
  );
}
