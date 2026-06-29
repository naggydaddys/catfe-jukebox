import {
  Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1, List
} from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import type { RepeatMode } from '../types';
import { usePlayer } from '../hooks/usePlayer';
import { usePlayerStore, selectCurrentTrackId } from '../state/playerStore';
import { Artwork } from './Artwork';
import { VolumeSlider } from './VolumeSlider';
import { IconButton } from './IconButton';
import { QueueDrawer } from './QueueDrawer';
import { formatDuration } from '../lib/artwork';

const REPEAT_ICONS: Record<RepeatMode, React.ElementType> = {
  off: Repeat,
  all: Repeat,
  one: Repeat1,
};

const REPEAT_LABELS: Record<RepeatMode, string> = {
  off: 'Repeat off',
  all: 'Repeat all',
  one: 'Repeat one',
};

const REPEAT_CYCLE: RepeatMode[] = ['off', 'all', 'one'];

export function PlayerBar() {
  const player = usePlayer();
  const [queueOpen, setQueueOpen] = useState(false);
  const currentTrackId = usePlayerStore(selectCurrentTrackId);

  const cycleRepeat = useCallback(() => {
    const idx = REPEAT_CYCLE.indexOf(player.repeatMode);
    player.setRepeatMode(REPEAT_CYCLE[(idx + 1) % REPEAT_CYCLE.length]);
  }, [player.repeatMode, player.setRepeatMode]);

  const RepeatIcon = REPEAT_ICONS[player.repeatMode];
  const progress = player.duration > 0 ? (player.currentTime / player.duration) * 100 : 0;

  const handlePlayTrack = useCallback(
    (index: number) => {
      usePlayerStore.getState().setCurrentIndex(index);
      usePlayerStore.getState().setIsPlaying(true);
    },
    []
  );

  return (
    <>
      <div
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-cafe-600/60 backdrop-blur-xl"
        style={{ background: 'rgba(8,5,4,0.82)' }}
        role="region"
        aria-label="Music player"
      >
        {/* Progress bar */}
        <div className="relative h-1 bg-cafe-600 cursor-pointer group" onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = (e.clientX - rect.left) / rect.width;
          player.seekTo(ratio * player.duration);
        }}>
          <div
            className="h-full bg-brass-500 transition-all relative"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-brass-300 opacity-0 group-hover:opacity-100 transition-opacity shadow" />
          </div>
        </div>

        <div className="flex items-center gap-3 px-4 py-2">
          {/* Track info */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Link to="/now-playing" aria-label="Open now playing">
              <Artwork track={player.currentTrack} size={44} rounded="md" />
            </Link>
            {player.currentTrack ? (
              <div className="min-w-0">
                <Link to="/now-playing" className="block">
                  <p className="text-sm font-medium text-cafe-50 truncate hover:text-brass-300 transition-colors">
                    {player.currentTrack.title}
                  </p>
                  <p className="text-xs text-cafe-200 truncate">{player.currentTrack.artist}</p>
                </Link>
              </div>
            ) : (
              <p className="text-sm text-cafe-300">Nothing playing</p>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-1">
            <IconButton
              label="Shuffle"
              size="sm"
              active={player.shuffle}
              onClick={() => player.setShuffle(!player.shuffle)}
              className="hidden sm:flex"
            >
              <Shuffle size={14} />
            </IconButton>

            <IconButton label="Previous track" onClick={player.previous} disabled={player.queue.length === 0}>
              <SkipBack size={18} />
            </IconButton>

            <IconButton
              label={player.isPlaying ? 'Pause' : 'Play'}
              size="lg"
              variant="brass"
              onClick={player.togglePlay}
              disabled={!currentTrackId}
            >
              {player.isLoading ? (
                <span className="w-4 h-4 border-2 border-cafe-900/50 border-t-cafe-900 rounded-full animate-spin" />
              ) : player.isPlaying ? (
                <Pause size={20} className="fill-cafe-900 text-cafe-900" />
              ) : (
                <Play size={20} className="fill-cafe-900 text-cafe-900 ml-0.5" />
              )}
            </IconButton>

            <IconButton label="Next track" onClick={player.next} disabled={player.queue.length === 0}>
              <SkipForward size={18} />
            </IconButton>

            <IconButton
              label={REPEAT_LABELS[player.repeatMode]}
              size="sm"
              active={player.repeatMode !== 'off'}
              onClick={cycleRepeat}
              className="hidden sm:flex"
            >
              <RepeatIcon size={14} />
            </IconButton>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
            {/* Time */}
            <span className="text-xs text-cafe-300 tabular-nums hidden md:block">
              {formatDuration(player.currentTime)} / {formatDuration(player.duration)}
            </span>

            {/* Volume */}
            <div className="hidden md:flex w-32">
              <VolumeSlider
                label="Main volume"
                value={player.mainVolume}
                onChange={player.setMainVolume}
                compact
              />
            </div>

            {/* Queue */}
            <IconButton
              label="Open queue"
              size="sm"
              active={queueOpen}
              onClick={() => setQueueOpen((p) => !p)}
            >
              <List size={16} />
            </IconButton>
          </div>
        </div>
      </div>

      <QueueDrawer
        queue={player.queue}
        currentIndex={player.currentIndex}
        isPlaying={player.isPlaying}
        isOpen={queueOpen}
        onClose={() => setQueueOpen(false)}
        onPlayTrack={handlePlayTrack}
        onRemove={player.removeFromQueue}
        onReorder={player.reorderQueue}
        onClear={player.clearQueue}
      />
    </>
  );
}
