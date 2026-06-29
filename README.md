# 🐱 Catfé Jukebox

A cozy local-first music player PWA set inside a pixel-art cat café. Stream your personal music library with ambient café sounds, a charming retro jukebox UI, and full offline support.

---

## Features

- **5 bundled default tracks** — ready to play immediately
- **Upload your own MP3/FLAC/OGG/WAV** — ID3 metadata & artwork extraction
- **Local-first** — everything stored in browser IndexedDB, no server
- **Pixel-art jukebox UI** — animated cats, neon glow, rain effect
- **Ambient sound mixer** — rain, cat purring, café ambience with per-channel volume
- **Playlist management** — create, rename, reorder (drag-and-drop), delete
- **Queue management** — drag-and-drop reorder, play next, clear
- **Shuffle + Repeat** — off / all / one
- **Media Session API** — lockscreen controls on mobile
- **PWA** — installable, offline playback, add to home screen
- **Backup & restore** — export/import JSON metadata backup

---

## Screenshots

| Now Playing | Songs | Upload |
|-------------|-------|--------|
| *(screenshot)* | *(screenshot)* | *(screenshot)* |

---

## Local Development

### Prerequisites

- Node.js 18+
- npm 9+

### Setup

```bash
git clone <repo>
cd catfe-jukebox
npm install
```

### Add audio files

The project ships with silent placeholder audio. For a real experience, add MP3 files:

```bash
# Option 1: Generate silent placeholders (already done during install)
npm run gen-placeholders

# Option 2: Add real royalty-free tracks (recommended)
# See "Audio Sources" section below
```

### Start dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### Build for production

```bash
npm run build
npm run preview
```

---

## Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Or connect GitHub repo at vercel.com for auto-deployments
```

The `vercel.json` configures SPA routing, audio `Accept-Ranges` for mobile seeking, and proper service worker cache headers.

---

## PWA Install Instructions

### Desktop (Chrome / Edge)
1. Visit the app URL
2. Click the install icon in the address bar (or browser menu → "Install Catfé Jukebox")
3. The app opens in its own window

### iOS Safari
1. Visit the app URL in Safari
2. Tap the Share button → "Add to Home Screen"
3. Tap "Add"

### Android Chrome
1. Visit the app URL
2. Tap the browser menu → "Add to Home Screen" or "Install App"

---

## Offline Testing

1. Open the app and play a default track — this caches the audio
2. Open DevTools → Application → Service Workers → check "Offline"
3. Reload — app loads from cache
4. Default tracks play from service worker cache
5. Uploaded tracks play from IndexedDB blobs (no cache needed)

To test offline after first visit:
```bash
npm run build && npm run preview
# Open http://localhost:4173
# Play tracks, then go offline in DevTools
```

---

## Data Model

```
┌──────────────────────────────────────────────────────┐
│                   IndexedDB: catfe-jukebox-v1         │
├─────────────┬────────────────────────────────────────┤
│   tracks    │ id, source, title, artist, album,       │
│             │ duration, year, genre,                  │
│             │ artworkBlobId?, audioBlobId?,            │
│             │ defaultAudioUrl?, defaultArtworkUrl?,   │
│             │ contentHash?, createdAt, updatedAt      │
├─────────────┼────────────────────────────────────────┤
│   blobs     │ id, type (audio|artwork), blob,         │
│             │ createdAt                               │
├─────────────┼────────────────────────────────────────┤
│  playlists  │ id, name, trackIds[], createdAt,        │
│             │ updatedAt                               │
├─────────────┼────────────────────────────────────────┤
│     app     │ id="settings", theme, repeatMode,       │
│             │ shuffle, lastQueue, lastQueueIndex,     │
│             │ mainVolume, ambient{rain,catPurring,     │
│             │ cafeAmbience}, updatedAt                │
└─────────────┴────────────────────────────────────────┘
```

```
Track source resolution:
  default source → defaultAudioUrl (static /audio/... served by SW)
  upload source  → audioBlobId → blobs table → Blob → Object URL
