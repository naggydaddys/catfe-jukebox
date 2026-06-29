/**
 * Generates silent WAV placeholder audio files for development.
 * Run: node scripts/generate-audio-placeholders.js
 *
 * For production, replace with real royalty-free lo-fi tracks.
 * Recommended sources:
 * - https://pixabay.com/music/ (search "lofi", filter royalty-free)
 * - https://freemusicarchive.org/
 * - https://www.bensound.com/ (check license)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

function createSilentWav(durationSeconds = 5) {
  const sampleRate = 44100;
  const numChannels = 1;
  const bitsPerSample = 16;
  const numSamples = Math.floor(sampleRate * durationSeconds);
  const dataSize = numSamples * numChannels * (bitsPerSample / 8);
  const fileSize = 44 + dataSize;

  const buffer = Buffer.alloc(fileSize);
  let offset = 0;

  // RIFF header
  buffer.write('RIFF', offset); offset += 4;
  buffer.writeUInt32LE(fileSize - 8, offset); offset += 4;
  buffer.write('WAVE', offset); offset += 4;

  // fmt chunk
  buffer.write('fmt ', offset); offset += 4;
  buffer.writeUInt32LE(16, offset); offset += 4; // chunk size
  buffer.writeUInt16LE(1, offset); offset += 2;  // PCM
  buffer.writeUInt16LE(numChannels, offset); offset += 2;
  buffer.writeUInt32LE(sampleRate, offset); offset += 4;
  buffer.writeUInt32LE(sampleRate * numChannels * (bitsPerSample / 8), offset); offset += 4;
  buffer.writeUInt16LE(numChannels * (bitsPerSample / 8), offset); offset += 2;
  buffer.writeUInt16LE(bitsPerSample, offset); offset += 2;

  // data chunk
  buffer.write('data', offset); offset += 4;
  buffer.writeUInt32LE(dataSize, offset); offset += 4;
  // remaining bytes are zero (silence)

  return buffer;
}

const tracks = [
  'coffee-shop-lofi',
  'purrfect-day',
  'afternoon-nap',
  'rainy-window',
  'cat-nap-bossa',
];

const ambience = ['rain', 'cat-purring', 'cafe-ambience'];

console.log('Generating placeholder audio files...');

for (const name of tracks) {
  const outPath = path.join(root, 'public', 'audio', 'default-tracks', `${name}.mp3`);
  if (!fs.existsSync(outPath)) {
    fs.writeFileSync(outPath, createSilentWav(10));
    console.log(`  Created: ${name}.mp3 (silent placeholder — replace with real audio)`);
  } else {
    console.log(`  Exists: ${name}.mp3 (skipped)`);
  }
}

for (const name of ambience) {
  const outPath = path.join(root, 'public', 'audio', 'ambience', `${name}.mp3`);
  if (!fs.existsSync(outPath)) {
    fs.writeFileSync(outPath, createSilentWav(10));
    console.log(`  Created: ${name}.mp3 (silent placeholder — replace with real audio)`);
  } else {
    console.log(`  Exists: ${name}.mp3 (skipped)`);
  }
}

console.log('\nDone! Replace placeholder files with real audio for full functionality.');
console.log('See README.md for recommended audio sources.');
