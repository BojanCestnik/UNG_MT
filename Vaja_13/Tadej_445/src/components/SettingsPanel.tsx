import type { Settings } from "../types";
import { SOUND_NAMES } from "../types";
import { previewSound } from "../sound";
import Switch from "./Switch";

type SettingsPanelProps = {
  settings: Settings;
  onChange: (next: Settings) => void;
};

const SNOOZE_OPTIONS = [5, 10, 15];

function chipClass(selected: boolean): string {
  return `min-h-11 flex-1 rounded-2xl font-bold ${selected ? "bg-accent text-gray-900" : "bg-gray-100 text-gray-600"}`;
}

function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  return (
    <details className="rounded-3xl bg-white shadow-md">
      <summary className="cursor-pointer px-5 py-3 font-bold text-gray-800">Settings</summary>

      <div className="space-y-4 px-5 pb-5">
        <div className="flex items-center justify-between">
          <span className="text-gray-700">24-hour clock</span>
          <Switch
            checked={settings.use24Hour}
            label="24-hour clock"
            onChange={() => onChange({ ...settings, use24Hour: !settings.use24Hour })}
          />
        </div>

        <div>
          <p className="mb-2 text-sm text-gray-500">Snooze length</p>
          <div className="flex gap-2">
            {SNOOZE_OPTIONS.map((minutes) => (
              <button
                key={minutes}
                aria-pressed={settings.snoozeMinutes === minutes}
                onClick={() => onChange({ ...settings, snoozeMinutes: minutes })}
                className={chipClass(settings.snoozeMinutes === minutes)}
              >
                {minutes} min
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm text-gray-500">Alarm sound (tap to preview)</p>
          <div className="flex gap-2">
            {SOUND_NAMES.map((sound) => (
              <button
                key={sound}
                aria-pressed={settings.sound === sound}
                onClick={() => {
                  onChange({ ...settings, sound });
                  previewSound(sound);
                }}
                className={`${chipClass(settings.sound === sound)} capitalize`}
              >
                {sound}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-gray-700">Solve a puzzle to dismiss</span>
          <Switch
            checked={settings.requirePuzzle}
            label="Solve a puzzle to dismiss"
            onChange={() => onChange({ ...settings, requirePuzzle: !settings.requirePuzzle })}
          />
        </div>
      </div>
    </details>
  );
}

export default SettingsPanel;
