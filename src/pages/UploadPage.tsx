import { useState, useCallback } from 'react';
import { CheckCircle, AlertCircle, Loader, Copy } from 'lucide-react';
import { UploadDropzone } from '../components/UploadDropzone';
import { Artwork } from '../components/Artwork';
import { useToast } from '../components/ToastProvider';
import { importFile, DuplicateTrackError } from '../lib/id3';
import { formatDuration } from '../lib/artwork';
import type { ImportResult } from '../types';

export function UploadPage() {
  const [results, setResults] = useState<ImportResult[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const { toast } = useToast();

  const handleFiles = useCallback(
    async (files: File[]) => {
      setIsImporting(true);

      const initial: ImportResult[] = files.map((f) => ({
        file: f,
        status: 'pending',
      }));
      setResults((prev) => [...initial, ...prev]);

      let successCount = 0;
      let errorCount = 0;
      let dupCount = 0;

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        try {
          const track = await importFile(file);
          successCount++;
          setResults((prev) =>
            prev.map((r) =>
              r.file === file ? { ...r, status: 'success', track } : r
            )
          );
        } catch (err) {
          if (err instanceof DuplicateTrackError) {
            dupCount++;
            setResults((prev) =>
              prev.map((r) =>
                r.file === file
                  ? { ...r, status: 'duplicate', track: err.existing, error: 'Already in library' }
                  : r
              )
            );
          } else {
            errorCount++;
            const msg =
              err instanceof Error
                ? err.message.includes('quota')
                  ? 'Storage quota exceeded'
                  : err.message
                : 'Failed to import';
            setResults((prev) =>
              prev.map((r) =>
                r.file === file ? { ...r, status: 'error', error: msg } : r
              )
            );
          }
        }
      }

      setIsImporting(false);

      if (successCount > 0) toast(`Imported ${successCount} track${successCount > 1 ? 's' : ''}`, 'success');
      if (dupCount > 0) toast(`${dupCount} duplicate${dupCount > 1 ? 's' : ''} skipped`, 'info');
      if (errorCount > 0) toast(`${errorCount} file${errorCount > 1 ? 's' : ''} failed to import`, 'error');
    },
    [toast]
  );

  const successResults = results.filter((r) => r.status === 'success');
  const failedResults = results.filter((r) => r.status === 'error');

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-xl font-medium text-cafe-50 mb-1">Upload Music</h1>
      <p className="text-sm text-cafe-200 mb-6">
        Add MP3, FLAC, OGG, or WAV files to your local library. Files are stored in your browser.
      </p>

      <UploadDropzone onFiles={handleFiles} disabled={isImporting} />

      {/* Import results */}
      {results.length > 0 && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-cafe-50">
              Import results
              {isImporting && (
                <span className="ml-2 text-cafe-300">
                  <Loader size={12} className="inline animate-spin" /> Processing…
                </span>
              )}
            </h2>
            <div className="flex gap-3 text-xs text-cafe-200">
              {successResults.length > 0 && (
                <span className="text-emerald-400">✓ {successResults.length} imported</span>
              )}
              {failedResults.length > 0 && (
                <span className="text-red-400">✕ {failedResults.length} failed</span>
              )}
            </div>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {results.map((r, i) => (
              <ImportResultRow key={i} result={r} />
            ))}
          </div>
        </div>
      )}

      {/* Storage note */}
      <div className="mt-8 p-4 rounded-lg bg-cafe-700/50 border border-cafe-500 text-xs text-cafe-200">
        <p className="font-medium text-cafe-100 mb-1">About browser storage</p>
        <p>
          Music is stored in your browser's IndexedDB. Most modern browsers allow 1–10 GB of
          local storage, but quotas vary. Safari on iOS may clear data if storage is low.{' '}
          <strong className="text-cafe-100">Export a backup</strong> regularly in Settings.
        </p>
      </div>
    </div>
  );
}

function ImportResultRow({ result }: { result: ImportResult }) {
  const { file, status, track, error } = result;

  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-lg border ${
        status === 'success'
          ? 'bg-emerald-900/20 border-emerald-800'
          : status === 'error'
          ? 'bg-red-900/20 border-red-800'
          : status === 'duplicate'
          ? 'bg-cafe-700/40 border-cafe-500'
          : 'bg-cafe-700/30 border-cafe-500'
      }`}
    >
      {/* Status icon */}
      <div className="flex-shrink-0">
        {status === 'pending' ? (
          <Loader size={16} className="text-cafe-200 animate-spin" />
        ) : status === 'success' ? (
          <CheckCircle size={16} className="text-emerald-400" />
        ) : status === 'duplicate' ? (
          <Copy size={16} className="text-cafe-300" />
        ) : (
          <AlertCircle size={16} className="text-red-400" />
        )}
      </div>

      {/* Artwork if available */}
      {track && <Artwork track={track} size={36} />}

      {/* Info */}
      <div className="flex-1 min-w-0">
        {track ? (
          <>
            <p className="text-sm text-cafe-50 truncate">{track.title}</p>
            <p className="text-xs text-cafe-200 truncate">
              {track.artist} · {formatDuration(track.duration)}
            </p>
          </>
        ) : (
          <p className="text-sm text-cafe-200 truncate">{file.name}</p>
        )}
        {error && <p className="text-xs text-red-400 mt-0.5">{error}</p>}
        {status === 'duplicate' && <p className="text-xs text-cafe-300 mt-0.5">Already in library</p>}
      </div>

      {/* File size */}
      <span className="text-xs text-cafe-300 flex-shrink-0">
        {(file.size / 1_048_576).toFixed(1)} MB
      </span>
    </div>
  );
}
