import { Link, useNavigate } from 'react-router-dom';
import { Play, MoreVertical, Trash2, Pencil, ListMusic } from 'lucide-react';
import { useState } from 'react';
import type { Playlist, Track } from '../types';
import { Artwork } from './Artwork';
import { IconButton } from './IconButton';

interface PlaylistCardProps {
  playlist: Playlist;
  tracks: Track[];
  onPlay?: (playlist: Playlist) => void;
  onRename?: (playlist: Playlist) => void;
  onDelete?: (playlist: Playlist) => void;
}

export function PlaylistCard({ playlist, tracks, onPlay, onRename, onDelete }: PlaylistCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const preview = tracks.slice(0, 4);
  const count = playlist.trackIds.length;
  const updated = new Date(playlist.updatedAt).toLocaleDateString();

  return (
    <div className="group relative bg-cafe-600 border border-cafe-400 rounded-xl hover:border-brass-600 transition-all hover:shadow-lg">
      {/* Artwork mosaic */}
      <Link to={`/playlists/${playlist.id}`} className="block overflow-hidden rounded-t-xl">
        <div className="relative aspect-square bg-cafe-700">
          {preview.length > 0 ? (
            <div className={`grid h-full ${preview.length >= 4 ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {preview.map((t) => (
                <Artwork key={t.id} track={t} size={0} rounded="none" className="w-full h-full" />
              ))}
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-5xl">🎵</div>
          )}

          {/* Play overlay */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button
              onClick={(e) => { e.preventDefault(); onPlay?.(playlist); }}
              className="w-14 h-14 rounded-full bg-brass-500 flex items-center justify-center shadow-lg hover:bg-brass-400 transition-colors"
              aria-label={`Play ${playlist.name}`}
            >
              <Play size={22} className="fill-cafe-900 text-cafe-900 ml-1" />
            </button>
          </div>
        </div>
      </Link>

      {/* Info */}
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link to={`/playlists/${playlist.id}`}>
              <h3 className="font-medium text-cafe-50 truncate hover:text-brass-300 transition-colors">
                {playlist.name}
              </h3>
            </Link>
            <p className="text-xs text-cafe-200 mt-0.5">
              {count} track{count !== 1 ? 's' : ''} · {updated}
            </p>
          </div>

          <div className="relative flex-shrink-0">
            <IconButton label="Playlist options" size="sm" onClick={() => setMenuOpen((p) => !p)}>
              <MoreVertical size={14} />
            </IconButton>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-8 z-20 bg-cafe-600 border border-cafe-400 rounded-lg shadow-xl w-40 py-1 text-sm">
                  <button
                    onClick={() => { navigate(`/playlists/${playlist.id}`); setMenuOpen(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-cafe-500 text-cafe-50"
                  >
                    <ListMusic size={13} /> Edit
                  </button>
                  {onRename && (
                    <button
                      onClick={() => { onRename(playlist); setMenuOpen(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 hover:bg-cafe-500 text-cafe-50"
                    >
                      <Pencil size={13} /> Rename
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => { onDelete(playlist); setMenuOpen(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 hover:bg-cafe-500 text-red-400"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
