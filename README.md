# Ludo Night · Family Scorekeeper

A mobile-first, installable scorekeeper for nightly family Ludo games. Log the finishing order in three taps, watch the weekly podium update live, and crown a Weekly Champion every Sunday.

**Scoring:** 1st = 40 · 2nd = 30 · 3rd = 20 · 4th (Wooden Spoon) = 10 points per game. Weeks run Monday to Sunday.

## Features

- **Quick-log sheet**: tap pawns in finishing order (duplicates are impossible, and the 4th place fills itself), add an optional fun tag, and pick the date from the last 7 days or any older date (defaults to tonight). Saving fires confetti and a toast.
- **Board**: Hall of Fame champion banner, a four-step live podium, weekly tally (points, games, wins, average) and a list of past champions. Switch weeks with the arrows or the dropdown.
- **Lore**: cumulative points-per-night race chart, plus four badges (King/Queen of 40s, Consistency Champ, Comeback Kid, Wooden Spoon Survivor), head-to-head rivalries and win streaks, for the selected week or all time.
- **Calendar**: month view with the winner of each day, a weekly champion column, current winning streaks, and per-day results. Tap any past day to log a game for it.
- **Family**: rename players, pick a badge title (King, Queen, Boss, Legend, Champ, Ace or custom), share a WhatsApp-ready summary, install to the home screen, and back up or restore scores.
- **Light, Dark or Auto theme**: switch on the Family tab (or the sun/moon button on the Board). Auto follows the phone's setting.
- **Offline & installable**: web manifest, home-screen icons and a service worker.

## Project layout

```
src/
  data/            storage boundary (swap localStorage for a cloud store here)
    types.ts         Player, GameRecord, ScoreboardData
    repository.ts    ScoreRepository interface used by the whole UI
    localRepository.ts  localStorage adapter (default)
    index.ts         picks the active repository  <- one line to change
  lib/             pure logic: scoring, weeks, standings, badges, share text
  components/      pawn SVG, 3D dice, podium, chart, sheets, nav…
  screens/         Board, Lore, Calendar, Family, Log Game, Share
public/            manifest, icons, service worker
```

## Run locally

```bash
pnpm install
pnpm dev        # http://localhost:8443
pnpm build      # production build in dist/
```

Requires Node 22 and pnpm 10 (see `.mise.toml`).

## Upload to GitHub (no Git needed)

Drag these into GitHub's **Add file → Upload files** page, replacing existing files:

`src/` · `public/` · `index.html` · `package.json` · `pnpm-lock.yaml` · `tsconfig.json` · `vite.config.ts` · `vercel.json` · `netlify.toml` · `README.md`

Don't upload `node_modules/` or `dist/`. Hidden items such as `.figma/` are skipped by GitHub's uploader, which is fine: the build no longer needs them (`vite.config.ts` has built-in defaults).

## Deploy for free

### Option A: Vercel

1. Push this folder to a GitHub repository.
2. Go to vercel.com and choose **Add New… → Project**, then import the repository.
3. Vercel detects Vite automatically. Build command: `pnpm build`. Output directory: `dist`.
4. Click **Deploy**. You get a URL like `https://ludo-night.vercel.app`.

### Option B: Netlify

1. Push to GitHub, then go to app.netlify.com and choose **Add new site → Import an existing project**.
2. Pick the repository. `netlify.toml` already sets the build command (`pnpm build`) and publish folder (`dist`).
3. Click **Deploy**.

No GitHub? Run `pnpm install && pnpm build`, then drag the `dist/` folder onto app.netlify.com/drop.

### Add it to your phones' home screens

- **iPhone / iPad (Safari):** open the URL, tap **Share**, then **Add to Home Screen**.
- **Android (Chrome):** open the URL, tap the **⋮** menu, then **Install app** (or use the Install button on the Family tab).

The app opens full-screen with its own icon and works offline.

## Multi-phone live sync

Out of the box, scores are saved on each phone (localStorage). Use **Family → Backup / Restore** to copy scores between phones. For live updates on every phone, add one of the adapters below. Both implement the same `ScoreRepository` interface, so no UI code changes.

### Firebase Firestore

1. Create a project at console.firebase.google.com, add a **Web app** and enable **Firestore**.
2. `pnpm add firebase`
3. Create `.env.local` (and add the same variables in Vercel or Netlify):

   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

4. Add `src/data/firestoreRepository.ts`:

