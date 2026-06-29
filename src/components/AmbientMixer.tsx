import { CloudRain, Cat, Coffee } from 'lucide-react';
import type { AmbientTrackId } from '../types';
import type { useAmbientMixer } from '../hooks/useAmbientMixer';
import { VolumeSlider } from './VolumeSlider';

type AmbientMixerHook = ReturnType<typeof useAmbientMixer>;

interface AmbientMixerProps {
  mixer: AmbientMixerHook;
  compact?: boolean;
}

const ICONS: Record<AmbientTrackId, React.ElementType> = {
  rain: CloudRain,
  catPurring: Cat,
  cafeAmbience: Coffee,
};

const LABELS: Record<AmbientTrackId, string> = {
  rain: 'Rain',
  catPurring: 'Cat Purring',
  cafeAmbience: 'Café Ambience',
};

const DESCRIPTIONS: Record<AmbientTrackId, string> = {
  rain: 'Soft rain against the window',
  catPurring: 'A cozy sleeping cat',
  cafeAmbience: 'Gentle café room tone',
};

const AMBIENT_IDS: AmbientTrackId[] = ['rain', 'catPurring', 'cafeAmbience'];

export function AmbientMixer({ mixer, compact = false }: AmbientMixerProps) {
  const { ambientState, toggleAmbient, setAmbientVolume } = mixer;

  return (
    <div className={`flex flex-col gap-${compact ? '2' : '3'}`}>
      {!compact && (
        <h3 className="text-xs font-pixel text-brass-400 tracking-wider uppercase px-1">
          Ambience
        </h3>
      )}

      {AMBIENT_IDS.map((id) => {
        const ch = ambientState[id];
        const Icon = ICONS[id];
        const label = LABELS[id];

        return (
          <div
            key={id}
            className={`flex flex-col gap-1.5 rounded-lg ${compact ? 'px-0' : 'p-3 bg-cafe-700/50 border border-cafe-500'}`}
          >
            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() => toggleAmbient(id)}
                aria-pressed={ch.enabled}
                aria-label={`${ch.enabled ? 'Disable' : 'Enable'} ${label}`}
                className={`
                  flex items-center gap-2 flex-1 text-sm font-medium transition-colors
                  ${ch.enabled ? 'text-brass-300' : 'text-cafe-200 hover:text-cafe-50'}
                `}
              >
                <div className={`
                  p-1.5 rounded-lg transition-colors
                  ${ch.enabled ? 'bg-brass-700/60 text-brass-300' : 'bg-cafe-600 text-cafe-300'}
                `}>
                  <Icon size={14} />
                </div>
                {label}
                <span className={`ml-auto text-xs px-1.5 py-0.5 rounded ${ch.enabled ? 'bg-brass-700/50 text-brass-400' : 'bg-cafe-600 text-cafe-300'}`}>
                  {ch.enabled ? 'ON' : 'OFF'}
                </span>
              </button>
            </div>

            {!compact && (
              <p className="text-xs text-cafe-300 ml-10">{DESCRIPTIONS[id]}</p>
            )}

            <div className="ml-10">
              <VolumeSlider
                label={`${label} volume`}
                value={ch.volume}
                onChange={(v) => setAmbientVolume(id, v)}
                compact={compact}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
