import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { AmbientSidebar } from './AmbientSidebar';
import { TopBar } from './TopBar';
import { PlayerBar } from './PlayerBar';

export function AppShell() {
  const location = useLocation();
  const isNowPlaying = location.pathname === '/now-playing';

  return (
    <div
      className="flex flex-col h-full overflow-hidden relative"
      style={{
        backgroundImage: 'url(/cafe-bg.webp)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Dark overlay — lighter on Now Playing so the scene shows through */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background: isNowPlaying ? 'rgba(10, 6, 5, 0.45)' : 'rgba(10, 6, 5, 1)',
          transition: 'background 0.4s ease',
        }}
      />

      {/* All children above the overlay */}
      <div className="relative flex flex-col h-full overflow-hidden">
        <TopBar />

        <div className="flex flex-1 overflow-hidden">
          <Sidebar />

          {/* Main content */}

          <main
            className={`flex-1 ${isNowPlaying ? 'overflow-hidden flex flex-col' : 'overflow-y-auto pb-20'}`}
            id="main-content"
            aria-label="Main content"
          >
            <Outlet />
          </main>

          <AmbientSidebar />
        </div>

        {/* Persistent player bar */}
        {!isNowPlaying && <PlayerBar />}
      </div>
    </div>
  );
}
