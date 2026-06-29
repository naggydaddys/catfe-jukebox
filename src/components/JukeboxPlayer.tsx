import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
} from 'lucide-react';
import type { RepeatMode } from '../types';
import { usePlayer } from '../hooks/usePlayer';
import { usePlayerStore, selectCurrentTrackId } from '../state/playerStore';
import { useTracks } from '../hooks/useIndexedDb';
import { Artwork } from './Artwork';
import { formatDuration } from '../lib/artwork';

const REPEAT_CYCLE: RepeatMode[] = ['off', 'all', 'one'];

// ─── Equalizer bars ───────────────────────────────────────────────────────────

function VizBars({ active, scale = 1 }: { active: boolean; scale?: number }) {
  const w = Math.max(1, Math.round(2.5 * scale));
  const g = Math.max(1, Math.round(2 * scale));
  const h = Math.max(10, Math.round(16 * scale));
  const br = Math.max(1, Math.round(1 * scale));

  return (
    <div
      style={{ display: 'flex', alignItems: 'flex-end', gap: g, height: h, flexShrink: 0 }}
      aria-hidden="true"
    >
      {[0.65, 1, 0.5, 0.85, 0.55, 0.9, 0.4, 0.7].map((frac, i) => (
        <div
          key={i}
          style={{
            width: w,
            height: `${frac * 100}%`,
            background: '#e85888',
            borderRadius: br,
            transformOrigin: 'bottom',
            animation: active
              ? `viz-bounce ${0.55 + i * 0.07}s ease-in-out infinite ${i * 0.06}s`
              : 'none',
            transform: active ? undefined : 'scaleY(0.25)',
            opacity: active ? 0.9 : 0.35,
          }}
        />
      ))}
    </div>
  );
}

// ─── Control-strip button ─────────────────────────────────────────────────────

interface CtrlBtnProps {
  onClick: () => void;
  label: string;
  active?: boolean;
  disabled?: boolean;
  large?: boolean;
  scale?: number;
  children: React.ReactNode;
}

