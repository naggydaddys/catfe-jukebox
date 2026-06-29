import { X, GripVertical, ListX } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useTracks } from '../hooks/useIndexedDb';
import { Artwork } from './Artwork';
import { IconButton } from './IconButton';
import { formatDuration } from '../lib/artwork';
import type { Track } from '../types';

interface QueueDrawerProps {
  queue: string[];
  currentIndex: number;
  isPlaying: boolean;
  isOpen: boolean;
  onClose: () => void;
  onPlayTrack: (index: number) => void;
  onRemove: (index: number) => void;
  onReorder: (from: number, to: number) => void;
  onClear: () => void;
}

interface QueueItemProps {
  id: string;
  track: Track | undefined;
  isCurrent: boolean;
  isPlaying: boolean;
  onPlay: () => void;
  onRemove: () => void;
}

function QueueItem({ id, track, isCurrent, onPlay, onRemove }: QueueItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  if (!track) return null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2 px-2 py-1.5 rounded-lg transition-colors ${
        isCurrent ? 'bg-cafe-400' : 'hover:bg-cafe-500'
      }`}
    >
      <button
        {...attributes}
        {...listeners}
        className="text-cafe-300 hover:text-cafe-100 cursor-grab active:cursor-grabbing p-1"
        aria-label="Drag to reorder"
      >
        <GripVertical size={14} />
      </button>

      <button
        onClick={onPlay}
        className="flex items-center gap-2 flex-1 min-w-0 text-left"
        aria-label={`Play ${track.title}`}
      >
        <Artwork track={track} size={32} />
        <div className="flex-1 min-w-0">
          <div className={`text-xs font-medium truncate ${isCurrent ? 'text-brass-300' : 'text-cafe-50'}`}>
            {track.title}
          </div>
          <div className="text-xs text-cafe-200 truncate">{track.artist}</div>
        </div>
      </button>

      <span className="text-xs text-cafe-300 tabular-nums">{formatDuration(track.duration)}</span>

      <IconButton label="Remove from queue" size="sm" onClick={onRemove}>
        <X size={12} />
      </IconButton>
    </div>
  );
}

export function QueueDrawer({
  queue,
  currentIndex,
  isPlaying,
  isOpen,
  onClose,
  onPlayTrack,
  onRemove,
  onReorder,
  onClear,
}: QueueDrawerProps) {
  const tracks = useTracks(queue);
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = queue.indexOf(active.id as string);
    const to = queue.indexOf(over.id as string);
    if (from !== -1 && to !== -1) onReorder(from, to);
  }

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 backdrop-blur-sm"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Drawer */}
      <aside
        role="dialog"
        aria-label="Queue"
        aria-modal="true"
        aria-expanded={isOpen}
        className={`
          fixed right-0 top-0 bottom-0 z-40 w-80 bg-cafe-700 border-l border-cafe-500
          flex flex-col shadow-2xl transition-transform duration-300
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-cafe-500">
          <h2 className="text-sm font-medium text-cafe-50">
            Queue <span className="text-cafe-300 ml-1">({queue.length})</span>
          </h2>
          <div className="flex items-center gap-1">
            {queue.length > 0 && (
              <IconButton label="Clear queue" size="sm" onClick={onClear}>
                <ListX size={14} />
              </IconButton>
            )}
            <IconButton label="Close queue" size="sm" onClick={onClose}>
              <X size={16} />
            </IconButton>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {queue.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-cafe-200">
              <span className="text-4xl">🎶</span>
              <p className="text-sm">Queue is empty</p>
              <p className="text-xs text-center text-cafe-300">
                Add songs from the library or a playlist
              </p>
            </div>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={queue} strategy={verticalListSortingStrategy}>
                {queue.map((trackId, index) => (
                  <QueueItem
                    key={`${trackId}-${index}`}
                    id={trackId}
                    track={tracks.find((t) => t.id === trackId)}
                    isCurrent={index === currentIndex}
                    isPlaying={isPlaying && index === currentIndex}
                    onPlay={() => onPlayTrack(index)}
                    onRemove={() => onRemove(index)}
                  />
                ))}
              </SortableContext>
            </DndContext>
          )}
        </div>
      </aside>
    </>
  );
}
