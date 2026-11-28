type Props = { value: number; goal: number }

export default function WaterGlass({ value, goal }: Props) {
  const percent = Math.min(100, Math.round((value / goal) * 100))
  return (
    <div className="flex items-center justify-center gap-6">
      <div
        role="img"
        aria-label={`Cilj je dosežen za ${percent} %`}
        className="relative h-[150px] w-[100px] flex-none overflow-hidden rounded-t-md rounded-b-[28px] border-4 border-accent bg-soft"
      >
        <div
          className="absolute inset-x-0 bottom-0 bg-accent transition-[height] duration-500 motion-reduce:transition-none"
          style={{ height: `${percent}%` }}
        />
      </div>
      <div>
        <div className="text-5xl leading-none font-extrabold">{value}</div>
        <p className="mt-1.5 text-muted">/ {goal} ml · {percent} %</p>
      </div>
    </div>
  )
}
