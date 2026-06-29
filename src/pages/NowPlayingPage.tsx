import { JukeboxPlayer } from '../components/JukeboxPlayer';

export function NowPlayingPage() {
  return (
    <div className="flex flex-1 items-center justify-center overflow-hidden px-3 sm:px-6 py-3">
      <div style={{ width: '100%', maxWidth: 561, minWidth: 'min(260px, 100%)' }}>
        <JukeboxPlayer />
      </div>
    </div>
  );
}
