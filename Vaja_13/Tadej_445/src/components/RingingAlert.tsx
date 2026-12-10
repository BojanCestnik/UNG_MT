import { useState } from "react";
import type { Alarm } from "../types";
import { formatAlarmTime } from "../time";

type RingingAlertProps = {
  alarm: Alarm;
  use24Hour: boolean;
  snoozeMinutes: number;
  requirePuzzle: boolean;
  onSnooze: () => void;
  onDismiss: () => void;
};

// Two random numbers from 2 to 9.
function makePuzzle() {
  return { a: 2 + Math.floor(Math.random() * 8), b: 2 + Math.floor(Math.random() * 8) };
}

function RingingAlert({ alarm, use24Hour, snoozeMinutes, requirePuzzle, onSnooze, onDismiss }: RingingAlertProps) {
  // This component is created fresh every time an alarm starts ringing, so each ring gets a new puzzle.
  const [puzzle] = useState(makePuzzle);
  const [answer, setAnswer] = useState("");
  const canDismiss = !requirePuzzle || Number(answer) === puzzle.a + puzzle.b;

  return (
    <section
      role="alert"
      className="animate-gentle-pulse rounded-3xl bg-accent p-6 text-center text-gray-900 shadow-md motion-reduce:animate-none"
    >
      <p className="font-bold">{alarm.label}</p>
      <p className="text-4xl font-bold tabular-nums">{formatAlarmTime(alarm.time, use24Hour)}</p>

      {requirePuzzle && (
        <label className="mt-4 block text-sm font-bold">
          Solve to dismiss: {puzzle.a} + {puzzle.b} =
          <input
            inputMode="numeric"
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            className="ml-2 min-h-11 w-20 rounded-2xl bg-white px-3 text-center text-lg"
          />
        </label>
      )}

      <div className="mt-4 flex gap-2">
        <button onClick={onSnooze} className="min-h-11 flex-1 rounded-2xl bg-white font-bold">
          Snooze {snoozeMinutes} min
        </button>
        <button
          onClick={onDismiss}
          disabled={!canDismiss}
          className="min-h-11 flex-1 rounded-2xl bg-gray-900 font-bold text-white disabled:opacity-40"
        >
          Dismiss
        </button>
      </div>
    </section>
  );
}

export default RingingAlert;
