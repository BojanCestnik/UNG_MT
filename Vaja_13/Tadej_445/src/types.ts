export type Alarm = {
  id: string;
  time: string; // "HH:MM"
  label: string;
  enabled: boolean;
  days: number[]; // 0 = Sunday ... 6 = Saturday. Empty means "ring once".
  snoozedUntil: number | null; // timestamp in ms
};

export const SOUND_NAMES = ["beep", "chime", "buzzer"] as const;
export type SoundName = (typeof SOUND_NAMES)[number];

export type Settings = {
  use24Hour: boolean;
  snoozeMinutes: number;
  sound: SoundName;
  requirePuzzle: boolean;
};
