import type { Alarm } from "./types";

export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Monday first

export const pad = (n: number): string => String(n).padStart(2, "0");

// "19:30" -> "19:30" (24-hour) or "7:30 PM" (12-hour)
export function formatAlarmTime(time: string, use24Hour: boolean): string {
  if (use24Hour) return time;
  const [hours, minutes] = time.split(":").map(Number);
  return `${hours % 12 || 12}:${pad(minutes)} ${hours < 12 ? "AM" : "PM"}`;
}

// [] -> "Once", all seven days -> "Every day", otherwise "Mon Wed Fri"
export function formatDays(days: number[]): string {
  if (days.length === 0) return "Once";
  if (days.length === 7) return "Every day";
  return WEEK_ORDER.filter((day) => days.includes(day))
    .map((day) => DAY_NAMES[day])
    .join(" ");
}

// Finds the soonest moment an enabled alarm will ring, or null if there is none.
export function getNextRingTime(alarms: Alarm[], now: Date): Date | null {
  let soonest: Date | null = null;

  for (const alarm of alarms) {
    if (!alarm.enabled) continue;

    let candidate: Date | null = null;
    if (alarm.snoozedUntil !== null) {
      candidate = new Date(alarm.snoozedUntil);
    } else {
      const [hours, minutes] = alarm.time.split(":").map(Number);
      // Look at today and the next 7 days until we find an allowed day in the future.
      for (let offset = 0; offset < 8 && candidate === null; offset++) {
        const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hours, minutes);
        const dayAllowed = alarm.days.length === 0 || alarm.days.includes(day.getDay());
        if (dayAllowed && day.getTime() > now.getTime()) candidate = day;
      }
    }

    if (candidate !== null && (soonest === null || candidate.getTime() < soonest.getTime())) {
      soonest = candidate;
    }
  }
  return soonest;
}

export function formatCountdown(ms: number): string {
  const totalMinutes = Math.ceil(ms / 60000);
  if (totalMinutes < 1) return "less than a minute";
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${pad(minutes)}m` : `${minutes}m`;
}
