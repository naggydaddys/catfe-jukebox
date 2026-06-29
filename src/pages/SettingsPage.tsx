import { useState, useCallback, useEffect } from 'react';
import { Download, Upload, Trash2 } from 'lucide-react';
import { usePlayer } from '../hooks/usePlayer';
import { useToast } from '../components/ToastProvider';
import { clearUploadedTracks, getSettings } from '../db/indexedDb';
import { exportBackup, downloadBackup, importBackup } from '../lib/backup';
import { useTrackCount } from '../hooks/useIndexedDb';

export function SettingsPage() {
  const player = usePlayer();
  const { toast } = useToast();
  const trackCount = useTrackCount();
  const [storageEstimate, setStorageEstimate] = useState<{ used: number; quota: number } | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    getSettings();
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      navigator.storage.estimate().then((e) => {
        setStorageEstimate({ used: e.usage ?? 0, quota: e.quota ?? 0 });
      });
    }
  }, []);

  const handleExport = useCallback(async () => {
    setExporting(true);
    try {
      const backup = await exportBackup();
      downloadBackup(backup);
      toast('Backup downloaded', 'success');
    } catch {
      toast('Export failed', 'error');
    } finally {
      setExporting(false);
    }
  }, [toast]);

  const handleImport = useCallback(
    async (file: File) => {
      try {
        const { tracksImported, playlistsImported } = await importBackup(file);
        toast(`Imported ${tracksImported} tracks, ${playlistsImported} playlists`, 'success');
      } catch (err) {
        toast(`Import failed: ${err instanceof Error ? err.message : 'Unknown error'}`, 'error');
      }
    },
    [toast]
  );

  const handleClearLibrary = useCallback(async () => {
    if (!confirm('Delete all uploaded tracks? Default tracks will remain. This cannot be undone.')) return;
    await clearUploadedTracks();
    toast('Uploaded tracks cleared', 'info');
  }, [toast]);

  const handleClearQueue = useCallback(() => {
    player.clearQueue();
    toast('Queue cleared', 'info');
  }, [player, toast]);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-xl font-medium text-cafe-50 mb-6">Settings</h1>

      {/* Backup */}
      <section className="mb-6">
        <h2 className="text-sm font-medium text-cafe-50 mb-3">Backup & Restore</h2>
        <div className="p-4 bg-cafe-700 rounded-xl border border-cafe-500 space-y-3">
          <p className="text-xs text-cafe-200">
            Export your library metadata, playlists, and settings. Audio files are not included —
            re-upload them after restoring.
          </p>
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={handleExport}
              disabled={exporting}
              className="flex items-center gap-2 px-4 py-2 bg-brass-700 hover:bg-brass-600 text-brass-100 rounded-lg text-sm disabled:opacity-50 transition-colors"
            >
              <Download size={14} />
              {exporting ? 'Exporting…' : 'Export backup'}
            </button>
            <label className="flex items-center gap-2 px-4 py-2 bg-cafe-600 hover:bg-cafe-500 text-cafe-50 rounded-lg text-sm cursor-pointer transition-colors">
              <Upload size={14} />
              Import backup
              <input
                type="file"
                accept=".json,application/json"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImport(f);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>
      </section>

      {/* Storage */}
      <section className="mb-6">
        <h2 className="text-sm font-medium text-cafe-50 mb-3">Storage</h2>
        <div className="p-4 bg-cafe-700 rounded-xl border border-cafe-500 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-cafe-200">Tracks in library</span>
            <span className="text-cafe-50 font-medium">{trackCount}</span>
          </div>
          {storageEstimate && (
            <>
              <div className="flex items-center justify-between text-sm">
                <span className="text-cafe-200">Used storage</span>
                <span className="text-cafe-50 font-medium">{formatBytes(storageEstimate.used)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-cafe-200">Available quota</span>
                <span className="text-cafe-50 font-medium">{formatBytes(storageEstimate.quota)}</span>
              </div>
              <div className="w-full bg-cafe-600 rounded-full h-2">
                <div
                  className="bg-brass-500 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (storageEstimate.used / storageEstimate.quota) * 100)}%` }}
                />
              </div>
            </>
          )}
          <p className="text-xs text-cafe-300">
            Browser storage is shared across tabs. Safari/iOS may clear data when storage is low.
            Export backups regularly.
          </p>
        </div>
      </section>

      {/* Danger zone */}
      <section className="mb-6">
        <h2 className="text-sm font-medium text-red-400 mb-3">Danger Zone</h2>
        <div className="p-4 bg-cafe-700 rounded-xl border border-red-900/50 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-cafe-50">Clear queue</p>
              <p className="text-xs text-cafe-300">Remove all tracks from the current queue</p>
            </div>
            <button
              onClick={handleClearQueue}
              className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 border border-red-800 hover:border-red-700 rounded-lg transition-colors"
            >
              Clear queue
            </button>
          </div>
          <div className="border-t border-cafe-600 pt-3 flex items-center justify-between">
            <div>
              <p className="text-sm text-cafe-50">Delete uploaded tracks</p>
              <p className="text-xs text-cafe-300">Remove all uploaded music (default tracks remain)</p>
            </div>
            <button
              onClick={handleClearLibrary}
              className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 border border-red-800 hover:border-red-700 rounded-lg transition-colors"
            >
              <Trash2 size={13} /> Delete
            </button>
          </div>
        </div>
      </section>

      {/* About */}
      <section>
        <div className="p-4 bg-cafe-700/50 rounded-xl border border-cafe-600 text-center">
          <span className="text-2xl">🐱</span>
          <p className="text-sm text-cafe-100 mt-2 font-pixel" style={{ fontSize: '0.7rem' }}>CATFÉ JUKEBOX</p>
          <p className="text-xs text-cafe-300 mt-1">v1.0 · Local-first PWA · No servers</p>
        </div>
      </section>
    </div>
  );
}
