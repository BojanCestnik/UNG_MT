import type { SoundName } from "./types";

type SoundPreset = { wave: OscillatorType; notes: number[]; volume: number };

const PRESETS: Record<SoundName, SoundPreset> = {
  beep: { wave: "sine", notes: [880], volume: 0.25 },
  chime: { wave: "triangle", notes: [660, 880, 1100], volume: 0.25 },
  buzzer: { wave: "square", notes: [220, 220], volume: 0.08 },
};
const NOTE_SPACING = 0.25; // seconds between the notes of one pattern
const REPEAT_MS = 1200; // how often the pattern repeats while ringing

let audioContext: AudioContext | null = null;
let repeatTimer: number | null = null;

// Call this from a click handler: browsers block audio before the user interacts.
export function unlockAudio(): void {
  if (audioContext === null) audioContext = new AudioContext();
  if (audioContext.state === "suspended") void audioContext.resume();
}

function playNote(frequency: number, wave: OscillatorType, volume: number, start: number): void {
  if (audioContext === null) return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = wave;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.02);
  gain.gain.linearRampToValueAtTime(0, start + 0.2);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + 0.25);
}

function playPattern(sound: SoundName): void {
  if (audioContext === null) return;
  const { wave, notes, volume } = PRESETS[sound];
  const start = audioContext.currentTime;
  notes.forEach((frequency, index) => playNote(frequency, wave, volume, start + index * NOTE_SPACING));
}

// Plays the sound once, so the user can hear it in the settings.
export function previewSound(sound: SoundName): void {
  unlockAudio();
  playPattern(sound);
}

export function startBeeping(sound: SoundName): void {
  stopBeeping();
  playPattern(sound);
  repeatTimer = window.setInterval(() => playPattern(sound), REPEAT_MS);
}

export function stopBeeping(): void {
  if (repeatTimer !== null) {
    window.clearInterval(repeatTimer);
    repeatTimer = null;
  }
}
