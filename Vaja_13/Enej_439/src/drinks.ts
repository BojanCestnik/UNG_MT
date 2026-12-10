import type { Drink } from './types'

export const DEFAULT_GOAL = 2000
export const QUICK_ML = [100, 200, 250, 330, 500]

// Približni privzeti odstotki; uporabnik lahko doda svoje pijače
export const DEFAULT_DRINKS: Drink[] = [
  { id: 'voda', name: 'Voda', emoji: '💧', factor: 100 },
  { id: 'caj', name: 'Čaj', emoji: '🍵', factor: 90 },
  { id: 'kava', name: 'Kava', emoji: '☕', factor: 80 },
  { id: 'sok', name: 'Sok', emoji: '🧃', factor: 85 },
  { id: 'mleko', name: 'Mleko', emoji: '🥛', factor: 90 },
]
