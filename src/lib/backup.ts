import { db, getSettings } from '../db/indexedDb';
import type { BackupExport } from '../types';

const BACKUP_VERSION = 1;

export async function exportBackup(): Promise<BackupExport> {
  const [tracks, playlists, settings] = await Promise.all([
    db.tracks.toArray(),
    db.playlists.toArray(),
    getSettings(),
  ]);

  return {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    tracks,
    playlists,
    settings,
  };
}

export function downloadBackup(backup: BackupExport): void {
  const json = JSON.stringify(backup, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `catfe-jukebox-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importBackup(
  file: File,
  options: { overwrite?: boolean } = {}
): Promise<{ tracksImported: number; playlistsImported: number }> {
  const text = await file.text();
  const backup: BackupExport = JSON.parse(text);

  if (backup.version !== BACKUP_VERSION) {
    throw new Error(`Unsupported backup version: ${backup.version}`);
  }

  let tracksImported = 0;
  let playlistsImported = 0;

  await db.transaction('rw', db.tracks, db.playlists, async () => {
    for (const track of backup.tracks ?? []) {
      const exists = await db.tracks.get(track.id);
      if (!exists || options.overwrite) {
        // Mark uploaded tracks without blobs as needing relink
        if (track.source === 'upload') {
          const blobExists = track.audioBlobId
            ? await db.blobs.get(track.audioBlobId)
            : null;
          if (!blobExists) {
            await db.tracks.put({ ...track, audioBlobId: undefined });
          } else {
            await db.tracks.put(track);
          }
        } else {
          await db.tracks.put(track);
        }
        tracksImported++;
      }
    }

    for (const playlist of backup.playlists ?? []) {
      const exists = await db.playlists.get(playlist.id);
      if (!exists || options.overwrite) {
        await db.playlists.put(playlist);
        playlistsImported++;
      }
    }
  });

  return { tracksImported, playlistsImported };
}
