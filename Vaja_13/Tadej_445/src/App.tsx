import { useEffect, useMemo, useRef, useState } from "react";
import type { Alarm, Settings } from "./types";
import { loadAlarms, loadSettings, saveAlarms, saveSettings } from "./storage";
import { startBeeping, stopBeeping, unlockAudio } from "./sound";
import { formatCountdown, getNextRingTime } from "./time";
import Clock from "./components/Clock";
import AlarmForm from "./components/AlarmForm";
import AlarmList from "./components/AlarmList";
import RingingAlert from "./components/RingingAlert";
import SettingsPanel from "./components/SettingsPanel";

const MAX_ALARMS = 8;

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function App() {
  const [alarms, setAlarms] = useState<Alarm[]>(loadAlarms);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [now, setNow] = useState<Date>(() => new Date());
  const [ringingId, setRingingId] = useState<string | null>(null);

  // Remembers the last minute each alarm rang in, so it rings only once per minute.
  const lastRangRef = useRef<Record<string, string>>({});

  const sortedAlarms = useMemo(
    () => [...alarms].sort((a, b) => a.time.localeCompare(b.time)),
    [alarms],
  );
  const ringingAlarm = alarms.find((alarm) => alarm.id === ringingId);

  const nextRing = getNextRingTime(alarms, now);
  const nextAlarmText = nextRing
    ? `Next alarm in ${formatCountdown(nextRing.getTime() - now.getTime())}`
    : "No alarms set";

  // 1. Tick the clock every second. The cleanup stops the timer.
  useEffect(() => {
    const timerId = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  // 2. On every tick, check whether an alarm should start ringing.
  useEffect(() => {
    if (ringingId !== null) return; // only one alarm rings at a time

    const currentTime = now.toTimeString().slice(0, 5); // "HH:MM"
    const currentMinute = `${now.toDateString()} ${currentTime}`;

    for (const alarm of sortedAlarms) {
      if (!alarm.enabled) continue;

      if (alarm.snoozedUntil !== null) {
        if (now.getTime() >= alarm.snoozedUntil) {
          setRingingId(alarm.id);
          return;
        }
        continue; // still snoozing, ignore the normal time
      }

      const runsToday = alarm.days.length === 0 || alarm.days.includes(now.getDay());
      if (runsToday && alarm.time === currentTime && lastRangRef.current[alarm.id] !== currentMinute) {
        lastRangRef.current[alarm.id] = currentMinute;
        setRingingId(alarm.id);
        return;
      }
    }
  }, [now, sortedAlarms, ringingId]);

  // 3. Save the alarms to localStorage whenever they change.
  useEffect(() => {
    saveAlarms(alarms);
  }, [alarms]);

  // 4. Save the settings to localStorage whenever they change.
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // 5. Play the chosen sound while an alarm rings. The cleanup stops it when the alarm ends,
  // the sound setting changes, or the app unmounts.
  useEffect(() => {
    if (ringingId === null) return;
    startBeeping(settings.sound);
    return () => stopBeeping();
  }, [ringingId, settings.sound]);

  function handleAdd(time: string, label: string, days: number[]) {
    unlockAudio(); // first click: browsers now allow sound
    if (alarms.length >= MAX_ALARMS) return;
    const newAlarm: Alarm = {
      id: makeId(),
      time,
      label: label.trim() || "Alarm",
      enabled: true,
      days,
      snoozedUntil: null,
    };
    setAlarms([...alarms, newAlarm]);
  }

  function handleToggle(id: string) {
    setAlarms(
      alarms.map((alarm) =>
        alarm.id === id ? { ...alarm, enabled: !alarm.enabled, snoozedUntil: null } : alarm,
      ),
    );
    if (id === ringingId) setRingingId(null);
  }

  function handleDelete(id: string) {
    setAlarms(alarms.filter((alarm) => alarm.id !== id));
    if (id === ringingId) setRingingId(null);
  }

  function handleSnooze() {
    const snoozedUntil = Date.now() + settings.snoozeMinutes * 60 * 1000;
    setAlarms(alarms.map((alarm) => (alarm.id === ringingId ? { ...alarm, snoozedUntil } : alarm)));
    setRingingId(null);
  }

  // A "once" alarm (no repeat days) switches itself off after it was dismissed.
  function handleDismiss() {
    setAlarms(
      alarms.map((alarm) =>
        alarm.id === ringingId ? { ...alarm, snoozedUntil: null, enabled: alarm.days.length > 0 } : alarm,
      ),
    );
    setRingingId(null);
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-violet-100 p-4">
      <div className="flex w-full max-w-md flex-col gap-4">
        <h1 className="text-center text-xl font-bold text-gray-800">Sleepy Clock 🌙</h1>
        <Clock now={now} use24Hour={settings.use24Hour} nextAlarmText={nextAlarmText} />
        {ringingAlarm && (
          <RingingAlert
            alarm={ringingAlarm}
            use24Hour={settings.use24Hour}
            snoozeMinutes={settings.snoozeMinutes}
            requirePuzzle={settings.requirePuzzle}
            onSnooze={handleSnooze}
            onDismiss={handleDismiss}
          />
        )}
        <AlarmForm isFull={alarms.length >= MAX_ALARMS} maxAlarms={MAX_ALARMS} onAdd={handleAdd} />
        <AlarmList
          alarms={sortedAlarms}
          use24Hour={settings.use24Hour}
          onToggle={handleToggle}
          onDelete={handleDelete}
        />
        <p className="text-center text-sm text-gray-600">Keep this tab open for alarms to ring.</p>
        <SettingsPanel settings={settings} onChange={setSettings} />
      </div>
    </main>
  );
}

export default App;
