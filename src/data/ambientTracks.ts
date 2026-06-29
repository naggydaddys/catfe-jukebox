import type { AmbientTrack } from '../types';

export const AMBIENT_TRACKS: AmbientTrack[] = [
  {
    id: 'rain',
    label: 'Rain',
    description: 'Soft rain against the café window',
    icon: 'CloudRain',
    url: '/audio/ambience/rain.mp3',
  },
  {
    id: 'catPurring',
    label: 'Cat Purring',
    description: 'A cozy sleeping cat purr loop',
    icon: 'Cat',
    url: '/audio/ambience/cat-purring.mp3',
  },
  {
    id: 'cafeAmbience',
    label: 'Café Ambience',
    description: 'Gentle café room tone and cups',
    icon: 'Coffee',
    url: '/audio/ambience/cafe-ambience.mp3',
  },
];
