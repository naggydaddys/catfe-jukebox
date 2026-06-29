import { RouterProvider } from 'react-router-dom';
import { useEffect } from 'react';
import { router } from './routes';
import { ToastProvider } from './components/ToastProvider';
import { seedDefaultTracks, seedDefaultPlaylist, getSettings } from './db/indexedDb';
import { DEFAULT_TRACKS, DEFAULT_PLAYLIST_ID } from './data/defaultTracks';
import { usePlayerStore } from './state/playerStore';

// Register service worker
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.warn('SW registration failed:', err);
    });
  });
}

function AppInit() {
  useEffect(() => {
    (async () => {
      // Seed default tracks and playlist
      await seedDefaultTracks(DEFAULT_TRACKS);
      await seedDefaultPlaylist({
        id: DEFAULT_PLAYLIST_ID,
        name: 'Catfé Favorites',
        trackIds: DEFAULT_TRACKS.map((t) => t.id),
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      });

      // Restore player state from IndexedDB
      const settings = await getSettings();
      const store = usePlayerStore.getState();
      store.setMainVolume(settings.mainVolume);
      store.setRepeatMode(settings.repeatMode);
      store.setShuffle(settings.shuffle);

      if (settings.lastQueue.length > 0) {
        store.setQueue(settings.lastQueue, settings.lastQueueIndex);
        // Don't autoplay — wait for user gesture
      } else {
        // Seed default queue with all default tracks
        store.setQueue(DEFAULT_TRACKS.map((t) => t.id), 0);
      }
    })().catch(console.error);
  }, []);

  return null;
}

export function App() {
  return (
    <ToastProvider>
      <AppInit />
      <RouterProvider router={router} />
    </ToastProvider>
  );
}