```ts
import { initializeApp } from 'firebase/app'
import { collection, deleteDoc, doc, getDocs, getFirestore, onSnapshot, setDoc, writeBatch } from 'firebase/firestore'
import { createEmptyData, normalizeData } from './defaults'
import type { ScoreRepository } from './repository'
import type { GameRecord, Player, ScoreboardData } from './types'

const db = getFirestore(
  initializeApp({
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  }),
)

export function createFirestoreRepository(familyId: string): ScoreRepository {
  const familyRef = doc(db, 'families', familyId)
  const gamesRef = collection(familyRef, 'games')
  let players: Player[] = createEmptyData().players
  let games: GameRecord[] = []
  const listeners = new Set<(data: ScoreboardData) => void>()
  const snapshot = () => normalizeData({ schemaVersion: 1, players, games }) ?? createEmptyData()
  const emit = () => listeners.forEach((listener) => listener(snapshot()))

  // onSnapshot fires instantly for local writes, then again for every other phone's change.
  onSnapshot(familyRef, (snap) => {
    if (snap.exists() && Array.isArray(snap.data().players)) players = snap.data().players
    emit()
  })
  onSnapshot(gamesRef, (snap) => {
    games = snap.docs.map((d) => d.data() as GameRecord)
    emit()
  })

  return {
    label: 'Family cloud',
    isShared: true,
    getSnapshot: () => null,
    subscribe(onChange) {
      listeners.add(onChange)
      onChange(snapshot())
      return () => listeners.delete(onChange)
    },
    addGame: (game) => setDoc(doc(gamesRef, game.id), game),
    deleteGame: (id) => deleteDoc(doc(gamesRef, id)),
    updatePlayers: (next) => setDoc(familyRef, { players: next }, { merge: true }),
    async replaceAll(data) {
      const batch = writeBatch(db)
      ;(await getDocs(gamesRef)).forEach((d) => batch.delete(d.ref))
      data.games.forEach((g) => batch.set(doc(gamesRef, g.id), g))
      batch.set(familyRef, { players: data.players }, { merge: true })
      await batch.commit()
    },
  }
}
```

5. In `src/data/index.ts`, swap the repository. Use a long, hard-to-guess family ID:

```ts
import { createFirestoreRepository } from './firestoreRepository'
export const repository: ScoreRepository = createFirestoreRepository('smith-family-7f3k9q')
```

6. Firestore rules (Console → Firestore → Rules). This lets anyone who knows the family ID read and write. For stricter access, add Firebase Auth and check `request.auth`.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /families/{familyId}/{document=**} {
      allow read, write: if true;
    }
  }
}
```

### Supabase

1. Create a project at supabase.com and run this in the SQL editor:

```sql
create table families (id text primary key, players jsonb not null default '[]');
create table games (
  id text primary key,
  family_id text not null references families(id) on delete cascade,
  date date not null,
  created_at bigint not null,
  placements text[] not null,
  note text not null default ''
);
alter table games replica identity full;
alter publication supabase_realtime add table games, families;

-- Simple family-ID-as-secret access. Tighten with Supabase Auth if needed.
alter table families enable row level security;
alter table games enable row level security;
create policy "family access" on families for all using (true) with check (true);
create policy "family access" on games for all using (true) with check (true);

insert into families (id) values ('smith-family-7f3k9q');
```

2. `pnpm add @supabase/supabase-js`, and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Add `src/data/supabaseRepository.ts`:

```ts
import { createClient } from '@supabase/supabase-js'
import { createEmptyData, normalizeData } from './defaults'
import type { ScoreRepository } from './repository'
import type { GameRecord, Player, ScoreboardData } from './types'

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)

export function createSupabaseRepository(familyId: string): ScoreRepository {
  let players: Player[] = createEmptyData().players
  let games: GameRecord[] = []
  const listeners = new Set<(data: ScoreboardData) => void>()
  const snapshot = () => normalizeData({ schemaVersion: 1, players, games }) ?? createEmptyData()
  const emit = () => listeners.forEach((listener) => listener(snapshot()))
  const toRow = (g: GameRecord) => ({ id: g.id, family_id: familyId, date: g.date, created_at: g.createdAt, placements: g.placements, note: g.note })

  const refresh = async () => {
    const [family, rows] = await Promise.all([
      supabase.from('families').select('players').eq('id', familyId).maybeSingle(),
      supabase.from('games').select('*').eq('family_id', familyId),
    ])
    if (Array.isArray(family.data?.players) && family.data.players.length) players = family.data.players
    games = (rows.data ?? []).map((r) => ({ id: r.id, date: r.date, createdAt: r.created_at, placements: r.placements, note: r.note }))
    emit()
  }
  refresh()
  supabase
    .channel(`family-${familyId}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'games', filter: `family_id=eq.${familyId}` }, refresh)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'families', filter: `id=eq.${familyId}` }, refresh)
    .subscribe()

  return {
    label: 'Family cloud',
    isShared: true,
    getSnapshot: () => null,
    subscribe(onChange) {
      listeners.add(onChange)
      onChange(snapshot())
      return () => listeners.delete(onChange)
    },
    async addGame(game) {
      games = [...games.filter((g) => g.id !== game.id), game]
      emit()
      await supabase.from('games').upsert(toRow(game))
    },
    async deleteGame(id) {
      games = games.filter((g) => g.id !== id)
      emit()
      await supabase.from('games').delete().eq('id', id)
    },
    async updatePlayers(next) {
      players = next
      emit()
      await supabase.from('families').upsert({ id: familyId, players: next })
    },
    async replaceAll(data) {
      players = data.players
      games = data.games
      emit()
      await supabase.from('families').upsert({ id: familyId, players: data.players })
      await supabase.from('games').delete().eq('family_id', familyId)
      if (data.games.length) await supabase.from('games').insert(data.games.map(toRow))
    },
  }
}
```

4. In `src/data/index.ts`: `export const repository: ScoreRepository = createSupabaseRepository('smith-family-7f3k9q')`

Tip: before switching, download a backup on the phone that has your scores, then use **Restore** after switching. The restore goes straight into the cloud.
