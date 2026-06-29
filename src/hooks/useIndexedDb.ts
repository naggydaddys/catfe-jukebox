import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/indexedDb';
import type { Track, Playlist } from '../types';

export function useAllTracks(): Track[] {
  return useLiveQuery(() => db.tracks.orderBy('createdAt').reverse().toArray(), [], []);
}

export function useTrack(id: string | null | undefined): Track | undefined {
  return useLiveQuery(
    () => (id ? db.tracks.get(id) : undefined),
    [id],
    undefined
  );
}

export function useTracks(ids: string[]): Track[] {
  return useLiveQuery(
    async () => {
      if (ids.length === 0) return [];
      const tracks = await db.tracks.bulkGet(ids);
      const map = new Map<string, Track>();
      for (const t of tracks) if (t) map.set(t.id, t);
      return ids.map((id) => map.get(id)).filter(Boolean) as Track[];
    },
    [ids.join(',')],
    []
  );
}

export function useAllPlaylists(): Playlist[] {
  return useLiveQuery(() => db.playlists.orderBy('updatedAt').reverse().toArray(), [], []);
}

export function usePlaylist(id: string | null | undefined): Playlist | undefined {
  return useLiveQuery(
    () => (id ? db.playlists.get(id) : undefined),
    [id],
    undefined
  );
}

export function useTrackCount(): number {
  return useLiveQuery(() => db.tracks.count(), [], 0);
}
