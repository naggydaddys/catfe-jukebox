import { useEffect, useState } from 'react';
import { getArtworkUrl, getPlaceholderColors, getInitials } from '../lib/artwork';
import type { Track } from '../types';

interface ArtworkProps {
  track?: Track | null;
  size?: number;
  className?: string;
  rounded?: 'sm' | 'md' | 'lg' | 'full' | 'none';
}

const ROUNDED_CLASSES = {
  none: '',
  sm: 'rounded',
  md: 'rounded-md',
  lg: 'rounded-lg',
  full: 'rounded-full',
};

export function Artwork({ track, size = 48, className = '', rounded = 'md' }: ArtworkProps) {
  const [url, setUrl] = useState<string | null>(null);
  const rClass = ROUNDED_CLASSES[rounded];

  useEffect(() => {
    if (!track) { setUrl(null); return; }
    let cancelled = false;
    getArtworkUrl(track.artworkBlobId, track.defaultArtworkUrl).then((u) => {
      if (!cancelled) setUrl(u);
    });
    return () => { cancelled = true; };
  }, [track?.artworkBlobId, track?.defaultArtworkUrl]);

  const [bg, fg] = track ? getPlaceholderColors(track.id) : ['#2a1a0e', '#c9941a'];
  const initials = track ? getInitials(track.title, track.artist) : '♪';

  return (
    <div
      className={`relative flex-shrink-0 overflow-hidden ${rClass} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {/* Placeholder */}
      <div
        className={`absolute inset-0 flex items-center justify-center ${rClass}`}
        style={{ background: bg }}
      >
        <span style={{ color: fg, fontSize: size * 0.3, fontWeight: 700, fontFamily: 'monospace' }}>
          {initials}
        </span>
      </div>

      {/* Actual artwork */}
      {url && (
        <img
          src={url}
          alt=""
          draggable={false}
          className={`absolute inset-0 w-full h-full object-cover ${rClass}`}
          style={{ imageRendering: url.endsWith('.svg') ? 'auto' : undefined }}
        />
      )}
    </div>
  );
}
