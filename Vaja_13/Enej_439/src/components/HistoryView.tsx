import type { Entry } from '../types'

type Props = { entries: Entry[]; goal: number }

export default function HistoryView({ entries, goal }: Props) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(Date.now() - (6 - i) * 864e5)
    const key = date.toLocaleDateString('sv-SE')
    const ml = entries.filter((e) => e.date === key).reduce((sum, e) => sum + e.eff, 0)
    return { key, ml, label: date.toLocaleDateString('sl-SI', { weekday: 'short' }) }
  })
  const max = Math.max(goal, ...days.map((d) => d.ml))
  const reached = days.filter((d) => d.ml >= goal).length

  return (
    <>
      <h1 className="mb-1 text-2xl font-extrabold">📊 Zgodovina</h1>
      <p className="text-muted">Zadnjih 7 dni · cilj dosežen {reached}×</p>
      <div className="relative mt-6 flex h-48 items-end gap-2">
        <div className="absolute inset-x-0 border-t-2 border-dashed border-accent" style={{ bottom: `${(goal / max) * 100}%` }} />
        {days.map((d) => (
          <div key={d.key} className="flex h-full flex-1 items-end">
            <div className="w-full rounded-t-lg bg-accent" style={{ height: `${(d.ml / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 text-center text-xs">
        {days.map((d) => (
          <div key={d.key} className="flex-1">
            <div className="font-bold">{d.label}</div>
            <div className="text-muted">{d.ml}</div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">Črtkana črta je dnevni cilj ({goal} ml). Prikazani so ml, ki štejejo za hidracijo.</p>
    </>
  )
}
