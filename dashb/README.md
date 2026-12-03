# Verse — music app

> A music PWA about the meaning of songs. Browse 140+ full-length Creative Commons songs,
> search them by title, artist or **a line from the lyrics**, read synced lyrics while
> the song plays, build your own playlists or let **Smart Mix** build one for you.

**Live demo:** https://YOUR-APP.vercel.app  
**Repository:** https://github.com/YOUR-NAME/YOUR-REPO

---

## Features

| Area | What it does |
|------|--------------|
| **Search** (`/tracks`) | Category tiles (Calm, Sleep, Energy, Hip-hop…), debounced search, 7 filters, sorting by 4 fields in both directions, pagination with page size 12 / 24 / 48. Everything is stored in the URL (`useSearchParams`), so it survives reloads and the back button. |
| **Song page** (`/tracks/:id`) | Cover, play button, 11 fields (artist, album, release date, duration, genres, mood, instruments, vocals, language, tempo, plays), karaoke-style lyrics: the current line is highlighted, clicking a line jumps to it. |
| **Albums** (`/albums`, `/albums/:id`) | Curated collections with search, genre/decade filters, sorting, pagination. Album page with a round play button and hover-to-play rows. |
| **Playlists** (`/playlists`, `/playlists/:id`) | Full CRUD: create, rename / edit description, add songs from any song page, remove songs, delete with confirmation. Validation, loading, error and success messages. Data is saved per user and survives reloads. |
| **Smart Mix** | Custom business feature. Choose moods and a length (15 / 30 / 60 min), and the app picks matching songs, mixes artists (max 2 per artist) and saves the result as a new playlist. |
| **Auth** | Firebase email/password + Google sign-in, signup with email validation, password confirmation and password rules (8+ characters, a number, a special character). Persistent session, protected routes, user info in the navigation. |
| **Guest preview** | Guests hear 30 seconds of a song. Then a sign-in window opens; after logging in the song continues from the same second. |
| **Liked songs** | Personal favorites for each user. |
| **Dashboard** | Calculated statistics and breakdowns based on real data, with interactive filtering. |
| **PWA** | Installable, service worker, cached app shell, network-first cache for API data, offline page, online/offline indicator, update prompt. |

---

## Tech stack

