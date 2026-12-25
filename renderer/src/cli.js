import { renderSpec } from './render.js';
import { loadSpec } from './spec.js';

const USAGE = `motion3d — render a timeline spec to MP4

Usage:
  motion3d render <spec.json> <out.mp4> [--quiet]
  motion3d validate <spec.json>

Environment:
  MOTION3D_CHROMIUM     path to a Chromium binary (optional)
  MOTION3D_PIPER_MODEL  path to a piper .onnx voice model (optional)
  MOTION3D_PIPER_BIN    piper binary name or path (default: piper)`;

export async function main(argv) {
  const [cmd, ...rest] = argv;
  const quiet = rest.includes('--quiet');
  const args = rest.filter((a) => a !== '--quiet');
  const log = quiet ? () => {} : (m) => console.log(m);

  if (cmd === 'render' && args.length === 2) {
    await renderSpec(args[0], args[1], { log });
    return;
  }
  if (cmd === 'validate' && args.length === 1) {
    const { spec } = await loadSpec(args[0]);
    console.log(`ok: ${spec.shots.length} shot(s), ${spec.duration}s at ${spec.width}x${spec.height} ${spec.fps}fps`);
    return;
  }
  console.log(USAGE);
  if (cmd && cmd !== 'help' && cmd !== '--help') process.exitCode = 2;
}
