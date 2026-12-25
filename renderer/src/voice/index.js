import { piperEngine } from './piper.js';
import { espeakEngine } from './espeak.js';
import { sayEngine } from './say.js';

const LOCAL = { piper: piperEngine, espeak: espeakEngine, say: sayEngine };
const CLOUD_NAMES = ['openai', 'elevenlabs', 'google', 'azure', 'aws', 'cloud'];

// Picks a voice engine. "auto" uses the first local engine available.
export async function pickEngine(name = 'auto') {
  if (CLOUD_NAMES.some((c) => name.includes(c))) {
    throw new Error('cloud voice engines are not included in this build; use a local engine');
  }
  if (name === 'auto') {
    for (const engine of Object.values(LOCAL)) {
      if (await engine.available()) return engine;
    }
    throw new Error('no local voice engine found. Install piper (set MOTION3D_PIPER_MODEL), espeak-ng, or use macOS say; or give voiceover cues a "file".');
  }
  const engine = LOCAL[name];
  if (!engine) throw new Error(`unknown voice engine "${name}"`);
  if (!(await engine.available())) throw new Error(`voice engine "${name}" is not available on this machine`);
  return engine;
}
