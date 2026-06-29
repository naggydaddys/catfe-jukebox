import Dexie, { type Table } from 'dexie';
import type { Track, BlobDoc, Playlist, AppSettings } from '../types';

export class CatfeJukeboxDB extends Dexie {
  tracks!: Table<Track, string>;
  blobs!: Table<BlobDoc, string>;
  playlists!: Table<Playlist, string>;
  app!: Table<AppSettings, string>;

  constructor() {
    super('catfe-jukebox-v1');
    this.version(1).stores({
      tracks: 'id, title, artist, album, source, createdAt, updatedAt, contentHash',
      blobs: 'id, type, createdAt',
      playlists: 'id, name, createdAt, updatedAt',
      app: 'id',
    });
  }
}

export const db = new CatfeJukeboxDB();

export const DEFAULT_SETTINGS: AppSettings = {
  id: 'settings',
  theme: 'system',
  repeatMode: 'off',
  shuffle: false,
  lastQueue: [],
  lastQueueIndex: 0,
  lastPosition: 0,
  mainVolume: 0.8,
  ambient: {
    rain: { enabled: false, volume: 0.4 },
    catPurring: { enabled: false, volume: 0.3 },
    cafeAmbience: { enabled: false, volume: 0.5 },
  },
  updatedAt: new Date().toISOString(),
};

export async function getSettings(): Promise<AppSettings> {
  const s = await db.app.get('settings');
  return s ?? { ...DEFAULT_SETTINGS };
}

export async function saveSettings(partial: Partial<Omit<AppSettings, 'id'>>): Promise<void> {
  const current = await getSettings();
  await db.app.put({
    ...current,
    ...partial,
    id: 'settings',
    updatedAt: new Date().toISOString(),
  });
}

export async function seedDefaultTracks(tracks: Track[]): Promise<void> {
  await db.transaction('rw', db.tracks, async () => {
    for (const track of tracks) {
      const exists = await db.tracks.get(track.id);
      if (!exists) await db.tracks.put(track);
    }
  });
}

export async function seedDefaultPlaylist(playlist: Playlist): Promise<void> {
  const exists = await db.playlists.get(playlist.id);
  if (!exists) await db.playlists.put(playlist);
}

export async function getBlobUrl(blobId: string | undefined): Promise<string | null> {
  if (!blobId) return null;
  const doc = await db.blobs.get(blobId);
  if (!doc) return null;
  return URL.createObjectURL(doc.blob);
}

export async function storeBlobAndGetId(
  blob: Blob,
  type: 'audio' | 'artwork'
): Promise<string> {
  const id = crypto.randomUUID();
  await db.blobs.put({ id, type, blob, createdAt: new Date().toISOString() });
  return id;
}

export async function deleteTrackWithBlobs(trackId: string): Promise<void> {
  await db.transaction('rw', db.tracks, db.blobs, async () => {
    const track = await db.tracks.get(trackId);
    if (track) {
      if (track.audioBlobId) await db.blobs.delete(track.audioBlobId);
      if (track.artworkBlobId) await db.blobs.delete(track.artworkBlobId);
      await db.tracks.delete(trackId);
    }
  });
}

export async function clearUploadedTracks(): Promise<void> {
  await db.transaction('rw', db.tracks, db.blobs, async () => {
    const uploaded = await db.tracks.where('source').equals('upload').toArray();
    for (const t of uploaded) {
      if (t.audioBlobId) await db.blobs.delete(t.audioBlobId);
      if (t.artworkBlobId) await db.blobs.delete(t.artworkBlobId);
    }
    await db.tracks.where('source').equals('upload').delete();
  });
}
