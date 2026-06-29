import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { UploadPage } from './pages/UploadPage';
import { SongsPage } from './pages/SongsPage';
import { PlaylistsPage } from './pages/PlaylistsPage';
import { PlaylistDetailPage } from './pages/PlaylistDetailPage';
import { NowPlayingPage } from './pages/NowPlayingPage';
import { SettingsPage } from './pages/SettingsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/now-playing" replace /> },
      { path: 'now-playing', element: <NowPlayingPage /> },
      { path: 'songs', element: <SongsPage /> },
      { path: 'playlists', element: <PlaylistsPage /> },
      { path: 'playlists/:playlistId', element: <PlaylistDetailPage /> },
      { path: 'upload', element: <UploadPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
]);
