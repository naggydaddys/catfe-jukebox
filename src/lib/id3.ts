import type { Track } from '../types';
import { hashFile, filenameHash } from './hash';
import { db, storeBlobAndGetId } from '../db/indexedDb';

interface ParsedMeta {
  title: string;
  artist: string;
  album: string;
  duration: number;
  year?: number;
  genre?: string;
  artworkBlob?: Blob;
}

export async function parseMetadata(file: File): Promise<ParsedMeta> {
  const mm = await import('music-metadata-browser');
  const meta = await mm.parseBlob(file, { skipPostHeaders: true });

  const pic = meta.common.picture?.[0];
  let artworkBlob: Blob | undefined;
  if (pic) {
    artworkBlob = new Blob([pic.data], { type: pic.format || 'image/jpeg' });
  }

  const duration = meta.format.duration ?? 0;
  const title = meta.common.title?.trim() || stripExtension(file.name);
  const artist = meta.common.artist?.trim() || meta.common.artists?.[0]?.trim() || 'Unknown Artist';
  const album = meta.common.album?.trim() || 'Unknown Album';

  return {
    title,
    artist,
    album,
    duration,
    year: meta.common.year,
    genre: meta.common.genre?.[0]?.trim(),
    artworkBlob,
  };
}

function stripExtension(filename: string): string {
  return filename.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ').trim();
}

export async function importFile(file: File): Promise<Track> {
  const [meta, contentHash] = await Promise.all([
    parseMetadata(file),
    hashFile(file).catch(() => filenameHash(file.name, 0)),
  ]);

  // Check for duplicate by content hash
  const existing = await db.tracks.where('contentHash').equals(contentHash).first();
  if (existing) throw new DuplicateTrackError(existing);

  // Fallback dedupe by filename + duration
  const fallbackHash = filenameHash(file.name, meta.duration);
  const fallback = await db.tracks.where('contentHash').equals(fallbackHash).first();
  if (fallback) throw new DuplicateTrackError(fallback);

  const now = new Date().toISOString();
  const id = crypto.randomUUID();

  let artworkBlobId: string | undefined;
  if (meta.artworkBlob) {
    artworkBlobId = await storeBlobAndGetId(meta.artworkBlob, 'artwork');
  }

  const audioBlobId = await storeBlobAndGetId(file, 'audio');

  const track: Track = {
    id,
    source: 'upload',
    title: meta.title,
    artist: meta.artist,
    album: meta.album,
    duration: meta.duration,
    year: meta.year,
    genre: meta.genre,
    artworkBlobId,
    audioBlobId,
    contentHash,
    createdAt: now,
    updatedAt: now,
  };

  await db.tracks.put(track);
  return track;
}

export class DuplicateTrackError extends Error {
  existing: Track;
  constructor(existing: Track) {
    super(`Duplicate track: ${existing.title}`);
    this.name = 'DuplicateTrackError';
    this.existing = existing;
  }
}
