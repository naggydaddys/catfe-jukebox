import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Play, Shuffle, ListPlus, Trash2, Pencil, Plus, GripVertical, X } from 'lucide-react';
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
import { usePlaylist, useAllTracks } from '../hooks/useIndexedDb';
import { usePlayer } from '../hooks/usePlayer';
import { usePlayerStore, selectCurrentTrackId } from '../state/playerStore';
import { SongRow } from '../components/SongRow';
import { SearchBar } from '../components/SearchBar';
import { Artwork } from '../components/Artwork';
import { useToast } from '../components/ToastProvider';
import { db } from '../db/indexedDb';
import { formatDuration } from '../lib/artwork';
import type { Track } from '../types';
import { useTracks } from '../hooks/useIndexedDb';

interface SortableRowProps {
  track: Track;
  index: number;
  isCurrent: boolean;
  isPlaying: boolean;
  onPlay: (t: Track) => void;
  onRemove: () => void;
}

function SortableRow({ track, index, isCurrent, isPlaying, onPlay, onRemove }: SortableRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: track.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <SongRow
        track={track}
        index={index}
        isCurrent={isCurrent}
        isPlaying={isPlaying}
        onPlay={onPlay}
        dragHandle={
          <button
            {...attributes}
            {...listeners}
            className="p-1 text-cafe-300 hover:text-cafe-100 cursor-grab active:cursor-grabbing"
            aria-label="Drag to reorder"
          >
            <GripVertical size={14} />
          </button>
        }
      />
      <button
        onClick={onRemove}
        className="absolute right-10 top-1/2 -translate-y-1/2 p-1 text-cafe-400 hover:text-red-400"
        aria-label="Remove from playlist"
      >
        <X size={13} />
      </button>
    </div>
  );
}

