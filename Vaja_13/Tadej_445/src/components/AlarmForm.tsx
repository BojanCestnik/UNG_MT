import { useState } from "react";
import { DAY_NAMES, WEEK_ORDER, formatDays } from "../time";

type AlarmFormProps = {
  isFull: boolean;
  maxAlarms: number;
  onAdd: (time: string, label: string, days: number[]) => void;
};

function AlarmForm({ isFull, maxAlarms, onAdd }: AlarmFormProps) {
  const [time, setTime] = useState("07:00");
  const [label, setLabel] = useState("");
  const [days, setDays] = useState<number[]>([]);

  function toggleDay(day: number) {
    setDays(days.includes(day) ? days.filter((d) => d !== day) : [...days, day]);
  }

  function handleAdd() {
    onAdd(time, label, days);
    setLabel("");
  }

  return (
    <section className="rounded-3xl bg-white p-5 shadow-md">
      <div className="flex flex-wrap gap-2">
        <input
          type="time"
          value={time}
          onChange={(event) => setTime(event.target.value)}
          aria-label="Alarm time"
          className="min-h-11 w-32 rounded-2xl border-2 border-gray-200 px-3 tabular-nums"
        />
        <input
          type="text"
          value={label}
          maxLength={20}
          placeholder="Alarm"
          onChange={(event) => setLabel(event.target.value)}
          aria-label="Alarm label"
          className="min-h-11 min-w-32 flex-1 rounded-2xl border-2 border-gray-200 px-3"
        />
      </div>

      <div className="mt-3 flex justify-between">
        {WEEK_ORDER.map((day) => (
          <button
            key={day}
            aria-pressed={days.includes(day)}
            aria-label={DAY_NAMES[day]}
            onClick={() => toggleDay(day)}
            className={`h-11 w-11 rounded-full text-sm font-bold ${
              days.includes(day) ? "bg-accent text-gray-900" : "bg-gray-100 text-gray-600"
            }`}
          >
            {DAY_NAMES[day][0]}
          </button>
        ))}
      </div>
      <p className="mt-2 text-center text-sm text-gray-500">Repeat: {formatDays(days)}</p>

      <button
        onClick={handleAdd}
        disabled={isFull || time === ""}
        className="mt-3 min-h-11 w-full rounded-2xl bg-accent font-bold text-gray-900 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Add
      </button>
      {isFull && <p className="mt-2 text-center text-sm text-gray-500">Max {maxAlarms} alarms</p>}
    </section>
  );
}

export default AlarmForm;