```

---

## Backup / Export / Import

### Export
- Settings → "Export backup"
- Downloads a `.json` file with all track metadata, playlists, and settings
- Audio blobs are **not** included (keeps file size small)

### Import
- Settings → "Import backup"
- Select the `.json` backup file
- Uploaded tracks without matching blobs are preserved as metadata but marked unplayable until re-uploaded

### Full recovery after browser data loss
1. Import the backup JSON (restores metadata + playlists)
2. Re-upload your audio files — duplicates are detected and linked automatically

---

## Browser Storage Limitations

| Browser | Quota | Persistence |
|---------|-------|-------------|
| Chrome/Edge | Up to 60% of disk | Persistent with `StorageManager.persist()` |
| Firefox | Up to 50% of disk | Ask on first use |
| Safari desktop | 1 GB+ (varies) | May clear after 7 days of inactivity |
| Safari iOS | ~50 MB default, ~1 GB max | Cleared when iOS is low on storage |

**Tips:**
- Export backups regularly
- On iOS, use the PWA (Add to Home Screen) — storage limits are more generous
- For large libraries (>500 MB), consider exporting audio and re-uploading periodically

---

## Safari / iOS Notes

- **Autoplay**: iOS requires a user gesture before audio plays. Tap the play button first.
- **Background audio**: Works when using the PWA (Add to Home Screen). May stop in Safari tabs.
- **Storage**: iCloud backup may not include IndexedDB. Keep your backup JSON safe.
- **FLAC/OGG**: Not supported on all iOS Safari versions. MP3 is recommended.
- **Media Session API**: Supported on iOS 15.4+ for lockscreen controls.

---

## Audio Sources

Replace the silent placeholder files in `public/audio/` with real audio:

**Royalty-free lo-fi music:**
- [Pixabay](https://pixabay.com/music/) — search "lofi", filter by license
- [Free Music Archive](https://freemusicarchive.org/) — filter by CC license
- [ccMixter](http://ccmixter.org/) — Creative Commons remixes

**Ambient sounds:**
- [Freesound.org](https://freesound.org/) — rain, café, cat purring loops
- [Zapsplat](https://www.zapsplat.com/) — ambient loops (free with account)

File naming (must match exactly):
```
public/audio/default-tracks/
  coffee-shop-lofi.mp3
  purrfect-day.mp3
  afternoon-nap.mp3
  rainy-window.mp3
  cat-nap-bossa.mp3

public/audio/ambience/
  rain.mp3
  cat-purring.mp3
  cafe-ambience.mp3
```

---

## Troubleshooting

**App won't load offline**
- Visit once while online to populate the service worker cache
- Hard-reload once with the network tab open to confirm SW is active
- Check: DevTools → Application → Service Workers → Status = "activated and running"

**Audio won't play**
- Check browser console for autoplay errors — tap the play button manually first
- Verify audio file exists at the expected path (check Network tab)
- For uploaded tracks: check IndexedDB → blobs → entry exists with matching ID

**Upload fails**
- File must be a supported audio format (MP3, FLAC, OGG, WAV, M4A)
- Check storage quota: Settings → Storage section
- Very large files (>100 MB) may fail on some browsers due to blob limits

**Playlist drag-and-drop not working**
- Requires a pointer device (mouse or touch)
- Keyboard reorder: Tab to the grip handle, then use arrow keys

**Settings not persisting**
- Check if private/incognito mode is active — IndexedDB may be blocked
- Check Storage API in DevTools → Application → Storage → ensure "Persist" is enabled

---

## Acceptance Test Checklist

- [ ] Open app locally — 5 default tracks appear in Songs page
- [ ] Play a default track — audio plays, player bar updates
- [ ] Adjust main volume and reload — volume persists
- [ ] Toggle rain ambience and adjust volume, reload — setting persists
- [ ] Toggle cat purring ambience and adjust volume, reload — setting persists
- [ ] Toggle café ambience and adjust volume, reload — setting persists
- [ ] Navigate to Upload, drop an MP3 file — metadata appears
- [ ] Uploaded song shows artwork (if embedded in MP3)
- [ ] Add uploaded song to queue — appears in queue drawer
- [ ] Play uploaded song — audio plays correctly
- [ ] Create playlist — appears in Playlists page
- [ ] Add songs to playlist from detail page
- [ ] Drag to reorder playlist tracks — order updates
- [ ] Open Now Playing — jukebox UI renders with cats
- [ ] Expand queue from jukebox — queue drawer opens
- [ ] Drag to reorder queue — order updates
- [ ] Toggle shuffle and repeat — icons update
- [ ] Go offline (DevTools) → reload → app loads
- [ ] Default tracks still play offline
- [ ] Uploaded tracks still play offline (from IndexedDB)
- [ ] Export backup → JSON downloaded with tracks + playlists
- [ ] Import backup → tracks and playlists restored
- [ ] Install as PWA → lockscreen controls work
