import { NavLink } from 'react-router-dom';
import { Upload, Music, ListMusic, Radio, Settings } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/now-playing', icon: Radio, label: 'Now Playing' },
  { to: '/songs', icon: Music, label: 'Songs' },
  { to: '/playlists', icon: ListMusic, label: 'Playlists' },
  { to: '/upload', icon: Upload, label: 'Upload' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export function Sidebar() {
  return (
    <aside className="hidden md:flex flex-col w-52 border-r border-cafe-600/60 flex-shrink-0" style={{ background: 'rgba(10,6,5,0.72)', backdropFilter: 'blur(12px)' }}>
      {/* Logo */}
      <div className="px-4 py-5 border-b border-cafe-600">
        <div className="flex items-center gap-2">
          <span className="text-2xl" role="img" aria-label="Cat">🐱</span>
          <div>
            <div className="font-pixel text-brass-400 text-xs leading-tight">CATFÉ</div>
            <div className="font-pixel text-brass-300 text-xs leading-tight opacity-70">JUKEBOX</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-3 space-y-0.5" aria-label="Main navigation">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar-item ${isActive ? 'active' : ''}`
            }
            aria-current={undefined}
          >
            <Icon size={16} className="flex-shrink-0" />
            <span className="text-sm">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-cafe-600">
        <p className="text-xs text-cafe-300">Local-first music ♪</p>
      </div>
    </aside>
  );
}
