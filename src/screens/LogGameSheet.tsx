import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, Check, RotateCcw, Sparkles, X } from 'lucide-react'
import Pawn from '@/components/Pawn'
import PlaceBadge from '@/components/PlaceBadge'
import Sheet from '@/components/Sheet'
import { createId } from '@/data/defaults'
import type { GameRecord, Placement, Player, PlayerId } from '@/data/types'
import { addDays, dayOfMonth, formatDateLong, formatDayShort, todayKey } from '@/lib/dates'
import { PLACES, TOKENS } from '@/lib/scoring'

const QUICK_TAGS = ['Double 6 comeback!', 'Nail-biter finish', 'Triple capture chaos', 'Home stretch heartbreak', 'Safe-square standoff', 'Revenge served']

type Slots = (PlayerId | null)[]

interface LogGameSheetProps {
  open: boolean
  players: Player[]
  /** Pre-selected game night, e.g. a day tapped on the calendar. Defaults to today. */
  initialDate?: string
  onClose: () => void
  onSave: (game: GameRecord) => void
}

export default function LogGameSheet({ open, players, initialDate, onClose, onSave }: LogGameSheetProps) {
  const [slots, setSlots] = useState<Slots>([null, null, null, null])
  const [activeSlot, setActiveSlot] = useState(0)
  const [date, setDate] = useState(todayKey)
  const [note, setNote] = useState('')
  const [hopKey, setHopKey] = useState<Record<string, number>>({})

  useEffect(() => {
    if (!open) return
    setSlots([null, null, null, null])
    setActiveSlot(0)
    setDate(initialDate ?? todayKey())
    setNote('')
  }, [open, initialDate])

  const today = todayKey()
  const recentDays = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))

  const placedCount = slots.filter(Boolean).length
  const complete = placedCount === 4
  const firstEmpty = (s: Slots, after = -1) => {
    const next = s.findIndex((v, i) => v === null && i > after)
    return next === -1 ? s.findIndex((v) => v === null) : next
  }
  const byId = useMemo(() => Object.fromEntries(players.map((p) => [p.id, p])) as Record<PlayerId, Player>, [players])

  const assign = (id: PlayerId) => {
    const existing = slots.indexOf(id)
    if (existing !== -1) {
      // Tapping a placed pawn sends it back to the pool.
      const next = [...slots]
      next[existing] = null
      setSlots(next)
      setActiveSlot(existing)
      return
    }
    const target = slots[activeSlot] === null ? activeSlot : firstEmpty(slots)
    if (target === -1) return
    const next = [...slots]
    next[target] = id
    // Three placed means the last pawn's position is decided.
    const empties = next.flatMap((v, i) => (v === null ? [i] : []))
    if (empties.length === 1) {
      const remaining = players.find((p) => !next.includes(p.id))
      if (remaining) next[empties[0]] = remaining.id
    }
    setSlots(next)
    setActiveSlot(Math.max(0, firstEmpty(next, target)))
    setHopKey((h) => ({ ...h, [id]: (h[id] ?? 0) + 1 }))
    navigator.vibrate?.(12)
  }

  const tapSlot = (index: number) => {
    if (slots[index]) {
      const next = [...slots]
      next[index] = null
      setSlots(next)
    }
    setActiveSlot(index)
  }

  const save = () => {
    if (!complete) return
    onSave({ id: createId(), date, createdAt: Date.now(), placements: slots as Placement, note: note.trim() })
  }

  const footer = (
    <button
      type="button"
      onClick={save}
      disabled={!complete}
      className="tile press flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-ludo-red px-5 font-display text-[20px] text-white disabled:bg-ivory-deep disabled:text-ink-soft disabled:shadow-none"
    >
      {complete ? (
        <>
          <Check size={22} strokeWidth={3} /> Save game
        </>
      ) : (
        `Place ${4 - placedCount} more player${4 - placedCount === 1 ? '' : 's'}`
      )}
    </button>
  )

  return (
    <Sheet open={open} onClose={onClose} title="Log a game" subtitle="Tap players in the order they finished" footer={footer}>
      <div className="flex items-center justify-between pb-2">
        <p className="text-[13px] font-extrabold text-ink-soft">{placedCount} of 4 placed</p>
        {placedCount > 0 && (
          <button
            type="button"
            onClick={() => {
              setSlots([null, null, null, null])
              setActiveSlot(0)
            }}
            className="flex min-h-9 items-center gap-1 rounded-full px-2.5 text-[13px] font-extrabold text-ink-soft active:bg-ink/5"
          >
            <RotateCcw size={14} strokeWidth={2.6} /> Start over
          </button>
        )}
      </div>

      <ol className="space-y-2">
        {PLACES.map((place, index) => {
          const id = slots[index]
          const t = id ? TOKENS[id] : null
          const isActive = !id && index === activeSlot && !complete
          return (
            <li key={place.place}>
              <button
                type="button"
                onClick={() => tapSlot(index)}
                aria-label={id ? `${place.label}: ${byId[id].name}. Tap to clear.` : `${place.label} place, empty. Tap to fill next.`}
                className={`flex min-h-[60px] w-full items-center gap-3 rounded-2xl border-2 px-3 py-1.5 text-left transition-colors ${
                  id ? 'border-ink' : isActive ? 'animate-ring border-gold border-dashed bg-gold-soft/70' : 'border-dashed border-ink/25'
                }`}
                style={t ? { background: t.tint, boxShadow: '0 3px 0 0 var(--color-edge)' } : undefined}
              >
                <PlaceBadge index={index} size={36} />
                <div className="w-11 shrink-0">
                  <p className="font-display text-[18px] leading-none">{place.label}</p>
                  <p className="text-[11px] font-black text-ink-soft">+{place.points}</p>
                </div>
                {id ? (
                  <span key={`${id}-${index}`} className="flex min-w-0 flex-1 animate-pop items-center gap-2">
                    <Pawn color={id} size={30} />
                    <span className="truncate font-display text-[20px]">{byId[id].name}</span>
                  </span>
                ) : (
                  <span className={`flex-1 text-[14px] font-bold ${isActive ? 'text-ink' : 'text-ink-soft/70'}`}>
                    {isActive ? 'Tap a player below' : 'Empty'}
                  </span>
                )}
                {id && <X size={18} strokeWidth={2.6} className="shrink-0 text-ink-soft" aria-hidden="true" />}
              </button>
            </li>
          )
        })}
      </ol>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {players.map((p) => {
          const t = TOKENS[p.id]
          const placedAt = slots.indexOf(p.id)
          const placed = placedAt !== -1
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => assign(p.id)}
              aria-pressed={placed}
              aria-label={placed ? `${p.name}, placed ${PLACES[placedAt].label}. Tap to remove.` : `Place ${p.name}`}
              className="tile press relative flex min-h-[104px] min-w-0 flex-col items-center justify-end rounded-2xl px-1 pt-2 pb-2"
              style={{ background: placed ? 'var(--color-ivory-deep)' : t.tint, ['--edge' as string]: placed ? '#1F1A2E66' : t.dark }}
            >
              {placed && (
                <span className="absolute top-1.5 right-1.5 z-10 animate-pop rounded-full border-2 border-ink bg-paper px-1.5 text-[11px] leading-[18px] font-black">
                  {PLACES[placedAt].label}
                </span>
              )}
              <span key={hopKey[p.id] ?? 0} className={`block ${hopKey[p.id] ? 'animate-hop' : ''} ${placed ? 'opacity-40 grayscale-[35%]' : ''}`}>
                <Pawn color={p.id} size={40} />
              </span>
              <span className={`mt-1 w-full truncate text-center text-[13px] font-extrabold ${placed ? 'text-ink-soft' : ''}`}>{p.name}</span>
            </button>
          )
        })}
      </div>

      <div className="tile mt-5 p-3.5">
        <div className="flex items-center gap-2">
          <CalendarDays size={18} strokeWidth={2.5} className="shrink-0 text-ludo-blue" />
          <span className="text-[11px] font-black tracking-[0.12em] text-ink-soft uppercase">Game night</span>
          <span className="min-w-0 flex-1 truncate text-right text-[14px] font-extrabold">
            {formatDateLong(date)}
            {date === today ? ' · Tonight' : ''}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1" role="group" aria-label="Pick a recent day">
          {recentDays.map((d) => {
            const active = d === date
            return (
              <button
                key={d}
                type="button"
                onClick={() => setDate(d)}
                aria-pressed={active}
                aria-label={formatDateLong(d)}
                className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl border-2 transition-colors ${
                  active ? 'border-ink bg-ink text-ivory' : 'border-ink/15 bg-ivory'
                }`}
              >
                <span className={`text-[10px] font-black uppercase ${active ? 'text-ivory/70' : 'text-ink-soft'}`}>
                  {d === today ? 'Today' : formatDayShort(d)}
                </span>
                <span className="font-display text-[18px] leading-tight">{dayOfMonth(d)}</span>
              </button>
            )
          })}
        </div>
        <label className="mt-3 flex items-center gap-2">
          <span className="shrink-0 text-[13px] font-extrabold text-ink-soft">Older date:</span>
          <input
            type="date"
            value={date}
            max={today}
            onChange={(e) => e.target.value && e.target.value <= today && setDate(e.target.value)}
            aria-label="Pick any past date"
            className="relative h-11 min-w-0 flex-1 rounded-xl border-2 border-ink/15 bg-ivory px-3 text-[16px] font-bold outline-none focus:border-ink"
          />
        </label>
      </div>

      <div className="mt-4">
        <label htmlFor="match-note" className="flex items-center gap-1.5 text-[11px] font-black tracking-[0.12em] text-ink-soft uppercase">
          <Sparkles size={13} strokeWidth={2.6} /> Match note <span className="font-bold tracking-normal normal-case">(optional)</span>
        </label>
        <input
          id="match-note"
          value={note}
          maxLength={60}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Double 6 comeback!"
          enterKeyHint="done"
          className="mt-1.5 h-12 w-full rounded-2xl border-2 border-ink bg-paper px-4 text-[16px] font-bold outline-none placeholder:text-ink-soft/50 focus:shadow-[0_3px_0_0_#1F1A2E]"
        />
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {QUICK_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setNote((n) => (n === tag ? '' : tag))}
              aria-pressed={note === tag}
              className={`min-h-9 rounded-full border-2 px-3 text-[13px] font-bold transition-colors ${
                note === tag ? 'border-ink bg-gold' : 'border-ink/15 bg-paper text-ink-soft'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  )
}
