import { Volume, Volume1, Volume2, VolumeX } from 'lucide-react';
import { useCallback } from 'react';
import { IconButton } from './IconButton';

interface VolumeSliderProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  className?: string;
  compact?: boolean;
}

function VolumeIcon({ volume }: { volume: number }) {
  if (volume === 0) return <VolumeX size={14} />;
  if (volume < 0.33) return <Volume size={14} />;
  if (volume < 0.67) return <Volume1 size={14} />;
  return <Volume2 size={14} />;
}

export function VolumeSlider({ label, value, onChange, className = '', compact = false }: VolumeSliderProps) {
  const toggle = useCallback(() => {
    onChange(value > 0 ? 0 : 0.8);
  }, [value, onChange]);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <IconButton
        label={value === 0 ? `Unmute ${label}` : `Mute ${label}`}
        size="sm"
        onClick={toggle}
      >
        <VolumeIcon volume={value} />
      </IconButton>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        aria-valuetext={`${Math.round(value * 100)}%`}
        className={compact ? 'w-20' : 'w-full'}
      />
      {!compact && (
        <span className="text-xs text-cafe-200 w-8 text-right tabular-nums">
          {Math.round(value * 100)}
        </span>
      )}
    </div>
  );
}
