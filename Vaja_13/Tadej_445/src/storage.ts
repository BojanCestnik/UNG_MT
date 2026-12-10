import { SOUND_NAMES } from "./types";
import type { Alarm, Settings, SoundName } from "./types";

const ALARMS_KEY = "sleepy-clock-pro-alarms";
const SETTINGS_KEY = "sleepy-clock-pro-settings";

export const DEFAULT_SETTINGS: Settings = {
  use24Hour: true,
  snoozeMinutes: 5,
  sound: "beep",
  requirePuzzle: false,
};

function isAlarm(value: unknown): value is Alarm {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.time === "string" &&
    /^\d{2}:\d{2}$/.test(item.time) &&
    typeof item.label === "string" &&
    typeof item.enabled === "boolean" &&
    Array.isArray(item.days) &&
    item.days.every((day) => typeof day === "number") &&
    (item.snoozedUntil === null || typeof item.snoozedUntil === "number")
  );
}

function isSettings(value: unknown): value is Settings {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.use24Hour === "boolean" &&
    typeof item.snoozeMinutes === "number" &&
    SOUND_NAMES.includes(item.sound as SoundName) &&
    typeof item.requirePuzzle === "boolean"
  );
}

function readJson(key: string): unknown {
  try {
    const saved = localStorage.getItem(key);
    return saved === null ? null : JSON.parse(saved);
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be blocked (private mode, full disk). The app still works without it.
  }
}

// Return the saved data, or an empty list / defaults if nothing valid is stored.
export function loadAlarms(): Alarm[] {
  const data = readJson(ALARMS_KEY);
  return Array.isArray(data) && data.every(isAlarm) ? data : [];
}

export function loadSettings(): Settings {
  const data = readJson(SETTINGS_KEY);
  return isSettings(data) ? data : DEFAULT_SETTINGS;
}

export function saveAlarms(alarms: Alarm[]): void {
  writeJson(ALARMS_KEY, alarms);
}

export function saveSettings(settings: Settings): void {
  writeJson(SETTINGS_KEY, settings);
}
