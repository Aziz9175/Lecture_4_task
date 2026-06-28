import React from "react";

interface StageIllustrationProps {
  sourceId: string;
  stageId: number; // 1 to 8
  active?: boolean;
  animate?: boolean;
  className?: string;
  glowColor?: string;
}

export default function StageIllustration({
  sourceId,
  stageId,
  active = false,
  animate = false,
  className = "w-12 h-12",
  glowColor = "rgba(245, 158, 11, 0.8)"
}: StageIllustrationProps) {
  const strokeColor = active ? glowColor.replace("0.8", "1") : "currentColor";
  const animTag = animate && active;

  // Global styling classes for custom glow
  const customGlowStyle = {
    "--glow": glowColor,
    filter: active ? `drop-shadow(0 0 6px ${glowColor})` : "none"
  } as React.CSSProperties;

  // Let's implement beautiful SVGs based on sourceId + stageId (1 to 8)
  if (sourceId === "solar") {
    switch (stageId) {
      case 1: // Celestial sun
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <circle cx="20" cy="20" r="7" fill={active ? "#f59e0b" : "none"} stroke={strokeColor} strokeWidth="2.5" />
            <g stroke={strokeColor} strokeWidth="2" strokeLinecap="round" className={animTag ? "animate-pulse" : ""}>
              {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, idx) => {
                const rad = (angle * Math.PI) / 180;
                return (
                  <line
                    key={idx}
                    x1={20 + Math.cos(rad) * 10}
                    y1={20 + Math.sin(rad) * 10}
                    x2={20 + Math.cos(rad) * 15}
                    y2={20 + Math.sin(rad) * 15}
                  />
                );
              })}
            </g>
          </svg>
        );
      case 2: // Atmosphere penetration
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <path d="M 6,10 C 12,6 28,6 34,10" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
            <g stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" opacity={active ? 1 : 0.5}>
              <line x1="12" y1="14" x2="10" y2="28" strokeDasharray="3,3" />
              <line x1="20" y1="14" x2="20" y2="30" strokeDasharray="3,3" />
              <line x1="28" y1="14" x2="30" y2="28" strokeDasharray="3,3" />
            </g>
          </svg>
        );
      case 3: // PV Panel
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <polygon points="8,28 15,12 25,12 32,28" fill={active ? "rgba(245, 158, 11, 0.15)" : "none"} stroke={strokeColor} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M 13,18 L 27,18 M 10,24 L 30,24 M 20,12 L 20,28 M 15,12 L 11,28 M 25,12 L 29,28" stroke={strokeColor} strokeWidth="1.2" opacity={0.7} />
          </svg>
        );
      case 4: // Electron excitation
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <circle cx="20" cy="20" r="4" fill={active ? strokeColor : "none"} stroke={strokeColor} strokeWidth="2" />
            <ellipse cx="20" cy="20" rx="14" ry="5" fill="none" stroke={strokeColor} strokeWidth="1.5" className={animTag ? "origin-[20px_20px] rotate-45" : "rotate-45"} />
            <ellipse cx="20" cy="20" rx="14" ry="5" fill="none" stroke={strokeColor} strokeWidth="1.5" className={animTag ? "origin-[20px_20px] -rotate-45" : "-rotate-45"} />
          </svg>
        );
      case 5: // DC conduit
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <path d="M 5,20 H 35" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" />
            <circle cx={animTag ? "15" : "20"} cy="20" r="3.5" fill="#ffffff" stroke={strokeColor} strokeWidth="1" className={animTag ? "animate-pulse" : ""} />
            <circle cx={animTag ? "25" : "20"} cy="20" r="3.5" fill="#ffffff" stroke={strokeColor} strokeWidth="1" className={animTag ? "animate-pulse" : ""} />
          </svg>
        );
      case 6: // Inverter
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="7" y="8" width="26" height="24" rx="3" fill="none" stroke={strokeColor} strokeWidth="2.5" />
            <path d="M 11,23 H 20 V 17 H 29" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="20" cy="12" r="1.5" fill={active ? "#f59e0b" : "currentColor"} />
          </svg>
        );
      case 7: // AC Grid surge
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <path d="M 5,20 C 10,12 15,28 20,20 C 25,12 30,28 35,20" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      default: // Bulb Light Output
        break;
    }
  }

  if (sourceId === "wind") {
    switch (stageId) {
      case 1: // uneven solar heating
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <circle cx="12" cy="15" r="5" stroke={strokeColor} strokeWidth="2" fill="none" />
            <path d="M 24,15 C 28,15 28,25 32,25" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <line x1="6" y1="30" x2="34" y2="30" stroke={strokeColor} strokeWidth="2" />
          </svg>
        );
      case 2: // wind current
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <g stroke={strokeColor} strokeWidth="2" strokeLinecap="round" fill="none" className={animTag ? "animate-pulse" : ""}>
              <path d="M 4,12 C 10,12 14,10 20,12 C 24,14 30,12 34,12" />
              <path d="M 7,20 C 13,20 16,18 22,20 C 26,22 31,18 35,18" />
              <path d="M 5,28 C 11,28 14,26 19,28 C 23,30 28,26 32,26" />
            </g>
          </svg>
        );
      case 3: // Turbine lift
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <line x1="20" y1="20" x2="20" y2="35" stroke={strokeColor} strokeWidth="2.5" />
            <g className={animTag ? "origin-[20px_20px] animate-spin" : ""} style={{ animationDuration: "3s" }}>
              <circle cx="20" cy="20" r="3.5" fill={active ? strokeColor : "currentColor"} />
              <path d="M 20,20 Q 20,4 23,5 C 21,12 20,18 20,20 Z" fill={active ? "rgba(6, 182, 212, 0.2)" : "none"} stroke={strokeColor} strokeWidth="1.5" />
              <path d="M 20,20 Q 34,28 32,25 C 25,22 21,21 20,20 Z" fill={active ? "rgba(6, 182, 212, 0.2)" : "none"} stroke={strokeColor} strokeWidth="1.5" />
              <path d="M 20,20 Q 6,28 8,25 C 15,22 19,21 20,20 Z" fill={active ? "rgba(6, 182, 212, 0.2)" : "none"} stroke={strokeColor} strokeWidth="1.5" />
            </g>
          </svg>
        );
      case 4: // Rotor torque
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <circle cx="20" cy="20" r="10" stroke={strokeColor} strokeWidth="2.5" fill="none" />
            <path d="M 12,20 Q 20,12 28,20" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M 20,10 L 20,30 M 10,20 L 30,20" stroke={strokeColor} strokeWidth="1.5" />
          </svg>
        );
      case 5: // Gearbox multiplication
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <circle cx="15" cy="23" r="8" fill="none" stroke={strokeColor} strokeWidth="2" />
            <circle cx="26" cy="15" r="5" fill="none" stroke={strokeColor} strokeWidth="2" />
            <g stroke={strokeColor} strokeWidth="1.5">
              <line x1="15" y1="23" x2="15" y2="15" />
              <line x1="26" y1="15" x2="26" y2="10" />
            </g>
          </svg>
        );
      case 6: // Induction generator
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="8" y="10" width="24" height="20" rx="3" fill="none" stroke={strokeColor} strokeWidth="2.5" />
            <circle cx="20" cy="20" r="6" fill="none" stroke={strokeColor} strokeWidth="1.8" />
            <path d="M 20,14 L 20,26 M 14,20 L 26,20" stroke={strokeColor} strokeWidth="1.2" />
          </svg>
        );
      case 7: // Grid transmission
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <path d="M 8,34 L 16,10 L 24,10 L 32,34" fill="none" stroke={strokeColor} strokeWidth="2.5" />
            <line x1="11" y1="24" x2="29" y2="24" stroke={strokeColor} strokeWidth="1.8" />
          </svg>
        );
      default:
        break;
    }
  }

  if (sourceId === "hydro") {
    switch (stageId) {
      case 1: // Condensation
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <path d="M 10,14 C 12,8 28,8 30,14 C 34,14 34,22 30,22 C 28,25 12,25 10,22 C 6,22 6,14 10,14 Z" fill="none" stroke={strokeColor} strokeWidth="2.5" />
            <g fill={strokeColor} className={animTag ? "animate-bounce" : ""}>
              <circle cx="15" cy="28" r="1.5" />
              <circle cx="20" cy="32" r="1.5" />
              <circle cx="25" cy="27" r="1" />
            </g>
          </svg>
        );
      case 2: // Penstock
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="14" y="6" width="12" height="28" rx="2" fill="none" stroke={strokeColor} strokeWidth="2.5" />
            <line x1="14" y1="18" x2="26" y2="18" stroke={strokeColor} strokeWidth="2.5" />
            <circle cx="20" cy="18" r="2.5" fill={active ? strokeColor : "none"} />
          </svg>
        );
      case 3: // Jet stream
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <g stroke={strokeColor} strokeWidth="2.5" fill="none" strokeLinecap="round">
              <path d="M 5,12 Q 20,20 5,28" />
              <path d="M 15,12 Q 30,20 15,28" strokeOpacity="0.5" />
            </g>
          </svg>
        );
      case 4: // Impeller Spin
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <circle cx="20" cy="20" r="12" fill="none" stroke={strokeColor} strokeWidth="2" />
            <g className={animTag ? "origin-[20px_20px] animate-spin" : ""} style={{ animationDuration: "2s" }}>
              {[0, 90, 180, 270].map((deg, ix) => {
                const r = (deg * Math.PI) / 180;
                return (
                  <path
                    key={ix}
                    d={`M 20,20 L ${20 + Math.cos(r) * 11} ${20 + Math.sin(r) * 11}`}
                    stroke={strokeColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          </svg>
        );
      case 5: // Stator induction
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <circle cx="20" cy="20" r="13" stroke={strokeColor} strokeWidth="2.5" strokeDasharray="4,3" fill="none" />
            <circle cx="20" cy="20" r="5" fill={active ? strokeColor : "none"} stroke={strokeColor} strokeWidth="1.5" />
          </svg>
        );
      case 6: // Transformer
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="8" y="10" width="24" height="20" rx="4" fill="none" stroke={strokeColor} strokeWidth="2.5" />
            <path d="M 13,14 V 26 M 27,14 V 26" stroke={strokeColor} strokeWidth="2.5" />
            <line x1="13" y1="20" x2="27" y2="20" stroke={strokeColor} strokeWidth="1.5" />
          </svg>
        );
      case 7: // Residential Panel
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="10" y="8" width="20" height="24" rx="2" fill="none" stroke={strokeColor} strokeWidth="2.5" />
            <line x1="10" y1="16" x2="30" y2="16" stroke={strokeColor} strokeWidth="2" />
            <circle cx="20" cy="23" r="2.5" fill={strokeColor} />
          </svg>
        );
      default:
        break;
    }
  }

  if (sourceId === "thermal" || sourceId === "biomass" || sourceId === "nuclear") {
    switch (stageId) {
      case 1: // Primary Reactor heat / atomic / bio fuel
        if (sourceId === "nuclear") {
          return (
            <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
              <circle cx="20" cy="20" r="4" fill={strokeColor} />
              <circle cx="20" cy="20" r="14" fill="none" stroke={strokeColor} strokeWidth="2" strokeDasharray="4,4" className={animTag ? "origin-[20px_20px] animate-spin" : ""} />
              <circle cx="20" cy="20" r="9" fill="none" stroke={strokeColor} strokeWidth="1" />
            </svg>
          );
        } else if (sourceId === "biomass") {
          return (
            <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
              <path d="M 12,28 C 12,18 20,12 20,12 C 20,12 28,18 28,28 Z" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinejoin="round" />
              <line x1="20" y1="12" x2="20" y2="28" stroke={strokeColor} strokeWidth="1.5" />
            </svg>
          );
        } else {
          // Thermal fire
          return (
            <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
              <path d="M 11,28 C 11,20 20,10 20,10 C 20,10 29,20 29,28 C 29,32 25,34 20,34 C 15,34 11,32 11,28 Z" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M 16,28 C 16,23 20,16 20,16 C 20,16 24,23 24,28" fill="none" stroke={strokeColor} strokeWidth="1.8" />
            </svg>
          );
        }
      case 2: // Pressurized primary loops / Feedstock proccessing
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="8" y="10" width="24" height="20" rx="3" stroke={strokeColor} strokeWidth="2.5" fill="none" />
            <path d="M 14,14 L 26,26 M 26,14 L 14,26" stroke={strokeColor} strokeWidth="1.5" />
          </svg>
        );
      case 3: // Steam Generator boiler
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <circle cx="20" cy="20" r="12" stroke={strokeColor} strokeWidth="2" fill="none" />
            <path d="M 14,20 H 26" stroke={strokeColor} strokeWidth="2" />
            {animTag && (
              <g fill={strokeColor} className="animate-pulse">
                <circle cx="20" cy="12" r="1.5" />
                <circle cx="15" cy="15" r="1" />
                <circle cx="25" cy="16" r="1" />
              </g>
            )}
          </svg>
        );
      case 4: // Turbine blades rotation
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <circle cx="20" cy="20" r="13" fill="none" stroke={strokeColor} strokeWidth="2.5" />
            <g className={animTag ? "origin-[20px_20px] animate-spin" : ""} style={{ animationDuration: "1s" }}>
              {[0, 60, 120, 180, 240, 300].map((deg, ix) => {
                const r = (deg * Math.PI) / 180;
                return <line key={ix} x1="20" y1="20" x2={20 + Math.cos(r) * 11} y2={20 + Math.sin(r) * 11} stroke={strokeColor} strokeWidth="2" />;
              })}
            </g>
          </svg>
        );
      case 5: // Rotary alternator
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="10" y="12" width="20" height="16" rx="2" fill="none" stroke={strokeColor} strokeWidth="2.5" />
            <line x1="5" y1="20" x2="35" y2="20" stroke={strokeColor} strokeWidth="2" />
            <circle cx="20" cy="20" r="4" fill={strokeColor} />
          </svg>
        );
      case 6: // Coil magnetic AC induction
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <path d="M 10,20 Q 15,12 20,20 T 30,20" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="10" cy="20" r="2.5" fill={strokeColor} />
            <circle cx="30" cy="20" r="2.5" fill={strokeColor} />
          </svg>
        );
      case 7: // Condenser towers cooling recirc
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <path d="M 12,34 L 14,8 C 14,8 20,12 26,8 L 28,34" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinejoin="round" />
            <line x1="13" y1="28" x2="27" y2="28" stroke={strokeColor} strokeWidth="1.5" />
          </svg>
        );
      default:
        break;
    }
  }

  if (sourceId === "chemical") {
    switch (stageId) {
      case 1: // Reagents potential
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="12" y="8" width="16" height="24" rx="3" fill="none" stroke={strokeColor} strokeWidth="2.5" />
            <rect x="17" y="4" width="6" height="4" fill="currentColor" stroke={strokeColor} strokeWidth="1.5" />
            <line x1="16" y1="18" x2="24" y2="18" stroke={strokeColor} strokeWidth="2.5" />
            <circle cx="20" cy="25" r="2" fill={strokeColor} />
          </svg>
        );
      case 2: // Separator loop
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="9" y="10" width="22" height="20" rx="2" stroke={strokeColor} strokeWidth="2" fill="none" />
            <line x1="20" y1="10" x2="20" y2="30" stroke={strokeColor} strokeWidth="2" strokeDasharray="3,3" />
            <g fill={strokeColor} className={animTag ? "animate-pulse" : ""}>
              <circle cx="14" cy="20" r="1.5" />
              <circle cx="26" cy="20" r="1.5" />
            </g>
          </svg>
        );
      case 3: // Terminal release
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <circle cx="20" cy="20" r="13" fill="none" stroke={strokeColor} strokeWidth="2.5" />
            <g stroke={strokeColor} strokeWidth="2">
              <line x1="15" y1="15" x2="25" y2="25" />
              <line x1="25" y1="15" x2="15" y2="25" />
            </g>
          </svg>
        );
      case 4: // DC connection pipeline
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <path d="M 5,20 H 35" stroke={strokeColor} strokeWidth="3.5" />
            <path d="M 12,14 L 18,20 L 12,26" fill="none" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 22,14 L 28,20 L 22,26" fill="none" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case 5: // Transistor Inverter
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="8" y="8" width="24" height="24" rx="4" fill="none" stroke={strokeColor} strokeWidth="2.5" />
            <path d="M 12,20 C 14,14 16,14 18,20 C 20,26 22,26 24,20" fill="none" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 6: // AC grid wave resonance
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <path d="M 4,20 C 12,6 18,34 26,20 S 36,20 36,20" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          </svg>
        );
      case 7: // LED Driver
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="10" y="10" width="20" height="20" rx="4" fill="none" stroke={strokeColor} strokeWidth="2.5" />
            <rect x="15" y="15" width="10" height="10" rx="1.5" fill={active ? strokeColor : "currentColor"} />
            <line x1="7" y1="15" x2="10" y2="15" stroke={strokeColor} strokeWidth="1.5" />
            <line x1="7" y1="20" x2="10" y2="20" stroke={strokeColor} strokeWidth="1.5" />
            <line x1="30" y1="15" x2="33" y2="15" stroke={strokeColor} strokeWidth="1.5" />
            <line x1="30" y1="20" x2="33" y2="20" stroke={strokeColor} strokeWidth="1.5" />
          </svg>
        );
      default:
        break;
    }
  }

  if (sourceId === "mechanical") {
    switch (stageId) {
      case 1: // Muscle work
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <path d="M 5,20 Q 20,6 35,20" fill="none" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
            <circle cx="20" cy="20" r="5" stroke={strokeColor} strokeWidth="2.5" fill="none" />
          </svg>
        );
      case 2: // Gears teeth multiplier
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <circle cx="20" cy="20" r="10" fill="none" stroke={strokeColor} strokeWidth="2.2" />
            <circle cx="20" cy="20" r="3" fill="currentColor" />
            <g stroke={strokeColor} strokeWidth="2" className={animTag ? "origin-[20px_20px] animate-spin" : ""}>
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, ix) => {
                const r = (deg * Math.PI) / 180;
                return <line key={ix} x1={20 + Math.cos(r) * 10} y1={20 + Math.sin(r) * 10} x2={20 + Math.cos(r) * 13} y2={20 + Math.sin(r) * 13} />;
              })}
            </g>
          </svg>
        );
      case 3: // Dynamo shaft
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <line x1="6" y1="20" x2="34" y2="20" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
            <line x1="14" y1="12" x2="14" y2="28" stroke={strokeColor} strokeWidth="2.5" />
            <line x1="26" y1="12" x2="26" y2="28" stroke={strokeColor} strokeWidth="2.5" />
          </svg>
        );
      case 4: // Commutator smoothing
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <circle cx="20" cy="20" r="12" stroke={strokeColor} strokeWidth="2" fill="none" />
            <path d="M 12,20 C 16,16 24,16 28,20" stroke={strokeColor} strokeWidth="2" fill="none" />
          </svg>
        );
      case 5: // Transistor converter
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="7" y="10" width="26" height="20" rx="3" stroke={strokeColor} strokeWidth="2.5" fill="none" />
            <line x1="14" y1="20" x2="26" y2="20" stroke={strokeColor} strokeWidth="2" />
            <circle cx="20" cy="15" r="2.5" fill={strokeColor} />
          </svg>
        );
      case 6: // House Line Transmission
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <path d="M 4,28 Q 20,12 36,28" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          </svg>
        );
      case 7: // Filter driver
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="10" y="8" width="20" height="24" rx="4" stroke={strokeColor} strokeWidth="2.5" fill="none" />
            <path d="M 15,14 H 25" stroke={strokeColor} strokeWidth="2" />
            <path d="M 15,20 H 25" stroke={strokeColor} strokeWidth="2" opacity="0.6" />
          </svg>
        );
      default:
        break;
    }
  }

  if (sourceId === "electrical") {
    switch (stageId) {
      case 1: // Grid potential
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="6" y="12" width="28" height="16" rx="2" fill="none" stroke={strokeColor} strokeWidth="2" />
            <line x1="14" y1="12" x2="14" y2="28" stroke={strokeColor} strokeWidth="2" />
            <line x1="26" y1="12" x2="26" y2="28" stroke={strokeColor} strokeWidth="2" />
          </svg>
        );
      case 2: // High voltage transformer
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="9" y="8" width="22" height="24" rx="4" stroke={strokeColor} strokeWidth="2.5" fill="none" />
            <circle cx="15" cy="20" r="4.5" fill="none" stroke={strokeColor} strokeWidth="2" />
            <circle cx="25" cy="20" r="4.5" fill="none" stroke={strokeColor} strokeWidth="2" />
            <line x1="15" y1="20" x2="25" y2="20" stroke={strokeColor} strokeWidth="1.5" />
          </svg>
        );
      case 3: // High speed long transit
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <path d="M 4,20 C 14,10 26,30 36,20" fill="none" stroke={strokeColor} strokeWidth="3" />
          </svg>
        );
      case 4: // Step down safety drop
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <circle cx="20" cy="14" r="5" fill="none" stroke={strokeColor} strokeWidth="2.5" />
            <circle cx="20" cy="26" r="3.5" fill="none" stroke={strokeColor} strokeWidth="1.8" />
            <line x1="20" y1="19" x2="20" y2="225" stroke={strokeColor} strokeWidth="1.8" />
          </svg>
        );
      case 5: // Breaker box switch
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="11" y="8" width="18" height="24" rx="2" fill="none" stroke={strokeColor} strokeWidth="2.5" />
            <line x1="20" y1="12" x2="20" y2="28" stroke={strokeColor} strokeWidth="2" />
            <circle cx="20" cy="20" r="3" fill={strokeColor} />
          </svg>
        );
      case 6: // Sockets outlet
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <circle cx="20" cy="20" r="12" stroke={strokeColor} strokeWidth="2.2" fill="none" />
            <rect x="15" y="14" width="3" height="7" fill="currentColor" stroke={strokeColor} strokeWidth="1" />
            <rect x="22" y="14" width="3" height="7" fill="currentColor" stroke={strokeColor} strokeWidth="1" />
          </svg>
        );
      case 7: // Filter regulator
        return (
          <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
            <rect x="8" y="10" width="24" height="20" rx="3" stroke={strokeColor} strokeWidth="2.5" fill="none" />
            <circle cx="15" cy="20" r="3" fill={strokeColor} />
            <circle cx="25" cy="20" r="3" fill={strokeColor} />
          </svg>
        );
      default:
        break;
    }
  }

  // DEFAULT / STAGE 8 IS ALWAYS LIGHTBULB FILAMENT ENVELOPE (Lumen conversion)
  return (
    <svg viewBox="0 0 40 40" className={className} style={customGlowStyle}>
      {active && (
        <circle cx="20" cy="16" r="9" fill="rgba(251,191,36,0.18)" className="animate-pulse" />
      )}
      {/* Bulb Contours */}
      <path
        d="M 13,22 C 9,19 8,14 11,10 C 13,6 17,5 21,7 C 25,9 27,13 25,18 C 24,20 23,22 23,24 H 17 C 17,22 16,20 13,22 Z"
        fill={active ? "rgba(251, 191, 36, 0.1)" : "none"}
        stroke={active ? "#fbbf24" : strokeColor}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Core filament glowing elements */}
      <path
        d="M 16,16 Q 18,14 20,16 Q 22,18 24,16"
        fill="none"
        stroke={active ? "#ffffff" : strokeColor}
        strokeWidth={active ? "2" : "1.2"}
        className="transition-all duration-300"
      />
      <line x1="16" y1="16" x2="17" y2="24" stroke={strokeColor} strokeWidth="1" />
      <line x1="24" y1="16" x2="23" y2="24" stroke={strokeColor} strokeWidth="1" />
      <path d="M 16,24 H 24 M 17,27 H 23 M 18,30 H 22" stroke={strokeColor} strokeWidth="1.5" />
      <ellipse cx="20" cy="31" rx="1.5" ry="0.8" fill="currentColor" />
      {active && (
        <g stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" className="animate-pulse">
          <line x1="20" y1="3" x2="20" y2="1" />
          <line x1="33" y1="10" x2="35" y2="9" />
          <line x1="37" y1="16" x2="39" y2="16" />
          <line x1="7" y1="10" x2="5" y2="9" />
          <line x1="3" y1="16" x2="1" y2="16" />
        </g>
      )}
    </svg>
  );
}
