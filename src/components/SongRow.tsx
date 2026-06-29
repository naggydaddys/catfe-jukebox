import { Play, MoreVertical, PlusCircle, ListPlus, Music } from 'lucide-react';
import { useState, useCallback } from 'react';
import type { Track } from '../types';
import { Artwork } from './Artwork';
import { IconButton } from './IconButton';
import { formatDuration } from '../lib/artwork';

interface SongRowProps {
  track: Track;
  index?: number;
  isPlaying?: boolean;
  isCurrent?: boolean;
  onPlay: (track: Track) => void;
  onEnqueue?: (track: Track) => void;
  onPlayNext?: (track: Track) => void;
  onAddToPlaylist?: (track: Track) => void;
  showAlbum?: boolean;
  dragHandle?: React.ReactNode;
}

export function SongRow({
  track,
  index,
  isPlaying = false,
  isCurrent = false,
  onPlay,
  onEnqueue,
  onPlayNext,
  onAddToPlaylist,
  showAlbum = true,
  dragHandle,
}: SongRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handlePlay = useCallback(() => onPlay(track), [onPlay, track]);

  return (
    <div
      className={`track-row relative ${isCurrent ? 'playing' : ''}`}
      role="row"
    >
      {dragHandle}

      {/* Index / Playing indicator */}
      <div className="w-8 flex-shrink-0 flex items-center justify-center">
        {isCurrent && isPlaying ? (
          <span className="flex gap-0.5 items-end h-4">
            {[1, 2, 3].map((i) => (
              <span
                key={i}
                className="w-1 bg-brass-400 rounded-t origin-bottom"
                style={{
                  animation: `viz-bounce ${0.6 + i * 0.1}s ease-in-out infinite ${i * 0.1}s`,
                  height: '100%',
                }}
              />
            ))}
          </span>
        ) : isCurrent ? (
          <Music size={14} className="text-brass-400" />
        ) : index != null ? (
          <span className="text-xs text-cafe-200 group-hover:hidden">{index + 1}</span>
        ) : null}
      </div>

      {/* Artwork */}
      <button
        onClick={handlePlay}
        className="flex items-center gap-3 flex-1 min-w-0 group text-left"
        aria-label={`Play ${track.title} by ${track.artist}`}
      >
        <div className="relative flex-shrink-0">
          <Artwork track={track} size={40} />
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 rounded-md transition-opacity">
            <Play size={16} className="text-white fill-white" />
          </div>
        </div>

        {/* Title + artist */}
        <div className="flex-1 min-w-0">
          <div className={`text-sm font-medium truncate ${isCurrent ? 'text-brass-300' : 'text-cafe-50'}`}>
            {track.title}
          </div>
          <div className="text-xs text-cafe-200 truncate">
            {track.artist}
            {showAlbum && track.album && (
              <span className="text-cafe-300"> · {track.album}</span>
            )}
          </div>
        </div>
      </button>

      {/* Duration */}
      <span className="text-xs text-cafe-200 tabular-nums flex-shrink-0 mr-1">
        {formatDuration(track.duration)}
      </span>

      {/* Context menu */}
      {(onEnqueue || onPlayNext || onAddToPlaylist) && (
        <div className="relative">
          <IconButton
            label="Track options"
            size="sm"
            onClick={() => setMenuOpen((p) => !p)}
          >
            <MoreVertical size={14} />
          </IconButton>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 top-8 z-20 bg-cafe-600 border border-cafe-400 rounded-lg shadow-xl w-44 py-1 text-sm">
                {onEnqueue && (
                  <button
                    onClick={() => { onEnqueue(track); setMenuOpen(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-cafe-500 text-cafe-50"
                  >
                    <ListPlus size={14} /> Add to queue
                  </button>
                )}
                {onPlayNext && (
                  <button
                    onClick={() => { onPlayNext(track); setMenuOpen(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-cafe-500 text-cafe-50"
                  >
                    <Play size={14} /> Play next
                  </button>
                )}
                {onAddToPlaylist && (
                  <button
                    onClick={() => { onAddToPlaylist(track); setMenuOpen(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-cafe-500 text-cafe-50"
                  >
                    <PlusCircle size={14} /> Add to playlist
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
