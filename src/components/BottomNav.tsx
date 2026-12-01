import { CalendarDays, Sparkles, Trophy, Users, type LucideIcon } from 'lucide-react'
import Dice3D from './Dice3D'

export type Tab = 'board' | 'lore' | 'calendar' | 'family'

const TABS: { id: Tab; label: string; icon: LucideIcon; color: string; onColor: string }[] = [
  { id: 'board', label: 'Board', icon: Trophy, color: '#D7263D', onColor: '#fff' },
  { id: 'lore', label: 'Lore', icon: Sparkles, color: '#13A05A', onColor: '#fff' },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays, color: '#2857D9', onColor: '#fff' },
  { id: 'family', label: 'Family', icon: Users, color: '#FFC21A', onColor: '#1F1A2E' },
]

interface BottomNavProps {
  active: Tab
  onChange: (tab: Tab) => void
  onLog: () => void
  rollSignal: number
}

export default function BottomNav({ active, onChange, onLog, rollSignal }: BottomNavProps) {
  const renderTab = (tab: (typeof TABS)[number]) => {
    const isActive = tab.id === active
    const Icon = tab.icon
    return (
      <button
        key={tab.id}
        type="button"
        onClick={() => onChange(tab.id)}
        aria-current={isActive ? 'page' : undefined}
        className="flex min-h-14 flex-col items-center justify-end gap-1 rounded-2xl pb-0.5"
      >
        <span
          className="flex h-8 w-12 items-center justify-center rounded-full transition-all duration-300"
          style={{
            background: isActive ? tab.color : 'transparent',
            color: isActive ? tab.onColor : 'var(--color-ink-soft)',
            boxShadow: isActive ? 'inset 0 0 0 2px var(--color-ink)' : 'none',
            transform: isActive ? 'translateY(-1px) scale(1.04)' : 'none',
          }}
        >
          <Icon size={19} strokeWidth={2.5} />
        </span>
        <span className={`text-[11px] leading-none ${isActive ? 'font-extrabold text-ink' : 'font-bold text-ink-soft'}`}>
          {tab.label}
        </span>
      </button>
    )
  }

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40" aria-label="Main">
      <div className="mx-auto max-w-[480px] px-3 pb-[max(env(safe-area-inset-bottom),0.625rem)]">
        <div className="tile grid grid-cols-5 items-end rounded-[26px] px-1 py-1.5">
          {TABS.slice(0, 2).map(renderTab)}
          <div className="flex flex-col items-center pb-0.5">
            <button
              type="button"
              onClick={onLog}
              aria-label="Log a game"
              className="press relative -mt-9 flex h-[70px] w-[70px] items-center justify-center rounded-full border-2 border-ink"
              style={{
                background: 'conic-gradient(from 45deg, #13A05A 0 25%, #FFC21A 0 50%, #2857D9 0 75%, #D7263D 0)',
                boxShadow: '0 4px 0 0 var(--color-edge)',
              }}
            >
              <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full border-2 border-ink bg-ivory">
                <Dice3D size={30} rollSignal={rollSignal} />
              </span>
            </button>
            <span className="mt-1.5 text-[11px] leading-none font-extrabold whitespace-nowrap text-ink" aria-hidden="true">
              Log game
            </span>
          </div>
          {TABS.slice(2).map(renderTab)}
        </div>
      </div>
    </nav>
  )
}
