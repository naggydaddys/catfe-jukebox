import type { Track } from '../types';
import { SongRow } from './SongRow';

interface SongListProps {
  tracks: Track[];
  currentTrackId?: string | null;
  isPlaying?: boolean;
  onPlay: (track: Track) => void;
  onEnqueue?: (track: Track) => void;
  onPlayNext?: (track: Track) => void;
  onAddToPlaylist?: (track: Track) => void;
  showAlbum?: boolean;
  emptyMessage?: string;
}

export function SongList({
  tracks,
  currentTrackId,
  isPlaying = false,
  onPlay,
  onEnqueue,
  onPlayNext,
  onAddToPlaylist,
  showAlbum = true,
  emptyMessage = 'No tracks found',
}: SongListProps) {
  if (tracks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-cafe-200">
        <span className="text-4xl mb-4">🎵</span>
        <p className="text-sm">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div role="table" aria-label="Track list" className="flex flex-col">
      {tracks.map((track, i) => (
        <SongRow
          key={track.id}
          track={track}
          index={i}
          isCurrent={track.id === currentTrackId}
          isPlaying={isPlaying && track.id === currentTrackId}
          onPlay={onPlay}
          onEnqueue={onEnqueue}
          onPlayNext={onPlayNext}
          onAddToPlaylist={onAddToPlaylist}
          showAlbum={showAlbum}
        />
      ))}
    </div>
  );
}
