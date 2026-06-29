export type TrackSource = 'default' | 'upload';
export type RepeatMode = 'off' | 'all' | 'one';
export type AmbientTrackId = 'rain' | 'catPurring' | 'cafeAmbience';
export type Theme = 'light' | 'dark' | 'system';

export interface Track {
  id: string;
  source: TrackSource;
  title: string;
  artist: string;
  album: string;
  duration: number;
  year?: number;
  genre?: string;
  artworkBlobId?: string;
  audioBlobId?: string;
  defaultAudioUrl?: string;
  defaultArtworkUrl?: string;
  contentHash?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlobDoc {
  id: string;
  type: 'audio' | 'artwork';
  blob: Blob;
  createdAt: string;
}

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AmbientChannelSettings {
  enabled: boolean;
  volume: number;
}

export interface AmbientSettings {
  rain: AmbientChannelSettings;
  catPurring: AmbientChannelSettings;
  cafeAmbience: AmbientChannelSettings;
}

export interface AppSettings {
  id: 'settings';
  theme: Theme;
  repeatMode: RepeatMode;
  shuffle: boolean;
  lastQueue: string[];
  lastQueueIndex: number;
  lastTrackId?: string;
  lastPosition: number;
  mainVolume: number;
  ambient: AmbientSettings;
  updatedAt: string;
}

export interface AmbientTrack {
  id: AmbientTrackId;
  label: string;
  description: string;
  icon: string;
  url: string;
}

export interface QueueState {
  trackIds: string[];
  currentIndex: number;
}

export interface ImportResult {
  file: File;
  status: 'success' | 'error' | 'duplicate' | 'pending';
  track?: Track;
  error?: string;
}

export interface BackupExport {
  version: number;
  exportedAt: string;
  tracks: Track[];
  playlists: Playlist[];
  settings: AppSettings;
}

export interface AmbientState {
  rain: AmbientChannelSettings;
  catPurring: AmbientChannelSettings;
  cafeAmbience: AmbientChannelSettings;
}
