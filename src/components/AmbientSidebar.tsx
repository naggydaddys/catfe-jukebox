import { CloudRain, Cat, Coffee, Volume2, RefreshCw } from 'lucide-react';
import { useAmbientMixer } from '../hooks/useAmbientMixer';
import type { AmbientTrackId } from '../types';

const AMBIENT_ICONS: Record<AmbientTrackId, React.ElementType> = {
  rain: CloudRain,
  catPurring: Cat,
  cafeAmbience: Coffee,
};

const AMBIENT_LABELS: Record<AmbientTrackId, string> = {
  rain: 'Rain',
  catPurring: 'Purring',
  cafeAmbience: 'Café',
};

const AMBIENT_ORDER: AmbientTrackId[] = ['rain', 'catPurring', 'cafeAmbience'];

export function AmbientSidebar() {
  const mixer = useAmbientMixer();

  return (
    <aside
      className="hidden lg:flex flex-col w-52 flex-shrink-0 border-l border-cafe-600/60"
      style={{ background: 'rgba(10,6,5,0.72)', backdropFilter: 'blur(12px)' }}
    >
      {/* Header */}
      <div className="px-4 py-5 border-b border-cafe-600 flex items-center justify-between">
        <div className="font-pixel text-brass-400 text-xs leading-tight">AMBIENT</div>
        <button
          onClick={mixer.resetAmbientDefaults}
          aria-label="Reset ambient defaults"
          className="text-cafe-300 hover:text-cafe-100 transition-colors"
        >
          <RefreshCw size={11} />
        </button>
      </div>

      {/* Channels */}
      <div className="flex-1 px-3 py-4 flex flex-col gap-5">
        {AMBIENT_ORDER.map((id) => {
          const ch = mixer.ambientState[id];
          const Icon = AMBIENT_ICONS[id];
          return (
            <div key={id} className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2" style={{ color: ch.enabled ? '#f5e6d3' : '#5a3820' }}>
                  <Icon size={13} className="flex-shrink-0" />
                  <span className="text-xs" style={{ fontWeight: ch.enabled ? 600 : 400 }}>
                    {AMBIENT_LABELS[id]}
                  </span>
                </div>
                <button
                  onClick={() => mixer.toggleAmbient(id)}
                  aria-pressed={ch.enabled}
                  aria-label={`${ch.enabled ? 'Disable' : 'Enable'} ${AMBIENT_LABELS[id]}`}
                  style={{
                    width: 28, height: 16,
                    borderRadius: 8,
                    border: 'none',
                    cursor: 'pointer',
                    padding: 2,
                    background: ch.enabled ? '#e85888' : 'rgba(255,255,255,0.1)',
                    transition: 'background 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <span style={{
                    width: 12, height: 12,
                    borderRadius: '50%',
                    background: '#fff',
                    display: 'block',
                    transition: 'transform 0.2s',
                    transform: ch.enabled ? 'translateX(12px)' : 'translateX(0)',
                  }} />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <Volume2 size={10} style={{ color: ch.enabled ? '#c9941a' : '#3a2010', flexShrink: 0 }} />
                <input
                  type="range"
                  min={0} max={1} step={0.01}
                  value={ch.volume}
                  onChange={(e) => mixer.setAmbientVolume(id, parseFloat(e.target.value))}
                  aria-label={`${AMBIENT_LABELS[id]} volume`}
                  disabled={!ch.enabled}
                  style={{
                    flex: 1,
                    accentColor: '#e85888',
                    opacity: ch.enabled ? 1 : 0.3,
                    cursor: ch.enabled ? 'pointer' : 'not-allowed',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-cafe-600">
        <p className="text-xs text-cafe-300">Good vibes ♪</p>
      </div>
    </aside>
  );
}
