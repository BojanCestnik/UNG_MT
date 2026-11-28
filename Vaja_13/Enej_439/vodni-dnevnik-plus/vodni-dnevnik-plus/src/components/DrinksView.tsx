import { useState } from 'react'
import type { Drink } from '../types'

type Props = {
  drinks: Drink[]
  goal: number
  onAddDrink: (drink: Drink) => void
  onRemoveDrink: (id: string) => void
  onGoal: (ml: number) => void
}

export default function DrinksView({ drinks, goal, onAddDrink, onRemoveDrink, onGoal }: Props) {
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('🥤')
  const [factor, setFactor] = useState(90)
  const field = 'h-12 rounded-2xl border-2 border-line bg-card px-3 text-base'
  const step = 'h-12 w-12 flex-none rounded-2xl bg-soft text-2xl font-extrabold'

  const submit = () => {
    if (!name.trim()) return
    onAddDrink({ id: `d${Date.now()}`, name: name.trim(), emoji: emoji || '🥤', factor })
    setName('')
  }

  return (
    <>
      <h1 className="mb-4 text-2xl font-extrabold">🥤 Pijače</h1>

      <h2 className="mb-2 font-extrabold">Dnevni cilj</h2>
      <div className="flex items-center gap-2">
        <button onClick={() => onGoal(Math.max(500, goal - 250))} aria-label="Zmanjšaj cilj" className={step}>−</button>
        <p className="flex-1 text-center text-2xl font-extrabold">{goal} ml</p>
        <button onClick={() => onGoal(Math.min(6000, goal + 250))} aria-label="Povečaj cilj" className={step}>+</button>
      </div>

      <h2 className="mt-5 mb-2 font-extrabold">Moje pijače</h2>
      <ul>
        {drinks.map((d) => (
          <li key={d.id} className="flex items-center justify-between border-t border-line py-1.5">
            <span>
              {d.emoji} {d.name} <span className="text-muted">· šteje {d.factor} %</span>
            </span>
            {drinks.length > 1 && (
              <button onClick={() => onRemoveDrink(d.id)} aria-label={`Odstrani ${d.name}`} className="h-10 w-10 text-muted">✕</button>
            )}
          </li>
        ))}
      </ul>

      <h2 className="mt-5 mb-2 font-extrabold">Nova pijača</h2>
      <div className="flex gap-2">
        <input value={emoji} onChange={(e) => setEmoji(e.target.value)} maxLength={4} aria-label="Emoji" className={`${field} w-16 text-center`} />
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ime pijače" aria-label="Ime pijače" className={`${field} min-w-0 flex-1`} />
      </div>
      <label className="mt-3 block text-sm text-muted">
        Koliko šteje za hidracijo: {factor} %
        <input type="range" min={10} max={100} step={5} value={factor} onChange={(e) => setFactor(Number(e.target.value))} className="mt-1 w-full accent-accent" />
      </label>
      <button onClick={submit} disabled={!name.trim()} className="mt-3 h-14 w-full rounded-2xl bg-accent font-extrabold text-on-accent disabled:opacity-45">
        + Dodaj pijačo
      </button>
      <p className="mt-2 text-sm text-muted">Odstotki so približni in si jih nastavite sami.</p>
    </>
  )
}
