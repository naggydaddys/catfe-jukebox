import { useCallback, useRef, useState, type DragEvent } from 'react';
import { Upload, FolderOpen } from 'lucide-react';
import { isAudioSupported } from '../lib/audio';

interface UploadDropzoneProps {
  onFiles: (files: File[]) => void;
  disabled?: boolean;
}

export function UploadDropzone({ onFiles, disabled = false }: UploadDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList) return;
      const valid = Array.from(fileList).filter(isAudioSupported);
      if (valid.length > 0) onFiles(valid);
    },
    [onFiles]
  );

  const onDragOver = (e: DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = () => setIsDragging(false);
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div
      role="region"
      aria-label="Upload music files"
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`
        relative border-2 border-dashed rounded-2xl p-12 flex flex-col items-center gap-4
        transition-all duration-200 cursor-pointer
        ${isDragging
          ? 'border-brass-400 bg-brass-900/20 scale-[1.01]'
          : 'border-cafe-400 bg-cafe-700/50 hover:border-brass-500 hover:bg-cafe-700'
        }
        ${disabled ? 'opacity-50 pointer-events-none' : ''}
      `}
      onClick={() => inputRef.current?.click()}
    >
      <div className={`p-6 rounded-full transition-colors ${isDragging ? 'bg-brass-600/30' : 'bg-cafe-500'}`}>
        {isDragging ? (
          <Upload size={40} className="text-brass-400 animate-bounce" />
        ) : (
          <Upload size={40} className="text-cafe-200" />
        )}
      </div>

      <div className="text-center">
        <p className="text-lg font-medium text-cafe-50">
          {isDragging ? 'Drop your music here' : 'Drop MP3 files here'}
        </p>
        <p className="text-sm text-cafe-200 mt-1">or click to browse</p>
        <p className="text-xs text-cafe-300 mt-2">
          Supports MP3, M4A, FLAC, OGG, WAV · Batch import supported
        </p>
      </div>

      <button
        type="button"
        className="flex items-center gap-2 px-5 py-2.5 bg-brass-600 hover:bg-brass-500 text-cafe-900 font-medium rounded-lg text-sm transition-colors"
        onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}
      >
        <FolderOpen size={16} />
        Browse files
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="audio/*,.mp3,.m4a,.flac,.ogg,.wav,.aac"
        multiple
        className="sr-only"
        onChange={(e) => handleFiles(e.target.files)}
        aria-label="Select audio files"
      />
    </div>
  );
}
