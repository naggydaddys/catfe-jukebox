import { db } from '../db/indexedDb';
import type { Track } from '../types';

let currentAudioObjectUrl: string | null = null;

export function revokeCurrentAudioUrl(): void {
  if (currentAudioObjectUrl) {
    URL.revokeObjectURL(currentAudioObjectUrl);
    currentAudioObjectUrl = null;
  }
}

export async function resolveTrackSrc(track: Track): Promise<string | null> {
  if (track.source === 'default' && track.defaultAudioUrl) {
    return track.defaultAudioUrl;
  }
  if (track.audioBlobId) {
    const doc = await db.blobs.get(track.audioBlobId);
    if (!doc) return null;
    revokeCurrentAudioUrl();
    currentAudioObjectUrl = URL.createObjectURL(doc.blob);
    return currentAudioObjectUrl;
  }
  return null;
}

export function isAudioSupported(file: File): boolean {
  const supported = ['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/ogg', 'audio/flac', 'audio/wav'];
  const ext = file.name.split('.').pop()?.toLowerCase();
  const extSupported = ['mp3', 'mp4', 'm4a', 'ogg', 'flac', 'wav', 'aac'].includes(ext ?? '');
  return supported.includes(file.type) || extSupported;
}
