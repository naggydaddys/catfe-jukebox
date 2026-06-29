import { useEffect, useRef, useCallback } from 'react';
import { usePlayerStore, selectCurrentTrackId } from '../state/playerStore';
import { db, saveSettings } from '../db/indexedDb';
import { resolveTrackSrc, revokeCurrentAudioUrl } from '../lib/audio';
import { useMediaSession } from './useMediaSession';
import { useTrack } from './useIndexedDb';

// Module-level singletons — survive component mount/unmount cycles
const audioEl = typeof window !== 'undefined' ? new Audio() : null;
if (audioEl) {
  audioEl.preload = 'auto';
  audioEl.crossOrigin = 'anonymous';
}
let prevTrackId: string | null = null;

export function getAudioElement(): HTMLAudioElement | null {
  return audioEl;
}

export function usePlayer() {
  const store = usePlayerStore();
  const currentTrackId = usePlayerStore(selectCurrentTrackId);
  const currentTrack = useTrack(currentTrackId);
  const isLoadingRef = useRef(false);

  // Load track when queue position changes
  useEffect(() => {
    if (!audioEl) return;
    if (currentTrackId === prevTrackId) return;
    prevTrackId = currentTrackId;

    if (!currentTrackId) {
      audioEl.pause();
      audioEl.src = '';
      store.setIsPlaying(false);
      store.setDuration(0);
      store.setCurrentTime(0);
      return;
    }

    (async () => {
      isLoadingRef.current = true;
      store.setIsLoading(true);
      const track = await db.tracks.get(currentTrackId);
      if (!track) {
        store.setIsLoading(false);
        isLoadingRef.current = false;
        return;
      }

      const src = await resolveTrackSrc(track);
      if (!src) {
        store.setIsLoading(false);
        isLoadingRef.current = false;
        return;
      }

      audioEl.src = src;
      audioEl.load();

      if (store.isPlaying) {
        try {
          await audioEl.play();
        } catch (err) {
          if ((err as Error).name !== 'AbortError') {
            console.warn('Autoplay blocked:', err);
            store.setIsPlaying(false);
          }
        }
      }

      isLoadingRef.current = false;
      store.setIsLoading(false);
    })();
  }, [currentTrackId]);

  // Play/pause sync
  useEffect(() => {
    if (!audioEl) return;
    if (isLoadingRef.current) return;
    if (store.isPlaying) {
      audioEl.play().catch((err) => {
        if ((err as Error).name !== 'AbortError') {
          console.warn('Play failed:', err);
          store.setIsPlaying(false);
        }
      });
    } else {
      audioEl.pause();
    }
  }, [store.isPlaying]);

  // Volume sync
  useEffect(() => {
    if (!audioEl) return;
    audioEl.volume = store.mainVolume;
  }, [store.mainVolume]);

  // Seek request
  useEffect(() => {
    if (!audioEl || store.seekRequest === null) return;
    audioEl.currentTime = store.seekRequest;
    usePlayerStore.setState({ seekRequest: null });
  }, [store.seekRequest]);

  // Restart request
  useEffect(() => {
    if (!audioEl || store.restartRequest === 0) return;
    audioEl.currentTime = 0;
    if (store.isPlaying) {
      audioEl.play().catch(console.warn);
    }
  }, [store.restartRequest]);

  // Audio event listeners
  useEffect(() => {
    if (!audioEl) return;

    const onTimeUpdate = () => {
      store.setCurrentTime(audioEl!.currentTime);
      if (audioEl!.duration && isFinite(audioEl!.duration)) {
        store.setDuration(audioEl!.duration);
      }
    };

    const onEnded = () => {
      store.advanceNext();
    };

    const onLoadedMetadata = () => {
      if (isFinite(audioEl!.duration)) {
        store.setDuration(audioEl!.duration);
      }
    };

    const onPlay = () => store.setIsPlaying(true);
    const onPause = () => {
      if (!audioEl!.ended) store.setIsPlaying(false);
    };
    const onError = () => {
      store.setIsLoading(false);
      isLoadingRef.current = false;
    };

    audioEl.addEventListener('timeupdate', onTimeUpdate);
    audioEl.addEventListener('ended', onEnded);
    audioEl.addEventListener('loadedmetadata', onLoadedMetadata);
    audioEl.addEventListener('play', onPlay);
    audioEl.addEventListener('pause', onPause);
    audioEl.addEventListener('error', onError);

    return () => {
      audioEl!.removeEventListener('timeupdate', onTimeUpdate);
      audioEl!.removeEventListener('ended', onEnded);
      audioEl!.removeEventListener('loadedmetadata', onLoadedMetadata);
      audioEl!.removeEventListener('play', onPlay);
      audioEl!.removeEventListener('pause', onPause);
      audioEl!.removeEventListener('error', onError);
    };
  }, []);

  // Persist queue + settings on changes
  const persistRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (persistRef.current) clearTimeout(persistRef.current);
    persistRef.current = setTimeout(() => {
      saveSettings({
        lastQueue: store.queue,
        lastQueueIndex: store.currentIndex,
        lastPosition: store.currentTime,
        mainVolume: store.mainVolume,
        repeatMode: store.repeatMode,
        shuffle: store.shuffle,
      }).catch(console.warn);
    }, 800);
  }, [store.queue, store.currentIndex, store.mainVolume, store.repeatMode, store.shuffle]);

  const play = useCallback(() => store.setIsPlaying(true), []);
  const pause = useCallback(() => store.setIsPlaying(false), []);
  const togglePlay = useCallback(() => store.setIsPlaying(!store.isPlaying), [store.isPlaying]);
  const seekTo = useCallback((t: number) => store.seekTo(t), []);
  const next = useCallback(() => store.advanceNext(), []);
  const previous = useCallback(() => store.advancePrevious(), []);

  useMediaSession(currentTrack, {
    onPlay: play,
    onPause: pause,
    onNext: next,
    onPrevious: previous,
    onSeekTo: seekTo,
    onSeekBackward: () => seekTo(Math.max(0, store.currentTime - 10)),
    onSeekForward: () => seekTo(Math.min(store.duration, store.currentTime + 10)),
  });

  return {
    currentTrack,
    isPlaying: store.isPlaying,
    currentTime: store.currentTime,
    duration: store.duration,
    repeatMode: store.repeatMode,
    shuffle: store.shuffle,
    mainVolume: store.mainVolume,
    isLoading: store.isLoading,
    queue: store.queue,
    currentIndex: store.currentIndex,
    play,
    pause,
    togglePlay,
    seekTo,
    next,
    previous,
    setRepeatMode: store.setRepeatMode,
    setShuffle: store.setShuffle,
    setMainVolume: store.setMainVolume,
    setQueue: store.setQueue,
    enqueue: store.enqueue,
    playNext: store.playNext,
    removeFromQueue: store.removeFromQueue,
    reorderQueue: store.reorderQueue,
    clearQueue: store.clearQueue,
  };
}

// Cleanup on app close
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    revokeCurrentAudioUrl();
    cancelAnimationFrame(0);
  });
}
