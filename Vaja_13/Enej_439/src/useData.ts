import { useEffect, useState } from 'react'
import type { Drink, Entry } from './types'
import { DEFAULT_DRINKS, DEFAULT_GOAL } from './drinks'
import { getAll, put, remove } from './db'

export const today = () => new Date().toLocaleDateString('sv-SE')

// Vse stanje aplikacije je tukaj; vsaka sprememba se takoj zapiše v bazo
export function useData() {
  const [drinks, setDrinks] = useState<Drink[]>([])
  const [entries, setEntries] = useState<Entry[]>([])
  const [goal, setGoalState] = useState(DEFAULT_GOAL)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        let saved = await getAll<Drink>('drinks')
        if (saved.length === 0) {
          await Promise.all(DEFAULT_DRINKS.map((d) => put('drinks', d)))
          saved = DEFAULT_DRINKS
        }
        const settings = await getAll<{ id: string; value: number }>('settings')
        setDrinks(saved)
        setEntries(await getAll<Entry>('entries'))
        setGoalState(settings.find((s) => s.id === 'goal')?.value ?? DEFAULT_GOAL)
      } catch {
        setDrinks(DEFAULT_DRINKS) // baza ni na voljo: aplikacija deluje v pomnilniku
      }
      setReady(true)
    }
    load()
  }, [])

  const addEntry = (drink: Drink, ml: number) => {
    const time = new Date().toLocaleTimeString('sl-SI', { hour: '2-digit', minute: '2-digit' })
    const entry: Entry = { id: Date.now(), date: today(), time, drinkId: drink.id, ml, eff: Math.round((ml * drink.factor) / 100) }
    setEntries((prev) => [...prev, entry])
    put('entries', entry)
  }
  const removeEntry = (id: number) => {
    setEntries((prev) => prev.filter((e) => e.id !== id))
    remove('entries', id)
  }
  const addDrink = (drink: Drink) => {
    setDrinks((prev) => [...prev, drink])
    put('drinks', drink)
  }
  const removeDrink = (id: string) => {
    setDrinks((prev) => prev.filter((d) => d.id !== id))
    remove('drinks', id)
  }
  const setGoal = (value: number) => {
    setGoalState(value)
    put('settings', { id: 'goal', value })
  }

  return { drinks, entries, goal, ready, addEntry, removeEntry, addDrink, removeDrink, setGoal }
}
