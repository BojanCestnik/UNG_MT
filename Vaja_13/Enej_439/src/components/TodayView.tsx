import { useState } from 'react'
import type { Drink, Entry } from '../types'
import { QUICK_ML } from '../drinks'
import WaterGlass from './WaterGlass'

type Props = {
  drinks: Drink[]
  entries: Entry[]
  goal: number
  onAdd: (drink: Drink, ml: number) => void
  onRemove: (id: number) => void
}

export default function TodayView({ drinks, entries, goal, onAdd, onRemove }: Props) {
  const [drinkId, setDrinkId] = useState('voda')
  const [ml, setMl] = useState(250)
  const drink = drinks.find((d) => d.id === drinkId) ?? drinks[0]
  const byId = new Map(drinks.map((d) => [d.id, d]))
  const total = entries.reduce((sum, e) => sum + e.eff, 0)
  const left = goal - total
  const valid = ml >= 1 && ml <= 3000
  const step = 'h-12 w-12 flex-none rounded-2xl bg-soft text-2xl font-extrabold'

  return (
    <>
      <h1 className="mb-4 text-2xl font-extrabold">💧 Vodni dnevnik</h1>
      <WaterGlass value={total} goal={goal} />
      <p className="mt-3 text-center font-bold" aria-live="polite">
        {left > 0 ? `Še ${left} ml do cilja` : 'Cilj dosežen! 🎉'}
      </p>

      <h2 className="mt-5 mb-2 font-extrabold">Pijača</h2>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {drinks.map((d) => (
          <button
            key={d.id}
            onClick={() => setDrinkId(d.id)}
            className={`flex-none rounded-2xl px-4 py-2.5 font-bold ${d.id === drink.id ? 'bg-accent text-on-accent' : 'bg-soft'}`}
          >
            {d.emoji} {d.name}
          </button>
        ))}
      </div>

      <h2 className="mt-5 mb-2 font-extrabold">Količina</h2>
      <div className="flex items-center gap-2">
        <button onClick={() => setMl(Math.max(0, ml - 10))} aria-label="Manj" className={step}>−</button>
        <input
          type="number"
          inputMode="numeric"
          value={ml === 0 ? '' : ml}
          onChange={(e) => setMl(Number(e.target.value))}
          aria-label="Količina v ml"
          className="h-12 min-w-0 flex-1 rounded-2xl border-2 border-line bg-card text-center text-xl font-extrabold"
        />
        <button onClick={() => setMl(ml + 10)} aria-label="Več" className={step}>+</button>
      </div>
      <div className="mt-2 flex gap-2 overflow-x-auto">
        {QUICK_ML.map((q) => (
          <button key={q} onClick={() => setMl(q)} className={`flex-none rounded-xl px-3 py-2 text-sm font-bold ${ml === q ? 'bg-accent text-on-accent' : 'bg-soft'}`}>
            {q}
          </button>
        ))}
      </div>

      <button
        onClick={() => onAdd(drink, ml)}
        disabled={!valid}
        className="mt-4 h-16 w-full rounded-2xl bg-accent text-lg font-extrabold text-on-accent disabled:opacity-45"
      >
        + Dodaj {ml} ml: {drink.name}
      </button>
      <p className="mt-1 text-center text-sm text-muted">Šteje {Math.round((ml * drink.factor) / 100)} ml ({drink.factor} %)</p>

      <h2 className="mt-5 mb-2 font-extrabold">Današnji zapisi</h2>
      {entries.length === 0 ? (
        <p className="text-muted">Še nič. Izberi pijačo in količino ter tapni Dodaj.</p>
      ) : (
        <ul>
          {[...entries].reverse().map((e) => {
            const d = byId.get(e.drinkId)
            return (
              <li key={e.id} className="flex items-center justify-between border-t border-line py-1.5">
                <span>
                  {d?.emoji ?? '🥤'} {d?.name ?? 'Pijača'} <span className="text-muted">· {e.time}</span>
                </span>
                <span className="flex items-center">
                  <span className="text-muted">{e.ml} ml</span>
                  <button onClick={() => onRemove(e.id)} aria-label="Izbriši zapis" className="h-10 w-10 text-muted">✕</button>
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
