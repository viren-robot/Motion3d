import fs from 'node:fs/promises';
import path from 'node:path';
import { PRESETS } from './presets.js';

export const TEMPLATES = ['title-card', 'lower-third', 'end-card'];
const VOICE_ENGINES = ['auto', 'piper', 'espeak', 'say', 'file'];

// Reads and validates a spec. Returns a normalised copy; throws with a clear message on error.
export async function loadSpec(specPath) {
  const abs = path.resolve(specPath);
  const raw = JSON.parse(await fs.readFile(abs, 'utf8'));
  return { spec: validateSpec(raw, path.dirname(abs)), specDir: path.dirname(abs) };
}

export function validateSpec(spec, specDir = process.cwd()) {
  const fail = (msg) => { throw new Error(`invalid spec: ${msg}`); };
  if (!spec || typeof spec !== 'object') fail('top level must be an object');
  const preset = spec.preset ?? '16:9';
  if (!PRESETS[preset]) fail(`unknown preset "${preset}" (use ${Object.keys(PRESETS).join(', ')})`);

  if (!Array.isArray(spec.shots) || spec.shots.length === 0) fail('shots must be a non-empty array');
  const shots = spec.shots.map((s, i) => {
    if (typeof s.scene !== 'string') fail(`shots[${i}].scene must be a path string`);
    const duration = Number(s.duration);
    if (!(duration > 0)) fail(`shots[${i}].duration must be > 0`);
    let transitionIn = null;
    if (s.transitionIn) {
      if (i === 0) fail('shots[0] cannot have transitionIn');
      if (s.transitionIn.type !== 'dip') fail(`shots[${i}].transitionIn.type must be "dip"`);
      const d = Number(s.transitionIn.duration ?? 0.5);
      if (!(d > 0)) fail(`shots[${i}].transitionIn.duration must be > 0`);
      transitionIn = { type: 'dip', color: s.transitionIn.color ?? '#000000', duration: d };
    }
    return { id: s.id ?? `shot${i}`, scene: path.resolve(specDir, s.scene), duration, transitionIn, params: s.params ?? {} };
  });

  const titles = (spec.titles ?? []).map((t, i) => {
    if (!TEMPLATES.includes(t.template)) fail(`titles[${i}].template must be one of ${TEMPLATES.join(', ')}`);
    if (typeof t.text !== 'string') fail(`titles[${i}].text is required`);
    const start = Number(t.start ?? 0);
    const duration = Number(t.duration);
    if (!(duration > 0)) fail(`titles[${i}].duration must be > 0`);
    return {
      template: t.template,
      text: t.text,
      subtitle: t.subtitle ?? '',
      start,
      duration,
      fadeIn: Number(t.fadeIn ?? 0.4),
      fadeOut: Number(t.fadeOut ?? 0.4),
    };
  });

  const voiceover = (spec.voiceover ?? []).map((c, i) => {
    const at = Number(c.at ?? 0);
    if (!(at >= 0)) fail(`voiceover[${i}].at must be >= 0`);
    if (!c.text && !c.file) fail(`voiceover[${i}] needs "text" or "file"`);
    const engine = c.engine ?? spec.voice?.engine ?? 'auto';
    if (!VOICE_ENGINES.includes(engine)) fail(`voiceover[${i}].engine "${engine}" is not available (cloud engines are not included)`);
    return { at, text: c.text, file: c.file ? path.resolve(specDir, c.file) : undefined, voice: c.voice, engine };
  });

  const duration = shots.reduce((sum, s) => sum + s.duration, 0);
  return {
    name: spec.name ?? 'motion3d',
    preset,
    ...PRESETS[preset],
    shots,
    titles,
    voiceover,
    voice: { engine: spec.voice?.engine ?? 'auto' },
    duration,
  };
}
