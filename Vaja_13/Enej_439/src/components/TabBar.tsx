export type Tab = 'today' | 'drinks' | 'history'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'today', label: 'Danes', icon: '💧' },
  { id: 'drinks', label: 'Pijače', icon: '🥤' },
  { id: 'history', label: 'Zgodovina', icon: '📊' },
]

type Props = { tab: Tab; onChange: (tab: Tab) => void }

export default function TabBar({ tab, onChange }: Props) {
  return (
    <nav className="flex border-t border-line bg-card pb-[env(safe-area-inset-bottom)]">
      {TABS.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          aria-current={tab === t.id ? 'page' : undefined}
          className={`flex h-16 flex-1 flex-col items-center justify-center text-xs font-bold ${tab === t.id ? 'text-accent' : 'text-muted'}`}
        >
          <span className="text-xl">{t.icon}</span>
          {t.label}
        </button>
      ))}
    </nav>
  )
}
