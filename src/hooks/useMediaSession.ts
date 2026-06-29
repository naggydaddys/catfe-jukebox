import { useEffect } from 'react';
import type { Track } from '../types';

interface MediaSessionHandlers {
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onSeekTo?: (time: number) => void;
  onSeekBackward?: () => void;
  onSeekForward?: () => void;
}

export function useMediaSession(track: Track | null | undefined, handlers: MediaSessionHandlers): void {
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    if (!track) {
      navigator.mediaSession.metadata = null;
      return;
    }

    const artwork: MediaImage[] = [];
    if (track.defaultArtworkUrl) {
      artwork.push({ src: track.defaultArtworkUrl, sizes: '512x512' });
    }

    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist,
      album: track.album,
      artwork,
    });
  }, [track]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    navigator.mediaSession.setActionHandler('play', handlers.onPlay);
    navigator.mediaSession.setActionHandler('pause', handlers.onPause);
    navigator.mediaSession.setActionHandler('nexttrack', handlers.onNext);
    navigator.mediaSession.setActionHandler('previoustrack', handlers.onPrevious);

    if (handlers.onSeekTo) {
      navigator.mediaSession.setActionHandler('seekto', (e) => {
        if (e.seekTime != null) handlers.onSeekTo!(e.seekTime);
      });
    }

    navigator.mediaSession.setActionHandler('seekbackward', () => {
      handlers.onSeekBackward?.();
    });

    navigator.mediaSession.setActionHandler('seekforward', () => {
      handlers.onSeekForward?.();
    });

    return () => {
      if (!('mediaSession' in navigator)) return;
      (['play', 'pause', 'nexttrack', 'previoustrack', 'seekto', 'seekbackward', 'seekforward'] as MediaSessionAction[]).forEach((action) => {
        try { navigator.mediaSession.setActionHandler(action, null); } catch {}
      });
    };
  }, [handlers.onPlay, handlers.onPause, handlers.onNext, handlers.onPrevious, handlers.onSeekTo, handlers.onSeekBackward, handlers.onSeekForward]);
}
