import { pad } from "../time";

type ClockProps = {
  now: Date;
  use24Hour: boolean;
  nextAlarmText: string;
};

function Clock({ now, use24Hour, nextAlarmText }: ClockProps) {
  const hours = use24Hour ? pad(now.getHours()) : String(now.getHours() % 12 || 12);
  const time = `${hours}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const suffix = use24Hour ? "" : now.getHours() < 12 ? "AM" : "PM";
  const weekday = now.toLocaleDateString("en-GB", { weekday: "long" });
  const dayAndMonth = now.toLocaleDateString("en-GB", { day: "numeric", month: "long" });

  return (
    <section className="rounded-3xl bg-white p-6 text-center shadow-md">
      <p className="text-6xl font-bold tabular-nums text-gray-800">
        {time}
        {suffix && <span className="ml-2 text-2xl">{suffix}</span>}
      </p>
      <p className="mt-2 text-gray-500">
        {weekday}, {dayAndMonth}
      </p>
      <p className="mt-3 text-sm font-bold text-gray-700">{nextAlarmText}</p>
    </section>
  );
}

export default Clock;