- React 19 + Vite
- React Router (nested routes, shared layout, dynamic routes, lazy loading, custom 404)
- Redux Toolkit + React Context (auth, player, favorites)
- Firebase Authentication
- Workbox (vite-plugin-pwa, custom service worker)
- Music and lyrics: [Jamendo](https://www.jamendo.com) (Creative Commons)

---

## Getting started

```bash
git clone https://github.com/YOUR-NAME/YOUR-REPO.git
cd YOUR-REPO
npm install
cp .env.example .env.local   # then fill in the Firebase values
npm run dev                  # http://localhost:5173
```

Other scripts:

| Command | What it does |
|---------|--------------|
| `npm run dev` | Generates the API files and starts the dev server |
| `npm run build` | Generates the API files and builds the production app into `dist/` |
| `npm run preview` | Serves the production build locally (use it to test the PWA) |
| `npm run api` | Only regenerates `public/api/` from the data files |

### Environment variables

Create `.env.local` (never commit it) with the values from Firebase Console → Project settings → Your apps:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

On Vercel add the same variables in Project → Settings → Environment Variables, and add the
Vercel domain to Firebase → Authentication → Settings → Authorized domains.

### Updating the song catalog (optional)

```bash
JAMENDO_CLIENT_ID=your_id node scripts/fetch-jamendo.mjs   # writes catalog.json
mv catalog.json data/catalog.json
npm run api
```

---

## Project structure

```
data/catalog.json            songs exported from Jamendo (source data)
scripts/
  fetch-jamendo.mjs          one-time export from the Jamendo API
  generate-api.js            albums  -> public/api/albums*.json
  generate-tracks.js         songs   -> public/api/tracks*.json, categories.json
src/
  pages/                     one file per page (Home, Tracks, TrackDetails, Albums, Playlists, …)
  components/                reusable UI (TrackCard, AlbumTile, TrackFilters, Pagination, Lyrics, …)
  hooks/                     custom hooks (data fetching, business logic, debounce)
  services/                  API modules and data models (no React inside)
  context/                   Auth, Player, Favorites providers
  utils/                     validation helpers
  sw.js                      service worker
```

**Rule of the project:** components only render and handle clicks. Requests, filtering,
caching, `localStorage` and business logic live in `services/` and `hooks/`.

### Custom hooks

| Hook | Type | Purpose |
|------|------|---------|
| `useDebounce` | utility | Delays a value until the user stops typing (400 ms) |
| `useTracks` | data fetching | Loads a page of songs: loading / error / data, cancels stale requests, in-memory cache |
| `useTrack` | data fetching | Loads one song, handles “not found” |
| `useTrackSearchParams` | state | Reads / writes search, filters, sort and page in the URL |
| `useFilterOptions` | data fetching | Genres, decades, languages and categories for the filters |
| `usePlaylists` / `usePlaylist` | business logic | Playlists CRUD + Smart Mix with pending / success / error state |
| `useAddToPlaylist` | business logic | “+ Add to playlist” menu |
| `useAuth`, `usePlayer`, `useFavorites` | context | Auth state, audio player, liked songs |

---

## API documentation

The app uses an **extended Fake API**. Data is served as static JSON from `public/api/`
(generated at build time, cached by the service worker) and the service modules do the
server work: search, filtering, sorting, pagination, validation. Every operation returns a
Promise with a 250–900 ms delay and a 5 % random error, like a real server.

### Resources

| Resource | Role | Service |
|----------|------|---------|
| **Tracks** | Primary entity, 140+ records | `src/services/tracksApi.js` |
| **Playlists** | Secondary entity, full CRUD, per user | `src/services/playlistsApi.js` |
| **Smart Mix** | Business operation: tracks → new playlist | `createSmartMix()` in `playlistsApi.js` |
| Categories | Tiles on the Search page | `getCategories()` |
| Albums | Curated collections | `src/services/fakeApi.js` |

### Tracks

#### `getTracks(query, { signal })` — list

Query parameters (all optional):

| Param | Values | Description |
|-------|--------|-------------|
| `q` | text | Search in title, artist, album **and lyrics** |
| `category` | `chill`, `sleep`, `energy`, `hiphop`, `pop`, `rock`, `electronic`, `jazz`, `lounge`, `folk`, `sad` | Category |
| `genre` | e.g. `rock`, `electronic` | Genre tag |
| `decade` | `2000`, `2010`, `2020` | Release decade |
| `length` | `short` (< 3 min), `medium` (3–5), `long` (> 5) | Duration |
| `vocal` | `vocal`, `instrumental` | Vocals |
| `lyrics` | `1` | Only songs with lyrics |
| `lang` | `en`, `fr`, … | Language |
| `sort` | `popular` (default), `title`, `year`, `duration` | Sort field |
| `order` | `desc` (default), `asc` | Sort direction |
| `page` | 1, 2, … | Page number |
| `limit` | `12` (default), `24`, `48` | Page size |

Example: `getTracks("q=night&category=chill&lyrics=1&sort=year&order=desc&page=1&limit=24")`

Response:

```json
{ "data": [Track], "total": 31, "page": 1, "limit": 24, "totalPages": 2, "fromCache": false }
```

`data` contains songs **without** lyrics (lighter list). `fromCache` is `true` when the
response came from the service worker cache.

#### `getTrackById(id)` — details

Returns one `Track` **with** lyrics. Throws `"Track not found"` for an invalid or unknown id.

#### Other

| Function | Returns |
|----------|---------|
| `getTracksByIds(ids)` | Songs in the same order as `ids` (used by playlists) |
| `getCategories()` | `[{ id, title, count, color, cover }]` |
| `getFilterOptions()` | `{ genres, decades, languages }` calculated from the data |

#### Track model

| Field | Type | Example |
|-------|------|---------|
| `id` | string | `"jm-1461801"` |
| `title` | string | `"Where is the love"` |
| `artist` | string | `"AnarchyX"` |
| `album` | string | `"Wie meine Liebe ist"` |
| `cover` | URL | album cover |
| `audio` | URL | full mp3 stream |
| `duration` | number | seconds, `216` |
| `releaseDate` / `year` | string / number | `"2017-07-07"` / `2017` |
| `category` | string | `"sad"` |
| `genres`, `moodTags`, `instruments` | string[] | `["world", "ambient"]` |
| `vocal` | boolean | `true` |
| `language` | string \| null | `"en"` |
| `speed` | string \| null | `"medium"` |
| `hasLyrics` / `lyrics` | boolean / string \| null | lyrics only in details |
| `listens`, `likes` | number | Jamendo statistics |
| `license`, `shareUrl` | URL | Creative Commons license, Jamendo page |

### Playlists

All functions take `userId` (Firebase `uid`, or `null` for a guest), so every user sees only
their own playlists. Data is stored by the service (never by components) and survives reloads,
logout and login.

| Function | Description |
|----------|-------------|
| `getPlaylists(userId)` | All playlists of the user, newest first |
| `getPlaylist(userId, id)` | One playlist with its songs. Throws `"Playlist not found"` |
| `createPlaylist(userId, { name, description, trackIds })` | Create |
| `updatePlaylist(userId, id, { name, description })` | Rename / edit description |
| `deletePlaylist(userId, id)` | Delete |
| `addTrackToPlaylist(userId, id, trackId)` | Add a song (no duplicates) |
| `removeTrackFromPlaylist(userId, id, trackId)` | Remove a song |

Validation (`validatePlaylist`): name 2–40 characters and unique for the user, description
up to 200 characters. Invalid data throws a `ValidationError` with `fields`.

#### Playlist model

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | `"pl-1733150000000"` |
| `name` | string | 2–40 characters |
| `description` | string | up to 200 characters |
| `trackIds` | string[] | ids of songs from the tracks API |
| `source` | `"manual"` \| `"smart-mix"` | how it was created |
| `mix` | object \| null | Smart Mix settings |
| `createdAt`, `updatedAt` | ISO date | |

### Smart Mix (business operation)

`createSmartMix(userId, { categories, minutes, onlyLyrics, maxPerArtist }, categoryList)`

1. Requests songs of each chosen category from the **tracks API** (with filters).
2. Shuffles them and fills the mix up to the target length (no more than 2 minutes over),
   allowing at most `maxPerArtist` songs by one artist.
3. Saves the result as a **new playlist** (`source: "smart-mix"`) with a unique name
   such as “Calm + Lounge Mix”.

Returns `{ playlist, summary: { songs, seconds, artists, target } }`. The user is taken to the
new playlist and sees a summary like “9 songs, 31 min, 7 artists”.

---

## PWA and offline

- `manifest` with name, icons (64–512 px, maskable) and `display: standalone`
- Service worker (Workbox): precached app shell, **cache-first** for images and fonts,
  **network-first** for `/api/*` (4 s timeout, 200 entries, 7 days)
- Responses from the cache are marked with `X-From-SW-Cache`, the UI shows “saved data”
- Dedicated `/offline` page, online/offline indicator, “new version available” prompt

**How to test:** open the deployed site → install it (icon in the address bar) → open a few
songs → DevTools → Network → Offline → reload: opened pages still work, others show the offline page.

---

## Credits

Music, covers and lyrics come from [Jamendo](https://www.jamendo.com) and are distributed by
their authors under Creative Commons licenses (the license link is shown on every song page).
Songs and lyrics with adult content were filtered out.
