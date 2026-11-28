import { useState } from 'react'
import { today, useData } from './useData'
import TabBar, { type Tab } from './components/TabBar'
import TodayView from './components/TodayView'
import DrinksView from './components/DrinksView'
import HistoryView from './components/HistoryView'

// App samo izbere zaslon; stanje je v useData, prikaz v komponentah
export default function App() {
  const data = useData()
  const [tab, setTab] = useState<Tab>('today')
  const todayEntries = data.entries.filter((e) => e.date === today())

  return (
    <div className="mx-auto flex h-dvh max-w-[480px] flex-col bg-page pt-[env(safe-area-inset-top)] text-ink">
      <main className="min-h-0 flex-1 overflow-y-auto p-5">
        {!data.ready ? (
          <p className="text-muted">Nalaganje …</p>
        ) : tab === 'today' ? (
          <TodayView drinks={data.drinks} entries={todayEntries} goal={data.goal} onAdd={data.addEntry} onRemove={data.removeEntry} />
        ) : tab === 'drinks' ? (
          <DrinksView drinks={data.drinks} goal={data.goal} onAddDrink={data.addDrink} onRemoveDrink={data.removeDrink} onGoal={data.setGoal} />
        ) : (
          <HistoryView entries={data.entries} goal={data.goal} />
        )}
      </main>
      <TabBar tab={tab} onChange={setTab} />
    </div>
  )
}