export function PlaylistDetailPage() {
  const { playlistId } = useParams<{ playlistId: string }>();
  const navigate = useNavigate();
  const playlist = usePlaylist(playlistId);
  const allTracks = useAllTracks();
  const tracks = useTracks(playlist?.trackIds ?? []);
  const currentTrackId = usePlayerStore(selectCurrentTrackId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const player = usePlayer();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState('');
  const [addingTracks, setAddingTracks] = useState(false);
  const [addSearch, setAddSearch] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const filteredTracks = tracks.filter((t) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      t.title.toLowerCase().includes(q) ||
      t.artist.toLowerCase().includes(q) ||
      t.album.toLowerCase().includes(q)
    );
  });

  const handlePlay = useCallback(
    (track: Track) => {
      if (!playlist) return;
      const idx = playlist.trackIds.indexOf(track.id);
      player.setQueue(playlist.trackIds, idx);
      player.play();
    },
    [playlist, player]
  );

  const handlePlayAll = useCallback(() => {
    if (!playlist || playlist.trackIds.length === 0) return;
    player.setQueue(playlist.trackIds, 0);
    player.play();
  }, [playlist, player]);

  const handleShuffle = useCallback(() => {
    if (!playlist || playlist.trackIds.length === 0) return;
    const shuffled = [...playlist.trackIds].sort(() => Math.random() - 0.5);
    player.setQueue(shuffled, 0);
    player.setShuffle(true);
    player.play();
  }, [playlist, player]);

  const handleRemove = useCallback(
    async (trackId: string) => {
      if (!playlist) return;
      const newIds = playlist.trackIds.filter((id) => id !== trackId);
      await db.playlists.update(playlist.id, {
        trackIds: newIds,
        updatedAt: new Date().toISOString(),
      });
    },
    [playlist]
  );

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      if (!playlist) return;
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      const fromIdx = playlist.trackIds.indexOf(active.id as string);
      const toIdx = playlist.trackIds.indexOf(over.id as string);
      if (fromIdx === -1 || toIdx === -1) return;
      const newIds = [...playlist.trackIds];
      const [moved] = newIds.splice(fromIdx, 1);
      newIds.splice(toIdx, 0, moved);
      await db.playlists.update(playlist.id, {
        trackIds: newIds,
        updatedAt: new Date().toISOString(),
      });
    },
    [playlist]
  );

  const handleRename = useCallback(async () => {
    if (!playlist || !newName.trim()) return;
    await db.playlists.update(playlist.id, { name: newName.trim(), updatedAt: new Date().toISOString() });
    toast(`Renamed to "${newName.trim()}"`, 'success');
    setRenaming(false);
    setNewName('');
  }, [playlist, newName, toast]);

  const handleDelete = useCallback(async () => {
    if (!playlist) return;
    if (!confirm(`Delete "${playlist.name}"?`)) return;
    await db.playlists.delete(playlist.id);
    navigate('/playlists');
  }, [playlist, navigate]);

  const handleAddTrack = useCallback(
    async (trackId: string) => {
      if (!playlist) return;
      if (playlist.trackIds.includes(trackId)) {
        toast('Already in playlist', 'info');
        return;
      }
      await db.playlists.update(playlist.id, {
        trackIds: [...playlist.trackIds, trackId],
        updatedAt: new Date().toISOString(),
      });
      toast('Track added', 'success');
    },
    [playlist, toast]
  );

  if (!playlist) {
    return (
      <div className="flex items-center justify-center h-full text-cafe-200 text-sm">
        Playlist not found
      </div>
    );
  }

  const totalDuration = tracks.reduce((sum, t) => sum + t.duration, 0);
  const availableToAdd = allTracks.filter(
    (t) =>
      !playlist.trackIds.includes(t.id) &&
      (!addSearch.trim() || t.title.toLowerCase().includes(addSearch.toLowerCase()) || t.artist.toLowerCase().includes(addSearch.toLowerCase()))
  );

  return (
    <div className="px-4 py-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-start gap-4 mb-6">
        <div
          className="w-24 h-24 rounded-xl flex-shrink-0 overflow-hidden bg-cafe-700 flex items-center justify-center text-4xl"
        >
          {tracks[0] ? <Artwork track={tracks[0]} size={96} rounded="none" /> : '🎵'}
        </div>
        <div className="flex-1 min-w-0">
          {renaming ? (
            <div className="flex gap-2 mb-2">
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="flex-1 bg-cafe-600 border border-cafe-400 text-cafe-50 rounded px-2 py-1 text-sm focus:outline-none focus:border-brass-500"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRename();
                  if (e.key === 'Escape') setRenaming(false);
                }}
              />
              <button onClick={handleRename} className="text-sm text-brass-300 hover:text-brass-200">Save</button>
              <button onClick={() => setRenaming(false)} className="text-sm text-cafe-300">Cancel</button>
            </div>
          ) : (
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-xl font-medium text-cafe-50 truncate">{playlist.name}</h1>
              <button onClick={() => { setRenaming(true); setNewName(playlist.name); }} aria-label="Rename playlist">
                <Pencil size={14} className="text-cafe-300 hover:text-cafe-100" />
              </button>
            </div>
          )}
          <p className="text-sm text-cafe-200">
            {playlist.trackIds.length} tracks · {formatDuration(totalDuration)}
          </p>

          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <button
              onClick={handlePlayAll}
              disabled={playlist.trackIds.length === 0}
              className="flex items-center gap-1.5 px-4 py-2 bg-brass-600 hover:bg-brass-500 text-cafe-900 font-medium rounded-lg text-sm disabled:opacity-40 transition-colors"
            >
              <Play size={14} className="fill-cafe-900" /> Play
            </button>
            <button
              onClick={handleShuffle}
              disabled={playlist.trackIds.length === 0}
              className="flex items-center gap-1.5 px-3 py-2 bg-cafe-600 hover:bg-cafe-500 text-cafe-50 rounded-lg text-sm disabled:opacity-40 transition-colors"
            >
              <Shuffle size={14} /> Shuffle
            </button>
            <button
              onClick={() => { player.enqueue(playlist.trackIds); toast('Added to queue', 'success'); }}
              disabled={playlist.trackIds.length === 0}
              className="flex items-center gap-1.5 px-3 py-2 bg-cafe-600 hover:bg-cafe-500 text-cafe-50 rounded-lg text-sm disabled:opacity-40 transition-colors"
            >
              <ListPlus size={14} /> Add to queue
            </button>
            <button
              onClick={() => setAddingTracks(true)}
              className="flex items-center gap-1.5 px-3 py-2 bg-cafe-600 hover:bg-cafe-500 text-cafe-50 rounded-lg text-sm transition-colors"
            >
              <Plus size={14} /> Add songs
            </button>
            <button
              onClick={handleDelete}
              className="flex items-center gap-1.5 px-3 py-2 text-red-400 hover:text-red-300 text-sm transition-colors"
            >
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>
      </div>

      {/* Search */}
      <SearchBar value={search} onChange={setSearch} placeholder="Search in playlist…" className="mb-4" />

      {/* Track list */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={filteredTracks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {filteredTracks.length === 0 ? (
            <div className="text-center py-12 text-cafe-200 text-sm">
              {search ? 'No tracks match your search' : 'No tracks in this playlist yet'}
            </div>
          ) : (
            <div className="relative flex flex-col gap-0.5">
              {filteredTracks.map((track, i) => (
                <SortableRow
                  key={track.id}
                  track={track}
                  index={i}
                  isCurrent={track.id === currentTrackId}
                  isPlaying={isPlaying && track.id === currentTrackId}
                  onPlay={handlePlay}
                  onRemove={() => handleRemove(track.id)}
                />
              ))}
            </div>
          )}
        </SortableContext>
      </DndContext>

      {/* Add tracks modal */}
      {addingTracks && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-cafe-700 rounded-2xl border border-cafe-500 w-full max-w-lg max-h-[80vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-cafe-500">
              <h2 className="font-medium text-cafe-50">Add tracks</h2>
              <button onClick={() => setAddingTracks(false)} aria-label="Close">
                <X size={18} className="text-cafe-200" />
              </button>
            </div>
            <div className="p-4 border-b border-cafe-500">
              <SearchBar value={addSearch} onChange={setAddSearch} placeholder="Search library…" />
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {availableToAdd.length === 0 ? (
                <p className="text-center py-8 text-sm text-cafe-200">No tracks to add</p>
              ) : (
                availableToAdd.map((track) => (
                  <div key={track.id} className="flex items-center gap-3 px-3 py-2 hover:bg-cafe-600 rounded-lg">
                    <Artwork track={track} size={36} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-cafe-50 truncate">{track.title}</p>
                      <p className="text-xs text-cafe-200">{track.artist}</p>
                    </div>
                    <button
                      onClick={() => handleAddTrack(track.id)}
                      className="p-1.5 rounded-lg bg-brass-700/50 text-brass-300 hover:bg-brass-700 transition-colors"
                      aria-label={`Add ${track.title}`}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
