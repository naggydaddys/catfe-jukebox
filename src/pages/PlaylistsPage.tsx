import { useState, useCallback } from 'react';
import { PlusCircle } from 'lucide-react';
import { useAllPlaylists } from '../hooks/useIndexedDb';
import { usePlayer } from '../hooks/usePlayer';
import { PlaylistCard } from '../components/PlaylistCard';
import { useToast } from '../components/ToastProvider';
import { db } from '../db/indexedDb';
import type { Playlist } from '../types';
import { useTracks } from '../hooks/useIndexedDb';

export function PlaylistsPage() {
  const playlists = useAllPlaylists();
  const player = usePlayer();
  const { toast } = useToast();
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [renaming, setRenaming] = useState<Playlist | null>(null);
  const [renameName, setRenameName] = useState('');

  const handleCreate = useCallback(async () => {
    const name = newName.trim();
    if (!name) return;
    await db.playlists.put({
      id: crypto.randomUUID(),
      name,
      trackIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    toast(`Created "${name}"`, 'success');
    setNewName('');
    setCreating(false);
  }, [newName, toast]);

  const handleDelete = useCallback(
    async (playlist: Playlist) => {
      if (!confirm(`Delete playlist "${playlist.name}"?`)) return;
      await db.playlists.delete(playlist.id);
      toast(`Deleted "${playlist.name}"`, 'info');
    },
    [toast]
  );

  const handleRename = useCallback(
    async (playlist: Playlist) => {
      const name = renameName.trim();
      if (!name) return;
      await db.playlists.update(playlist.id, {
        name,
        updatedAt: new Date().toISOString(),
      });
      toast(`Renamed to "${name}"`, 'success');
      setRenaming(null);
      setRenameName('');
    },
    [renameName, toast]
  );

  const handlePlay = useCallback(
    (playlist: Playlist) => {
      if (playlist.trackIds.length === 0) {
        toast('Playlist is empty', 'info');
        return;
      }
      player.setQueue(playlist.trackIds, 0);
      player.play();
    },
    [player, toast]
  );

  return (
    <div className="px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-medium text-cafe-50">Playlists</h1>
        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-2 px-3 py-2 bg-brass-600 hover:bg-brass-500 text-cafe-900 font-medium rounded-lg text-sm transition-colors"
        >
          <PlusCircle size={14} />
          New playlist
        </button>
      </div>

      {/* Create form */}
      {creating && (
        <div className="mb-6 p-4 bg-cafe-700 rounded-xl border border-cafe-500">
          <h2 className="text-sm font-medium text-cafe-50 mb-3">New playlist</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Playlist name"
              autoFocus
              className="flex-1 bg-cafe-600 border border-cafe-400 text-cafe-50 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brass-500"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreate();
                if (e.key === 'Escape') { setCreating(false); setNewName(''); }
              }}
            />
            <button
              onClick={handleCreate}
              disabled={!newName.trim()}
              className="px-4 py-2 bg-brass-600 hover:bg-brass-500 text-cafe-900 font-medium rounded-lg text-sm disabled:opacity-40 transition-colors"
            >
              Create
            </button>
            <button
              onClick={() => { setCreating(false); setNewName(''); }}
              className="px-4 py-2 bg-cafe-600 hover:bg-cafe-500 text-cafe-50 rounded-lg text-sm transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Rename modal */}
      {renaming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-cafe-700 rounded-xl border border-cafe-500 p-6 w-full max-w-sm shadow-2xl">
            <h2 className="text-sm font-medium text-cafe-50 mb-4">Rename playlist</h2>
            <input
              type="text"
              value={renameName}
              onChange={(e) => setRenameName(e.target.value)}
              autoFocus
              className="w-full bg-cafe-600 border border-cafe-400 text-cafe-50 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brass-500 mb-4"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleRename(renaming);
                if (e.key === 'Escape') setRenaming(null);
              }}
            />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setRenaming(null)} className="px-4 py-2 text-sm text-cafe-200 hover:text-cafe-50">
                Cancel
              </button>
              <button
                onClick={() => handleRename(renaming)}
                disabled={!renameName.trim()}
                className="px-4 py-2 bg-brass-600 text-cafe-900 font-medium rounded-lg text-sm disabled:opacity-40"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Playlist grid */}
      {playlists.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-cafe-200">
          <span className="text-5xl mb-4">🎶</span>
          <p className="text-sm">No playlists yet</p>
          <p className="text-xs text-cafe-300 mt-1">Create one to organize your music</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {playlists.map((pl) => (
            <PlaylistCardWithTracks
              key={pl.id}
              playlist={pl}
              onPlay={handlePlay}
              onRename={(p) => { setRenaming(p); setRenameName(p.name); }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PlaylistCardWithTracks({
  playlist,
  onPlay,
  onRename,
  onDelete,
}: {
  playlist: Playlist;
  onPlay: (p: Playlist) => void;
  onRename: (p: Playlist) => void;
  onDelete: (p: Playlist) => void;
}) {
  const tracks = useTracks(playlist.trackIds.slice(0, 4));
  return (
    <PlaylistCard
      playlist={playlist}
      tracks={tracks}
      onPlay={onPlay}
      onRename={onRename}
      onDelete={onDelete}
    />
  );
}
