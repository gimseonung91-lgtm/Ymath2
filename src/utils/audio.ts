let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getKoreanVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;
    // Prefer Windows default Korean voices (Heami, SunHi, InJoon) or any ko-KR voice
    const exactKoKR = voices.find(
      (v) => v.lang.toLowerCase() === 'ko-kr' || v.lang.toLowerCase() === 'ko_kr'
    );
    if (exactKoKR) return exactKoKR;
    const anyKo = voices.find((v) => v.lang.toLowerCase().startsWith('ko'));
    return anyKo || null;
  } catch {
    return null;
  }
}

// Pre-warm voices list for Windows Chromium/Edge
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  } catch {
    // Ignore
  }
}

export function speakText(text: string, ttsEnabled: boolean, force = false): void {
  if (!ttsEnabled && !force) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ko-KR';
    utterance.rate = 0.88;
    utterance.pitch = 1.05;
    const voice = getKoreanVoice();
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}

export interface DemoCancelSignal {
  cancelled: boolean;
}

export function speakAndWait(
  text: string,
  signal: DemoCancelSignal,
  forceSpeak = true,
  ttsEnabled = true
): Promise<void> {
  return new Promise((resolve) => {
    if (signal.cancelled) {
      resolve();
      return;
    }

    const fallbackMs = Math.max(1800, Math.min(6500, text.length * 145 + 600));

    if ((!ttsEnabled && !forceSpeak) || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      const tid = window.setTimeout(resolve, fallbackMs);
      void tid;
      return;
    }

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(safetyTimer);
      window.clearInterval(cancelPoll);
      resolve();
    };

    const safetyTimer = window.setTimeout(finish, fallbackMs);
    const cancelPoll = window.setInterval(() => {
      if (signal.cancelled) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
        finish();
      }
    }, 100);

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ko-KR';
      utterance.rate = 0.88;
      utterance.pitch = 1.05;
      const voice = getKoreanVoice();
      if (voice) utterance.voice = voice;

      utterance.onend = () => {
        window.setTimeout(finish, 220);
      };
      utterance.onerror = () => {
        finish();
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      finish();
    }
  });
}

export function waitDemo(ms: number, signal: DemoCancelSignal): Promise<boolean> {
  return new Promise((resolve) => {
    if (signal.cancelled) {
      resolve(false);
      return;
    }
    const checkStep = 80;
    let elapsed = 0;
    const timer = window.setInterval(() => {
      if (signal.cancelled) {
        window.clearInterval(timer);
        resolve(false);
        return;
      }
      elapsed += checkStep;
      if (elapsed >= ms) {
        window.clearInterval(timer);
        resolve(true);
      }
    }, checkStep);
  });
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

// Musical pentatonic/major scale frequencies for numbers 0..10
const NUMBER_FREQS = [
  261.63, // 0: C4
  293.66, // 1: D4
  329.63, // 2: E4
  349.23, // 3: F4
  392.0,  // 4: G4
  440.0,  // 5: A4
  493.88, // 6: B4
  523.25, // 7: C5
  587.33, // 8: D5
  659.25, // 9: E5
  783.99, // 10: G5
];

export function playNumberTone(soundEnabled: boolean, num: number): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const freq = NUMBER_FREQS[Math.max(0, Math.min(10, num))] || 440;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.24);
  } catch {
    // Ignore audio context issues
  }
}

export function playHopSound(soundEnabled: boolean, position: number): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const baseFreq = NUMBER_FREQS[Math.max(0, Math.min(10, position))] || 392;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * 0.72, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, ctx.currentTime + 0.11);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  } catch {
    // Ignore
  }
}

export function playCounterPop(soundEnabled: boolean, countIdx: number): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const freq = 340 + countIdx * 36;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.35, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.14);
  } catch {
    // Ignore
  }
}

export function playResultSound(soundEnabled: boolean, ok: boolean): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    if (ok) {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = ctx.currentTime + idx * 0.11;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.16, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.26);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.28);
      });
    } else {
      const notes = [329.63, 293.66];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = ctx.currentTime + idx * 0.14;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.1, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.22);
      });
    }
  } catch {
    // Ignore
  }
}
