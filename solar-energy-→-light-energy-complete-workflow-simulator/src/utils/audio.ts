// Live Web Audio Synthesizer for Energy chimes
// Helps avoid CORS issues or static asset loads failing in sandbox.

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playEnergyChime(type: string, isMuted: boolean) {
  if (isMuted) return;

  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Helper to generate a single tone with frequency and volume ramp
    const playTone = (freq: number, start: number, duration: number, type: OscillatorType = "sine") => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration);
    };

    switch (type) {
      case "solar":
        // Gold / Bright Major Arpeggio: C5 -> E5 -> G5 -> C6
        playTone(523.25, now, 0.4, "sine");
        playTone(659.25, now + 0.08, 0.4, "sine");
        playTone(783.99, now + 0.16, 0.4, "sine");
        playTone(1046.50, now + 0.24, 0.6, "sine");
        break;

      case "wind":
        // Airy sweep: frequency ramp
        const oscWind = ctx.createOscillator();
        const gainWind = ctx.createGain();
        oscWind.type = "sine";
        oscWind.frequency.setValueAtTime(220, now);
        oscWind.frequency.exponentialRampToValueAtTime(880, now + 0.5);
        
        gainWind.gain.setValueAtTime(0, now);
        gainWind.gain.linearRampToValueAtTime(0.08, now + 0.15);
        gainWind.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        
        oscWind.connect(gainWind);
        gainWind.connect(ctx.destination);
        oscWind.start(now);
        oscWind.stop(now + 0.5);
        break;

      case "hydro":
        // Downward flowing bubbling tone: C5 -> G4 -> E4 -> C4
        playTone(987.77, now, 0.15, "triangle");
        playTone(783.99, now + 0.08, 0.15, "triangle");
        playTone(523.25, now + 0.16, 0.18, "triangle");
        playTone(392.00, now + 0.24, 0.35, "triangle");
        break;

      case "thermal":
        // Warm rich dual tone
        playTone(196.00, now, 0.6, "triangle");
        playTone(392.00, now, 0.6, "sine");
        break;

      case "nuclear":
        // Sci-fi metallic sound: ring-mod effect / close frequencies
        playTone(440, now, 0.4, "sine");
        playTone(445, now, 0.4, "triangle");
        playTone(880, now + 0.05, 0.5, "sine");
        break;

      case "biomass":
        // Woody major second: F4 and G4 combined
        playTone(349.23, now, 0.4, "triangle");
        playTone(392.00, now + 0.05, 0.45, "triangle");
        break;

      case "chemical":
        // Fast battery crackle: ascending sharp 16th notes
        playTone(600, now, 0.06, "sawtooth");
        playTone(700, now + 0.04, 0.06, "sawtooth");
        playTone(800, now + 0.08, 0.06, "sawtooth");
        playTone(900, now + 0.12, 0.15, "sine");
        break;

      case "mechanical":
        // Fast ticking cogs
        playTone(100, now, 0.04, "sawtooth");
        playTone(150, now + 0.05, 0.04, "sawtooth");
        playTone(200, now + 0.1, 0.04, "sawtooth");
        playTone(523.25, now + 0.15, 0.3, "sine");
        break;

      case "electrical":
        // Instant zap / high chime
        playTone(1200, now, 0.1, "sawtooth");
        playTone(600, now + 0.02, 0.05, "sine");
        playTone(1800, now + 0.05, 0.25, "sine");
        break;

      default:
        playTone(440, now, 0.3, "sine");
        break;
    }
  } catch (error) {
    console.warn("Audio Context is blocked or unsupported by browser:", error);
  }
}
