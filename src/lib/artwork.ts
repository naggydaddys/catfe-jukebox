import { db } from '../db/indexedDb';

const urlCache = new Map<string, string>();

export async function getArtworkUrl(
  artworkBlobId: string | undefined,
  defaultArtworkUrl: string | undefined
): Promise<string | null> {
  if (defaultArtworkUrl) return defaultArtworkUrl;
  if (!artworkBlobId) return null;

  const cached = urlCache.get(artworkBlobId);
  if (cached) return cached;

  const doc = await db.blobs.get(artworkBlobId);
  if (!doc) return null;

  const url = URL.createObjectURL(doc.blob);
  urlCache.set(artworkBlobId, url);
  return url;
}

export function revokeArtworkUrl(artworkBlobId: string): void {
  const url = urlCache.get(artworkBlobId);
  if (url) {
    URL.revokeObjectURL(url);
    urlCache.delete(artworkBlobId);
  }
}

export function clearArtworkCache(): void {
  for (const url of urlCache.values()) URL.revokeObjectURL(url);
  urlCache.clear();
}

const PALETTE = [
  ['#1a3a2a', '#4ecdc4'],
  ['#2a1a3a', '#ff6b9d'],
  ['#3a2a1a', '#ffb347'],
  ['#1a2a3a', '#74b9ff'],
  ['#3a1a2a', '#a8e6cf'],
  ['#2a3a1a', '#d4a843'],
  ['#1a1a3a', '#e8c870'],
  ['#3a1a1a', '#c4956a'],
];

export function getPlaceholderColors(seed: string): [string, string] {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = ((h << 5) - h + seed.charCodeAt(i)) | 0;
  return PALETTE[Math.abs(h) % PALETTE.length] as [string, string];
}

export function getInitials(title: string, artist: string): string {
  const t = title.charAt(0).toUpperCase();
  const a = artist.charAt(0).toUpperCase();
  return `${t}${a}`;
}

export function formatDuration(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
