import { create } from 'zustand';
import type { RepeatMode } from '../types';

interface PlayerStore {
  queue: string[];
  currentIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  repeatMode: RepeatMode;
  shuffle: boolean;
  mainVolume: number;
  isLoading: boolean;
  seekRequest: number | null;
  restartRequest: number;

  setQueue: (trackIds: string[], startIndex?: number) => void;
  setCurrentIndex: (index: number) => void;
  setIsPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setRepeatMode: (mode: RepeatMode) => void;
  setShuffle: (shuffle: boolean) => void;
  setMainVolume: (volume: number) => void;
  setIsLoading: (loading: boolean) => void;
  seekTo: (time: number) => void;
  enqueue: (trackIds: string[]) => void;
  playNext: (trackIds: string[]) => void;
  removeFromQueue: (index: number) => void;
  reorderQueue: (fromIndex: number, toIndex: number) => void;
  clearQueue: () => void;
  advanceNext: () => void;
  advancePrevious: () => void;
}

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  queue: [],
  currentIndex: -1,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  repeatMode: 'off',
  shuffle: false,
  mainVolume: 0.8,
  isLoading: false,
  seekRequest: null,
  restartRequest: 0,

  setQueue: (trackIds, startIndex = 0) =>
    set({ queue: trackIds, currentIndex: Math.min(startIndex, trackIds.length - 1) }),

  setCurrentIndex: (index) => set({ currentIndex: index, currentTime: 0 }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setCurrentTime: (time) => set({ currentTime: time }),
  setDuration: (duration) => set({ duration }),
  setRepeatMode: (mode) => set({ repeatMode: mode }),
  setShuffle: (shuffle) => set({ shuffle }),
  setMainVolume: (volume) => set({ mainVolume: Math.max(0, Math.min(1, volume)) }),
  setIsLoading: (loading) => set({ isLoading: loading }),

  seekTo: (time) => set({ seekRequest: time }),

  enqueue: (trackIds) =>
    set((s) => ({
      queue: [...s.queue, ...trackIds],
      currentIndex: s.currentIndex === -1 && trackIds.length > 0 ? s.queue.length : s.currentIndex,
    })),

  playNext: (trackIds) =>
    set((s) => {
      const insertAt = s.currentIndex >= 0 ? s.currentIndex + 1 : 0;
      const newQueue = [...s.queue];
      newQueue.splice(insertAt, 0, ...trackIds);
      return { queue: newQueue };
    }),

  removeFromQueue: (index) =>
    set((s) => {
      const newQueue = s.queue.filter((_, i) => i !== index);
      let newIndex = s.currentIndex;
      if (index < s.currentIndex) newIndex--;
      else if (index === s.currentIndex) {
        newIndex = Math.min(newIndex, newQueue.length - 1);
      }
      return {
        queue: newQueue,
        currentIndex: newIndex,
        isPlaying: newQueue.length === 0 ? false : s.isPlaying,
      };
    }),

  reorderQueue: (fromIndex, toIndex) =>
    set((s) => {
      const newQueue = [...s.queue];
      const [moved] = newQueue.splice(fromIndex, 1);
      newQueue.splice(toIndex, 0, moved);
      let newCurrentIndex = s.currentIndex;
      if (s.currentIndex === fromIndex) {
        newCurrentIndex = toIndex;
      } else if (fromIndex < s.currentIndex && toIndex >= s.currentIndex) {
        newCurrentIndex--;
      } else if (fromIndex > s.currentIndex && toIndex <= s.currentIndex) {
        newCurrentIndex++;
      }
      return { queue: newQueue, currentIndex: newCurrentIndex };
    }),

  clearQueue: () => set({ queue: [], currentIndex: -1, isPlaying: false, currentTime: 0 }),

  advanceNext: () => {
    const { queue, currentIndex, repeatMode, shuffle } = get();
    if (queue.length === 0) return;
    if (repeatMode === 'one') {
      set({ restartRequest: Date.now() });
      return;
    }
    if (shuffle) {
      const available = queue.map((_, i) => i).filter((i) => i !== currentIndex);
      if (available.length === 0) {
        if (repeatMode === 'all') set({ currentIndex: 0 });
        else set({ isPlaying: false });
        return;
      }
      const nextIndex = available[Math.floor(Math.random() * available.length)];
      set({ currentIndex: nextIndex });
      return;
    }
    if (currentIndex < queue.length - 1) {
      set({ currentIndex: currentIndex + 1 });
    } else if (repeatMode === 'all') {
      set({ currentIndex: 0 });
    } else {
      set({ isPlaying: false });
    }
  },

  advancePrevious: () => {
    const { queue, currentIndex, currentTime } = get();
    if (queue.length === 0) return;
    if (currentTime > 3) {
      set({ restartRequest: Date.now() });
      return;
    }
    if (currentIndex > 0) {
      set({ currentIndex: currentIndex - 1 });
    } else {
      set({ restartRequest: Date.now() });
    }
  },
}));

export const selectCurrentTrackId = (s: PlayerStore): string | null =>
  s.queue[s.currentIndex] ?? null;
