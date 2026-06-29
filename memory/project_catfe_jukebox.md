---
name: project-catfe-jukebox
description: Catfé Jukebox PWA — local-first music player with pixel-art cat café UI
metadata:
  type: project
---

Full-stack PWA built at /Users/rachelshields/Desktop/catfe-jukebox.

**Why:** User requested a complete production-quality local-first music player PWA from scratch.

**Stack:** React 18, Vite, TypeScript, Tailwind CSS, Dexie (IndexedDB), Zustand, React Router, music-metadata-browser, @dnd-kit, lucide-react, vite-plugin-pwa.

**Key architectural decisions:**
- Module-level singleton audio element (`usePlayer.ts`) for persistence across re-renders
- Zustand store (`playerStore.ts`) for queue/playback state — no localStorage, persists to IndexedDB
- `resolveTrackSrc()` handles default (static URL) vs uploaded (Blob → Object URL) tracks
- Separate module-level ambient audio elements in `useAmbientMixer.ts`
- vite-plugin-pwa with `injectManifest` strategy + custom `sw.ts`
- Default tracks use static `/audio/` URLs (SW-cached); uploaded tracks use IndexedDB blobs

**How to apply:** When continuing this project, the app builds cleanly (`npm run build`). Audio placeholder files are silent WAV — replace with real MP3s for full functionality. See README for audio sources.

**Status:** Build passes, TypeScript clean, dev server confirmed running on port 5173.
