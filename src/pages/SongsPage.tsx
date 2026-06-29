import { useState, useMemo, useCallback } from 'react';
import { ListPlus, Play } from 'lucide-react';
import { useAllTracks } from '../hooks/useIndexedDb';
import { usePlayerStore, selectCurrentTrackId } from '../state/playerStore';
import { usePlayer } from '../hooks/usePlayer';
import { SongList } from '../components/SongList';
import { SearchBar } from '../components/SearchBar';
import { useToast } from '../components/ToastProvider';
import { db } from '../db/indexedDb';
import type { Track } from '../types';

type FilterSource = 'all' | 'default' | 'upload';
type SortKey = 'title' | 'artist' | 'album' | 'duration' | 'createdAt';

export function SongsPage() {
  const tracks = useAllTracks();
  const currentTrackId = usePlayerStore(selectCurrentTrackId);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const player = usePlayer();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [filterSource, setFilterSource] = useState<FilterSource>('all');
  const [sortKey, setSortKey] = useState<SortKey>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const filtered = useMemo(() => {
    let result = [...tracks];

    if (filterSource !== 'all') {
      result = result.filter((t) => t.source === filterSource);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q) ||
          t.album.toLowerCase().includes(q) ||
          (t.genre?.toLowerCase().includes(q) ?? false)
      );
    }

    result.sort((a, b) => {
      let av: string | number = a[sortKey] ?? '';
      let bv: string | number = b[sortKey] ?? '';
      if (typeof av === 'string') av = av.toLowerCase();
      if (typeof bv === 'string') bv = bv.toLowerCase();
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [tracks, search, filterSource, sortKey, sortDir]);

  const handlePlay = useCallback(
    (track: Track) => {
      player.setQueue(
        filtered.map((t) => t.id),
        filtered.indexOf(track)
      );
      player.play();
    },
    [filtered, player]
  );

  const handleEnqueue = useCallback(
    (track: Track) => {
      player.enqueue([track.id]);
      toast(`Added "${track.title}" to queue`, 'success');
    },
    [player, toast]
  );

  const handlePlayNext = useCallback(
    (track: Track) => {
      player.playNext([track.id]);
      toast(`"${track.title}" will play next`, 'info');
    },
    [player, toast]
  );

  const handleAddToPlaylist = useCallback(
    async (track: Track) => {
      const playlists = await db.playlists.toArray();
      if (playlists.length === 0) {
        toast('No playlists yet — create one first', 'info');
        return;
      }
      const target = playlists[0];
      if (!target.trackIds.includes(track.id)) {
        await db.playlists.update(target.id, {
          trackIds: [...target.trackIds, track.id],
          updatedAt: new Date().toISOString(),
        });
        toast(`Added to "${target.name}"`, 'success');
      } else {
        toast(`Already in "${target.name}"`, 'info');
      }
    },
    [toast]
  );

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  };

  const SortBtn = ({ k, label }: { k: SortKey; label: string }) => (
    <button
      onClick={() => toggleSort(k)}
      className={`px-2 py-1 rounded text-xs transition-colors ${
        sortKey === k ? 'bg-brass-700 text-brass-200' : 'text-cafe-200 hover:text-cafe-50'
      }`}
    >
      {label} {sortKey === k ? (sortDir === 'asc' ? '↑' : '↓') : ''}
    </button>
  );

  return (
    <div className="px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-medium text-cafe-50">Songs</h1>
        <span className="text-sm text-cafe-200">{tracks.length} tracks</span>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap gap-3 mb-4">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search songs…"
          className="flex-1 min-w-48"
        />

        {/* Source filter */}
        <div className="flex rounded-lg overflow-hidden border border-cafe-500">
          {(['all', 'default', 'upload'] as FilterSource[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilterSource(f)}
              className={`px-3 py-2 text-xs transition-colors ${
                filterSource === f
                  ? 'bg-brass-700 text-brass-200'
                  : 'bg-cafe-700 text-cafe-200 hover:bg-cafe-600'
              }`}
            >
              {f === 'all' ? 'All' : f === 'default' ? 'Default' : 'Uploaded'}
            </button>
          ))}
        </div>
      </div>

      {/* Sort buttons */}
      <div className="flex items-center gap-1 mb-3 text-xs text-cafe-300">
        <span className="mr-1">Sort:</span>
        <SortBtn k="title" label="Title" />
        <SortBtn k="artist" label="Artist" />
        <SortBtn k="album" label="Album" />
        <SortBtn k="duration" label="Duration" />
        <SortBtn k="createdAt" label="Added" />
      </div>

      {/* Play all button */}
      {filtered.length > 0 && (
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => {
              player.setQueue(filtered.map((t) => t.id), 0);
              player.play();
            }}
            className="flex items-center gap-2 px-4 py-2 bg-brass-600 hover:bg-brass-500 text-cafe-900 font-medium rounded-lg text-sm transition-colors"
          >
            <Play size={14} className="fill-cafe-900" />
            Play all ({filtered.length})
          </button>
          <button
            onClick={() => {
              player.enqueue(filtered.map((t) => t.id));
              toast(`Added ${filtered.length} tracks to queue`, 'success');
            }}
            className="flex items-center gap-2 px-4 py-2 bg-cafe-600 hover:bg-cafe-500 text-cafe-50 rounded-lg text-sm transition-colors"
          >
            <ListPlus size={14} />
            Add all to queue
          </button>
        </div>
      )}

      <SongList
        tracks={filtered}
        currentTrackId={currentTrackId}
        isPlaying={isPlaying}
        onPlay={handlePlay}
        onEnqueue={handleEnqueue}
        onPlayNext={handlePlayNext}
        onAddToPlaylist={handleAddToPlaylist}
        emptyMessage={search ? 'No songs match your search' : 'No songs yet — upload some music!'}
      />
    </div>
  );
}
