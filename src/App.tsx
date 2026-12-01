import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import BoardBackdrop from '@/components/BoardBackdrop'
import BottomNav, { type Tab } from '@/components/BottomNav'
import Confetti from '@/components/Confetti'
import Toast, { type ToastState } from '@/components/Toast'
import { createSampleData } from '@/data/sampleData'
import { normalizeData } from '@/data/defaults'
import type { GameRecord, Player } from '@/data/types'
import { useInstallPrompt } from '@/hooks/useInstallPrompt'
import { useScoreboard } from '@/hooks/useScoreboard'
import { useTheme } from '@/hooks/useTheme'
import { formatWeekRange, todayKey, weekStartKey, weekTitle } from '@/lib/dates'
import { buildShareText } from '@/lib/share'
import { computeBadges, computeHallOfFame, computeStandings, gamesInWeek, listWeeks } from '@/lib/stats'
import BoardScreen from '@/screens/BoardScreen'
import FamilyScreen from '@/screens/FamilyScreen'
import CalendarScreen from '@/screens/CalendarScreen'
import LogGameSheet from '@/screens/LogGameSheet'
import LoreScreen from '@/screens/LoreScreen'
import ShareSheet from '@/screens/ShareSheet'

export default function App() {
  const { data, repository } = useScoreboard()
  const { players, games } = data
  const install = useInstallPrompt()
  const theme = useTheme()

  const today = todayKey()
  const currentWeek = weekStartKey(today)
  const weeks = useMemo(() => listWeeks(games, currentWeek), [games, currentWeek])

  const [tab, setTab] = useState<Tab>('board')
  const [selectedWeek, setSelectedWeek] = useState(currentWeek)
  const weekKey = weeks.includes(selectedWeek) ? selectedWeek : currentWeek
  const [logOpen, setLogOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [burst, setBurst] = useState(0)
  const [diceRoll, setDiceRoll] = useState(0)
  const [toast, setToast] = useState<ToastState | null>(null)
  const toastId = useRef(0)

  const weekGames = useMemo(() => gamesInWeek(games, weekKey), [games, weekKey])
  const standings = useMemo(() => computeStandings(players, weekGames), [players, weekGames])
  const hall = useMemo(() => computeHallOfFame(players, games, currentWeek), [players, games, currentWeek])
  const shareText = useMemo(
    () =>
      buildShareText({
        weekKey,
        isCurrentWeek: weekKey === currentWeek,
        standings,
        games: weekGames,
        badges: computeBadges(players, weekGames),
      }),
    [weekKey, currentWeek, standings, weekGames, players],
  )

  const notify = useCallback((next: Omit<ToastState, 'id'>) => setToast({ ...next, id: ++toastId.current }), [])
  const dismissToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [tab])

  const [logDate, setLogDate] = useState<string | undefined>(undefined)
  const openLog = (date?: string) => {
    setLogDate(date)
    setDiceRoll((n) => n + 1)
    window.setTimeout(() => setLogOpen(true), 420)
  }
  const closeLog = useCallback(() => setLogOpen(false), [])
  const closeShare = useCallback(() => setShareOpen(false), [])

  const saveGame = async (game: GameRecord) => {
    await repository.addGame(game)
    setLogOpen(false)
    setSelectedWeek(weekStartKey(game.date))
    // Stay on the calendar when back-filling past nights; otherwise show the podium.
    if (tab !== 'calendar') setTab('board')
    setBurst((n) => n + 1)
    navigator.vibrate?.([30, 40, 60])
    const winner = players.find((p) => p.id === game.placements[0])
    notify({ message: `${winner?.name ?? 'Winner'} takes the crown! +40`, detail: game.note || 'Game saved to the weekly tally' })
  }

  const deleteGame = async (game: GameRecord) => {
    await repository.deleteGame(game.id)
    notify({ message: 'Game removed', detail: 'Points taken off the board', action: { label: 'Undo', onClick: () => repository.addGame(game) } })
  }

  const updatePlayers = (next: Player[]) => repository.updatePlayers(next)

  const loadSample = async () => {
    await repository.replaceAll(createSampleData(players))
    setSelectedWeek(currentWeek)
    setTab('board')
    setBurst((n) => n + 1)
    notify({ message: 'Sample weeks loaded', detail: 'Reset anytime from the Family tab' })
  }

  const resetScores = async () => {
    const previous = data
    await repository.replaceAll({ ...data, games: [] })
    notify({ message: 'All scores cleared', detail: 'Player names were kept', action: { label: 'Undo', onClick: () => repository.replaceAll(previous) } })
  }

  const backup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `ludo-night-backup-${today}.json`
    link.click()
    URL.revokeObjectURL(url)
    notify({ message: 'Backup downloaded', detail: 'Open it on another phone with Restore' })
  }

  const restore = async (file: File) => {
    try {
      const parsed = normalizeData(JSON.parse(await file.text()))
      if (!parsed) throw new Error('invalid')
      await repository.replaceAll(parsed)
      notify({ message: 'Backup restored', detail: `${parsed.games.length} games are back on the board` })
    } catch {
      notify({ message: "That file didn't look like a backup", detail: 'Choose a ludo-night-backup .json file' })
    }
  }

  const weekProps = { weekKey, currentWeek, today, weeks, onWeekChange: setSelectedWeek }

  return (
    <div className="relative min-h-dvh">
      <BoardBackdrop />
      <div className="relative mx-auto min-h-dvh w-full max-w-[480px] px-4 pt-[calc(env(safe-area-inset-top)+1rem)] pb-[calc(env(safe-area-inset-bottom)+8rem)]">
        <main key={tab} className="animate-screen-in">
          {tab === 'board' && (
            <BoardScreen
              {...weekProps}
              players={players}
              standings={standings}
              weekGames={weekGames}
              hasAnyGames={games.length > 0}
              hall={hall}
              onShare={() => setShareOpen(true)}
              isDark={theme.resolved === 'dark'}
              onToggleTheme={() => theme.setPreference(theme.resolved === 'dark' ? 'light' : 'dark')}
              onLog={() => openLog()}
              onLoadSample={loadSample}
            />
          )}
          {tab === 'lore' && <LoreScreen {...weekProps} players={players} allGames={games} weekGames={weekGames} />}
          {tab === 'calendar' && <CalendarScreen players={players} games={games} today={today} onDelete={deleteGame} onLogForDate={openLog} />}
          {tab === 'family' && (
            <FamilyScreen
              players={players}
              gamesCount={games.length}
              storageLabel={repository.label}
              isShared={repository.isShared}
              install={install}
              theme={theme}
              onUpdatePlayers={updatePlayers}
              onShare={() => setShareOpen(true)}
              onBackup={backup}
              onRestore={restore}
              onLoadSample={loadSample}
              onReset={resetScores}
            />
          )}
        </main>
      </div>

      <BottomNav active={tab} onChange={setTab} onLog={() => openLog()} rollSignal={diceRoll} />
      <LogGameSheet open={logOpen} players={players} initialDate={logDate} onClose={closeLog} onSave={saveGame} />
      <ShareSheet open={shareOpen} onClose={closeShare} text={shareText} subtitle={`${weekTitle(weekKey, currentWeek)} · ${formatWeekRange(weekKey)}`} />
      <Toast toast={toast} onDismiss={dismissToast} />
      <Confetti burst={burst} />
    </div>
  )
}
