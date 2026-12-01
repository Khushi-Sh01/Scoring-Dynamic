import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, Cloud, Download, HardDrive, MessageCircle, Moon, Palette, RotateCcw, Smartphone, Sparkles, Sun, SunMoon, Upload } from 'lucide-react'
import Pawn from '@/components/Pawn'
import ScreenHeader, { SectionTitle } from '@/components/ScreenHeader'
import { TITLE_PRESETS, type Player } from '@/data/types'
import type { ThemeControls, ThemePreference } from '@/hooks/useTheme'
import { TOKENS } from '@/lib/scoring'

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: ReactNode }[] = [
  { value: 'light', label: 'Light', icon: <Sun size={18} strokeWidth={2.6} /> },
  { value: 'dark', label: 'Dark', icon: <Moon size={18} strokeWidth={2.6} /> },
  { value: 'system', label: 'Auto', icon: <SunMoon size={18} strokeWidth={2.6} /> },
]

function PlayerEditor({ player, onChange }: { player: Player; onChange: (player: Player) => void }) {
  const [draft, setDraft] = useState(player.name)
  const isPreset = (TITLE_PRESETS as readonly string[]).includes(player.honorific)
  const [customTitle, setCustomTitle] = useState(isPreset ? '' : player.honorific)
  const t = TOKENS[player.id]
  const inputId = `player-${player.id}`

  useEffect(() => setDraft(player.name), [player.name])
  useEffect(() => setCustomTitle(isPreset ? '' : player.honorific), [player.honorific, isPreset])

  const commit = () => {
    const name = draft.trim()
    if (!name) setDraft(player.name)
    else if (name !== player.name) onChange({ ...player, name })
  }
  const commitTitle = () => {
    const title = customTitle.trim()
    if (title && title !== player.honorific) onChange({ ...player, honorific: title })
  }

  return (
    <li className="tile flex items-center gap-3 p-3">
      <div className="flex h-[76px] w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-ink" style={{ background: t.tint }}>
        <Pawn color={player.id} size={40} />
      </div>
      <div className="min-w-0 flex-1">
        <label htmlFor={inputId} className="text-[11px] font-black tracking-[0.12em] uppercase" style={{ color: t.text }}>
          {t.colorName}
        </label>
        <input
          id={inputId}
          value={draft}
          maxLength={18}
          autoComplete="off"
          enterKeyHint="done"
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          className="mt-0.5 h-11 w-full rounded-xl border-2 border-ink/15 bg-ivory px-3 font-display text-[20px] outline-none focus:border-ink"
        />
        <p className="mt-2.5 text-[11px] font-extrabold text-ink-soft">
          Badge title: <span className="text-ink">"{player.honorific} of 40s"</span>
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5" role="group" aria-label={`${player.name}'s badge title`}>
          {TITLE_PRESETS.map((h) => (
            <button
              key={h}
              type="button"
              aria-pressed={player.honorific === h}
              onClick={() => onChange({ ...player, honorific: h })}
              className={`h-9 rounded-full border-2 px-3 text-[12px] font-extrabold transition-colors ${
                player.honorific === h ? 'border-ink bg-ink text-ivory' : 'border-ink/15 text-ink-soft'
              }`}
            >
              {h}
            </button>
          ))}
          <input
            value={customTitle}
            maxLength={12}
            placeholder="Custom…"
            aria-label={`Custom badge title for ${player.name}`}
            enterKeyHint="done"
            onChange={(e) => setCustomTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            className={`h-9 w-24 rounded-full border-2 px-3 text-[16px] font-extrabold outline-none placeholder:text-ink-soft/50 focus:border-ink ${
              !isPreset ? 'border-ink bg-ink text-ivory' : 'border-ink/15 bg-ivory'
            }`}
          />
        </div>
      </div>
    </li>
  )
}

function ConfirmButton({ label, confirmLabel, icon, onConfirm, danger }: { label: string; confirmLabel: string; icon: ReactNode; onConfirm: () => void; danger?: boolean }) {
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!armed) return
    const timer = window.setTimeout(() => setArmed(false), 3500)
    return () => window.clearTimeout(timer)
  }, [armed])
  return (
    <button
      type="button"
      onClick={() => {
        if (armed) {
          setArmed(false)
          onConfirm()
        } else setArmed(true)
      }}
      className={`tile press flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 text-[15px] font-extrabold ${
        armed ? (danger ? 'bg-ludo-red text-white' : 'bg-gold') : ''
      }`}
    >
      {icon} {armed ? confirmLabel : label}
    </button>
  )
}

interface FamilyScreenProps {
  players: Player[]
  gamesCount: number
  storageLabel: string
  isShared: boolean
  install: { canInstall: boolean; installed: boolean; install: () => void }
  theme: ThemeControls
  onUpdatePlayers: (players: Player[]) => void
  onShare: () => void
  onBackup: () => void
  onRestore: (file: File) => void
  onLoadSample: () => void
  onReset: () => void
}

