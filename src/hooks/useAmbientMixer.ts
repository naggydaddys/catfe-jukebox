import { useEffect, useRef, useCallback, useState } from 'react';
import { AMBIENT_TRACKS } from '../data/ambientTracks';
import { saveSettings, getSettings } from '../db/indexedDb';
import type { AmbientTrackId, AmbientState } from '../types';

type AmbientElements = Record<AmbientTrackId, HTMLAudioElement>;

// Module-level singleton elements
let ambientEls: AmbientElements | null = null;

function getAmbientElements(): AmbientElements {
  if (!ambientEls && typeof window !== 'undefined') {
    ambientEls = {} as AmbientElements;
    for (const track of AMBIENT_TRACKS) {
      const el = new Audio(track.url);
      el.loop = true;
      el.preload = 'none';
      (ambientEls as Record<string, HTMLAudioElement>)[track.id] = el;
    }
  }
  return ambientEls!;
}

const DEFAULT_STATE: AmbientState = {
  rain: { enabled: false, volume: 0.4 },
  catPurring: { enabled: false, volume: 0.3 },
  cafeAmbience: { enabled: false, volume: 0.5 },
};

export function useAmbientMixer() {
  const [ambientState, setAmbientState] = useState<AmbientState>(DEFAULT_STATE);
  const initializedRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load persisted state on mount
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    (async () => {
      const settings = await getSettings();
      setAmbientState(settings.ambient);

      const els = getAmbientElements();
      const blocked: Partial<AmbientState> = {};

      for (const [key, ch] of Object.entries(settings.ambient)) {
        const id = key as AmbientTrackId;
        const el = els[id];
        el.volume = ch.volume;
        if (ch.enabled) {
          try {
            await el.play();
          } catch {
            // Autoplay blocked — reflect reality in UI rather than showing stale "on" state
            blocked[id] = { ...ch, enabled: false };
          }
        }
      }

      if (Object.keys(blocked).length > 0) {
        setAmbientState((prev) => ({ ...prev, ...blocked }));
      }
    })();
  }, []);

  const persistState = useCallback((state: AmbientState) => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveSettings({ ambient: state }).catch(console.warn);
    }, 500);
  }, []);

  const toggleAmbient = useCallback(
    async (id: AmbientTrackId) => {
      const els = getAmbientElements();
      const el = els[id];
      const current = ambientState[id];
      const nextEnabled = !current.enabled;

      if (nextEnabled) {
        el.volume = current.volume;
        try {
          await el.play();
        } catch (err) {
          console.warn(`Ambient autoplay blocked for ${id}:`, err);
          return;
        }
      } else {
        el.pause();
      }

      const next = {
        ...ambientState,
        [id]: { ...current, enabled: nextEnabled },
      };
      setAmbientState(next);
      persistState(next);
    },
    [ambientState, persistState]
  );

  const setAmbientVolume = useCallback(
    (id: AmbientTrackId, volume: number) => {
      const els = getAmbientElements();
      const el = els[id];
      const clamped = Math.max(0, Math.min(1, volume));
      el.volume = clamped;

      const next = {
        ...ambientState,
        [id]: { ...ambientState[id], volume: clamped },
      };
      setAmbientState(next);
      persistState(next);
    },
    [ambientState, persistState]
  );

  const stopAllAmbient = useCallback(() => {
    const els = getAmbientElements();
    const next = { ...ambientState };
    for (const id of Object.keys(els) as AmbientTrackId[]) {
      els[id].pause();
      next[id] = { ...next[id], enabled: false };
    }
    setAmbientState(next);
    persistState(next);
  }, [ambientState, persistState]);

  const resetAmbientDefaults = useCallback(() => {
    const els = getAmbientElements();
    for (const id of Object.keys(els) as AmbientTrackId[]) {
      els[id].pause();
      els[id].volume = DEFAULT_STATE[id].volume;
    }
    setAmbientState(DEFAULT_STATE);
    persistState(DEFAULT_STATE);
  }, [persistState]);

  return {
    ambientState,
    toggleAmbient,
    setAmbientVolume,
    stopAllAmbient,
    resetAmbientDefaults,
  };
}