function CtrlBtn({
  onClick,
  label,
  active = false,
  disabled = false,
  large = false,
  scale = 1,
  children,
}: CtrlBtnProps) {
  const size = large ? Math.max(30, Math.round(44 * scale)) : Math.max(20, Math.round(32 * scale));

  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: large ? '50%' : Math.max(4, Math.round(6 * scale)),
        border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        flexShrink: 0,
        transition: 'all 0.12s',
        opacity: disabled ? 0.3 : 1,
        background: large
          ? 'linear-gradient(135deg, #e85888, #c94070)'
          : active
            ? 'rgba(232,88,136,0.22)'
            : 'rgba(255,255,255,0.07)',
        color: large ? '#0c0705' : active ? '#e85888' : '#b08060',
        boxShadow: large
          ? active
            ? '0 0 14px rgba(232,88,136,0.55), 0 2px 6px rgba(0,0,0,0.6)'
            : '0 2px 6px rgba(0,0,0,0.6)'
          : 'none',
      }}
    >
      {children}
    </button>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function JukeboxPlayer() {
  const player = usePlayer();
  const currentTrackId = usePlayerStore(selectCurrentTrackId);
  const queueTracks = useTracks(player.queue.slice(0, 9));
  const shellRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1); // 1.0 = 520 px reference width

  // Derive a scale factor from the shell's actual rendered width.
  useEffect(() => {
    const el = shellRef.current;
    if (!el) return;
    const update = () => setScale(el.getBoundingClientRect().width / 520);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Convert a reference-size px value to a scaled px string / number.
  const s = (px: number, min = 1) => `${Math.max(min, Math.round(px * scale))}px`;
  const sn = (px: number, min = 1) => Math.max(min, Math.round(px * scale));

  const cycleRepeat = useCallback(() => {
    const idx = REPEAT_CYCLE.indexOf(player.repeatMode);
    player.setRepeatMode(REPEAT_CYCLE[(idx + 1) % REPEAT_CYCLE.length]);
  }, [player.repeatMode, player.setRepeatMode]);

  const handlePlayTrack = useCallback((index: number) => {
    usePlayerStore.getState().setCurrentIndex(index);
    usePlayerStore.getState().setIsPlaying(true);
  }, []);

  const progressPct = player.duration > 0 ? (player.currentTime / player.duration) * 100 : 0;

  const iconSm = sn(13, 9);
  const iconMd = sn(15, 10);
  const iconPlay = sn(19, 12);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        maxWidth: 561,
        minWidth: 'min(260px, 100%)',
        userSelect: 'none',
      }}
    >
      {/* ── Jukebox shell container ──────────────────────────────── */}
      <div
        ref={shellRef}
        style={{ position: 'relative', width: '100%', aspectRatio: '1122 / 1402' }}
      >
        {/* ── Upper display cutout ──────────────────────────────── */}
        <div
          style={{
            position: 'absolute',
            top: '14.27%',
            left: '21.30%',
            width: '57.40%',
            height: '46.72%',
            background: '#0c0705',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            // Arch narrows ~177px per side horizontally (27% of 644px content width)
            // and reaches full width ~160px down (24% of 655px content height).
            borderRadius: '27% 27% 0 0 / 24% 24% 0 0',
            paddingTop: s(30, 16),
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: `${s(6, 4)} ${s(10, 6)} ${s(5, 3)}`,
              borderBottom: '1px solid rgba(232,88,136,0.25)',
              flexShrink: 0,
              gap: s(8, 4),
            }}
          >
            <span
              style={{
                fontFamily: "'Press Start 2P', monospace",
                fontSize: s(8, 5),
                color: '#e85888',
                letterSpacing: '0.1em',
                textShadow: '0 0 8px rgba(232,88,136,0.6)',
                whiteSpace: 'nowrap',
              }}
            >
              ♪ NOW PLAYING ♪
            </span>
            <VizBars active={player.isPlaying} scale={scale} />
          </div>

          {/* Track: artwork + title / artist / progress */}
          <div
            style={{
              display: 'flex',
              gap: s(10, 5),
              padding: `${s(8, 4)} ${s(10, 6)} ${s(6, 3)}`,
              flexShrink: 0,
            }}
          >
            <Artwork track={player.currentTrack} size={sn(72, 44)} rounded="sm" />

            <div
              style={{
                flex: 1,
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <p
                  style={{
                    fontSize: s(13, 8),
                    fontWeight: 600,
                    color: '#f5e6d3',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    margin: `0 0 ${s(3, 2)}`,
                    lineHeight: 1.25,
                  }}
                >
                  {player.currentTrack?.title ?? 'No track loaded'}
                </p>
                <p
                  style={{
                    fontSize: s(11, 7),
                    color: '#c9941a',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    margin: 0,
                  }}
                >
                  {player.currentTrack?.artist ?? '—'}
                </p>
              </div>

              {/* Progress bar */}
              <div>
                <div
                  role="slider"
                  aria-label="Playback position"
                  aria-valuemin={0}
                  aria-valuemax={Math.round(player.duration)}
                  aria-valuenow={Math.round(player.currentTime)}
                  tabIndex={0}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    player.seekTo(((e.clientX - rect.left) / rect.width) * player.duration);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight')
                      player.seekTo(Math.min(player.duration, player.currentTime + 5));
                    if (e.key === 'ArrowLeft') player.seekTo(Math.max(0, player.currentTime - 5));
                  }}
                  style={{
                    height: s(7, 4),
                    background: 'rgba(255,255,255,0.09)',
                    borderRadius: s(4, 2),
                    cursor: 'pointer',
                    marginBottom: s(4, 2),
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${progressPct}%`,
                      background: 'linear-gradient(90deg, #c9941a, #e85888)',
                      borderRadius: 'inherit',
                      transition: 'width 0.25s linear',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: s(9, 6), color: '#6a4028', fontFamily: 'monospace' }}>
                    {formatDuration(player.currentTime)}
                  </span>
                  <span style={{ fontSize: s(9, 6), color: '#6a4028', fontFamily: 'monospace' }}>
                    {formatDuration(player.duration)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div
            style={{
              height: 1,
              background: 'rgba(232,88,136,0.18)',
              flexShrink: 0,
              margin: `0 ${s(10, 6)}`,
            }}
          />

          {/* Queue list */}
          <div
            className="jukebox-queue"
            style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}
          >
            {player.queue.length === 0 ? (
              <p
                style={{
                  padding: `${s(16, 10)} ${s(10, 6)}`,
                  textAlign: 'center',
                  fontSize: s(10, 6),
                  color: '#4a2e18',
                  margin: 0,
                }}
              >
                Queue is empty — add songs from the library
              </p>
            ) : (
              player.queue.map((trackId, i) => {
                const track = queueTracks.find((t) => t.id === trackId);
                const isCurrent = i === player.currentIndex;
                return (
                  <button
                    key={`${trackId}-${i}`}
                    onClick={() => handlePlayTrack(i)}
                    aria-label={`Play ${track?.title ?? 'track'}`}
                    aria-current={isCurrent}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: s(6, 4),
                      width: '100%',
                      padding: `${s(6, 4)} ${s(10, 6)}`,
                      border: 'none',
                      background: isCurrent ? 'rgba(232,88,136,0.13)' : 'transparent',
                      borderLeft: `2px solid ${isCurrent ? '#e85888' : 'transparent'}`,
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span
                      style={{
                        width: s(18, 12),
                        textAlign: 'center',
                        fontSize: s(10, 6),
                        color: isCurrent ? '#e85888' : '#4a2e18',
                        flexShrink: 0,
                        fontFamily: 'monospace',
                      }}
                    >
                      {isCurrent ? '▶' : i + 1}
                    </span>
                    <span
                      style={{
                        flex: 1,
                        fontSize: s(12, 7),
                        color: isCurrent ? '#f5e6d3' : '#9a7050',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {track?.title ?? trackId}
                    </span>
                    {isCurrent ? (
                      <VizBars active={player.isPlaying} scale={scale} />
                    ) : (
                      track && (
                        <span
                          style={{
                            fontSize: s(9, 6),
                            color: '#4a2e18',
                            flexShrink: 0,
                            fontFamily: 'monospace',
                          }}
                        >
                          {formatDuration(track.duration)}
                        </span>
                      )
                    )}
                  </button>
                );
              })
            )}
            {player.queue.length > 9 && (
              <p
                style={{
                  padding: `${s(5, 3)} ${s(10, 6)}`,
                  fontSize: s(9, 6),
                  color: '#4a2e18',
                  textAlign: 'center',
                  margin: 0,
                }}
              >
                +{player.queue.length - 9} more in queue
              </p>
            )}
          </div>

          {/* CRT scan-line texture */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.03) 3px, rgba(0,0,0,0.03) 4px)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* ── Lower control strip cutout ────────────────────────── */}
        <div
          style={{
            position: 'absolute',
            top: '63.77%',
            left: '20.77%',
            width: '58.38%',
            height: '8.77%',
            background: '#0e0806',
            display: 'flex',
            alignItems: 'center',
            padding: `0 ${s(10, 5)}`,
            gap: s(6, 3),
          }}
        >
          <CtrlBtn
            onClick={() => player.setShuffle(!player.shuffle)}
            label={`Shuffle ${player.shuffle ? 'on' : 'off'}`}
            active={player.shuffle}
            scale={scale}
          >
            <Shuffle size={iconSm} />
          </CtrlBtn>

          <CtrlBtn
            onClick={player.previous}
            label="Previous track"
            disabled={player.queue.length === 0}
            scale={scale}
          >
            <SkipBack size={iconMd} />
          </CtrlBtn>

          <CtrlBtn
            onClick={player.togglePlay}
            label={player.isPlaying ? 'Pause' : 'Play'}
            disabled={!currentTrackId}
            large
            active={player.isPlaying}
            scale={scale}
          >
            {player.isLoading ? (
              <span
                style={{
                  width: iconPlay,
                  height: iconPlay,
                  border: '2px solid rgba(0,0,0,0.25)',
                  borderTopColor: '#0c0705',
                  borderRadius: '50%',
                  display: 'inline-block',
                  animation: 'spin 0.8s linear infinite',
                }}
              />
            ) : player.isPlaying ? (
              <Pause size={iconPlay} style={{ fill: '#0c0705', color: '#0c0705' }} />
            ) : (
              <Play size={iconPlay} style={{ fill: '#0c0705', color: '#0c0705', marginLeft: 1 }} />
            )}
          </CtrlBtn>

          <CtrlBtn
            onClick={player.next}
            label="Next track"
            disabled={player.queue.length === 0}
            scale={scale}
          >
            <SkipForward size={iconMd} />
          </CtrlBtn>

          <CtrlBtn
            onClick={cycleRepeat}
            label={`Repeat: ${player.repeatMode}`}
            active={player.repeatMode !== 'off'}
            scale={scale}
          >
            {player.repeatMode === 'one' ? <Repeat1 size={iconSm} /> : <Repeat size={iconSm} />}
          </CtrlBtn>

          {/* Volume */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              gap: s(5, 3),
              minWidth: 0,
              paddingLeft: s(4, 2),
            }}
          >
            <Volume2 size={sn(11, 8)} style={{ color: '#6a4028', flexShrink: 0 }} />
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={player.mainVolume}
              onChange={(e) => player.setMainVolume(parseFloat(e.target.value))}
              aria-label="Main volume"
              style={{ flex: 1, accentColor: '#c9941a', cursor: 'pointer' }}
            />
          </div>
        </div>

        {/* ── Shell base (off state) ────────────────────────────── */}
        <img
          src="/jukebox/jukebox-shell-off.png"
          alt=""
          aria-hidden="true"
          className="pixel-art"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        />

        {/* ── Shell glow layer (screen blend, slow opacity pulse) ── */}
        <img
          src="/jukebox/jukebox-shell-on.png"
          alt=""
          aria-hidden="true"
          className="pixel-art jukebox-glow-layer"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        />

        {/* ── Soju cat at the left base ─────────────────────────── */}
        <img
          src="/cats/soju.png"
          alt="Soju the cat"
          className="pixel-art"
          style={{
            position: 'absolute',
            bottom: '-6%',
            right: '30%',
            transform: 'translateX(-20%)',
            width: '72%',
            pointerEvents: 'none',
          }}
        />

        {/* ── Tofu cat at the right base ────────────────────────── */}
        <img
          src="/cats/tofu.png"
          alt="Tofu the cat"
          className="pixel-art"
          style={{
            position: 'absolute',
            bottom: '-4%',
            left: '45%',
            transform: 'translateX(20%)',
            width: '55%',
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
}