export default function FamilyScreen(props: FamilyScreenProps) {
  const { players, gamesCount, storageLabel, isShared, install, theme } = props
  const fileRef = useRef<HTMLInputElement>(null)
  const updatePlayer = (next: Player) => props.onUpdatePlayers(players.map((p) => (p.id === next.id ? next : p)))

  return (
    <>
      <ScreenHeader kicker="Players, sharing & backups" title="The Family" />

      <ul className="space-y-3">
        {players.map((p) => (
          <PlayerEditor key={p.id} player={p} onChange={updatePlayer} />
        ))}
      </ul>

      <SectionTitle icon={<Palette size={20} strokeWidth={2.6} className="text-ludo-yellow" />} title="Appearance" />
      <div className="flex rounded-2xl border-2 border-ink bg-paper p-1" role="radiogroup" aria-label="Theme">
        {THEME_OPTIONS.map((option) => {
          const active = theme.preference === option.value
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => theme.setPreference(option.value)}
              className={`flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-xl text-[14px] font-extrabold transition-colors ${
                active ? 'bg-ink text-ivory' : 'text-ink-soft'
              }`}
            >
              {option.icon} {option.label}
            </button>
          )
        })}
      </div>
      <p className="mt-2 px-1 text-[12px] font-bold text-ink-soft">Auto follows your phone's light or dark setting.</p>

      <SectionTitle icon={<MessageCircle size={20} strokeWidth={2.6} className="text-ludo-green" />} title="Share" />
      <button
        type="button"
        onClick={props.onShare}
        className="tile press flex min-h-16 w-full items-center gap-3 rounded-2xl bg-ludo-green px-4 text-left text-white"
      >
        <MessageCircle size={24} strokeWidth={2.4} className="shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[19px] leading-tight">Share weekly summary</span>
          <span className="block text-[13px] font-semibold text-white/85">WhatsApp-ready scoreboard text</span>
        </span>
      </button>

      <SectionTitle icon={<Smartphone size={20} strokeWidth={2.6} className="text-ludo-blue" />} title="Home screen app" />
      <div className="tile p-4">
        {install.installed ? (
          <p className="flex items-center gap-2 text-[15px] font-extrabold">
            <Check size={20} strokeWidth={3} className="text-ludo-green" /> Installed on this phone
          </p>
        ) : install.canInstall ? (
          <button
            type="button"
            onClick={install.install}
            className="tile press flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-ludo-blue px-4 font-extrabold text-white"
          >
            <Smartphone size={19} strokeWidth={2.5} /> Install Ludo Night
          </button>
        ) : (
          <ol className="space-y-2.5 text-[14px] font-semibold">
            <li className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-ludo-blue/15 font-display text-[14px]">1</span>
              <span>
                <b className="font-extrabold">iPhone (Safari):</b> tap Share, then <b className="font-extrabold">Add to Home Screen</b>.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-ludo-green/15 font-display text-[14px]">2</span>
              <span>
                <b className="font-extrabold">Android (Chrome):</b> open the menu, then <b className="font-extrabold">Install app</b>.
              </span>
            </li>
          </ol>
        )}
      </div>

      <SectionTitle icon={<HardDrive size={20} strokeWidth={2.6} className="text-ludo-red" />} title="Scores & backup" />
      <div className="tile p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-gold-soft">
            {isShared ? <Cloud size={19} strokeWidth={2.5} /> : <HardDrive size={19} strokeWidth={2.5} />}
          </span>
          <div className="min-w-0">
            <p className="font-display text-[18px] leading-tight">Saved on {storageLabel.toLowerCase()}</p>
            <p className="mt-0.5 text-[13px] font-semibold text-ink-soft">
              {isShared
                ? 'Live sync is on: every phone sees new games instantly.'
                : `${gamesCount} game${gamesCount === 1 ? '' : 's'} auto-saved. Use a backup file to move scores to another phone.`}
            </p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button type="button" onClick={props.onBackup} className="tile press flex min-h-12 items-center justify-center gap-2 rounded-2xl px-3 text-[14px] font-extrabold">
            <Download size={18} strokeWidth={2.5} /> Backup
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="tile press flex min-h-12 items-center justify-center gap-2 rounded-2xl px-3 text-[14px] font-extrabold"
          >
            <Upload size={18} strokeWidth={2.5} /> Restore
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) props.onRestore(file)
              e.target.value = ''
            }}
          />
        </div>
      </div>

      <div className="mt-5 space-y-2.5">
        <ConfirmButton
          label="Load sample weeks"
          confirmLabel={gamesCount ? 'Tap again: replaces all games' : 'Tap again to load'}
          icon={<Sparkles size={18} strokeWidth={2.5} />}
          onConfirm={props.onLoadSample}
        />
        <ConfirmButton
          label="Reset all scores"
          confirmLabel="Tap again to erase every game"
          icon={<RotateCcw size={18} strokeWidth={2.5} />}
          onConfirm={props.onReset}
          danger
        />
      </div>
      <p className="mt-6 text-center text-[12px] font-bold text-ink-soft">1st 40 · 2nd 30 · 3rd 20 · 4th 10 points per game</p>
    </>
  )
}
