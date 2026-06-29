import { NavLink } from 'react-router-dom';
import { Upload, Music, ListMusic, Radio, Settings } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/now-playing', icon: Radio, label: 'Playing' },
  { to: '/songs', icon: Music, label: 'Songs' },
  { to: '/playlists', icon: ListMusic, label: 'Playlists' },
  { to: '/upload', icon: Upload, label: 'Upload' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export function TopBar() {
  return (
    <header className="md:hidden border-b border-cafe-600/60 px-2" style={{ background: 'rgba(10,6,5,0.72)', backdropFilter: 'blur(12px)' }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 px-2 py-2">
          <span className="text-lg">🐱</span>
          <span className="font-pixel text-brass-400 text-xs">CATFÉ</span>
        </div>
        <nav className="flex" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-2 py-2 text-xs transition-colors ${
                  isActive ? 'text-brass-400' : 'text-cafe-200 hover:text-cafe-50'
                }`
              }
              aria-label={label}
            >
              <Icon size={18} />
              <span className="text-xs leading-none" style={{ fontSize: '0.6rem' }}>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
