# motion3d renderer

Renders a JSON timeline of Three.js scenes into an H.264 MP4, frame by frame, in headless Chromium. Output is repeatable: frame `i` is always drawn at `t = i / fps`.

## Requirements

- Node.js 20 or newer
- ffmpeg on your `PATH` (with `libx264` and `aac`)
- Chromium. Playwright can use its own build, or point `MOTION3D_CHROMIUM` at an existing Chromium binary.
- Optional voice engines (local only): `piper` with `MOTION3D_PIPER_MODEL`, `espeak-ng`, or macOS `say`. You can also supply your own audio files.

## Install

Run these by hand, from the `renderer/` folder:

```bash
npm install
```

To use a Chromium you already have:

```bash
export MOTION3D_CHROMIUM=/path/to/chromium
```

## Render the demo

```bash
node bin/motion3d.js render examples/demo/spec.json out/demo.mp4
```

The demo is 10 seconds at 1280×720 and 24 fps. It has two shots, a dip to black, three titles and a short tone as a stand-in for narration.

Check a spec without rendering:

```bash
node bin/motion3d.js validate examples/demo/spec.json
```

## Spec format

```json
{
  "preset": "720p-draft",
  "shots": [
    { "id": "orbit", "scene": "./scenes/orbit.js", "duration": 6 },
    { "id": "grid", "scene": "./scenes/grid.js", "duration": 4,
      "transitionIn": { "type": "dip", "color": "#000000", "duration": 0.6 } }
  ],
  "titles": [
    { "template": "title-card", "text": "motion3d", "subtitle": "optional", "start": 0.3, "duration": 2.8, "fadeIn": 0.5, "fadeOut": 0.5 }
  ],
  "voiceover": [
    { "at": 0.5, "text": "Narration", "engine": "auto" },
    { "at": 3.0, "file": "./narration/line.wav", "engine": "file" }
  ]
}
```

- **Presets:** `16:9` (1920×1080, 30 fps), `4k` (3840×2160, 30 fps), `9:16` (1080×1920, 30 fps), `square` (1080×1080, 30 fps), `720p-draft` (1280×720, 24 fps).
- **Shots:** each `scene` path is relative to the spec file. A shot's `duration` is in seconds.
- **Dip transitions:** `transitionIn` is centred on the start of its shot. It fades to the colour and back over `duration`.
- **Titles:** templates are `title-card`, `lower-third` and `end-card`. Each fades in and out.
- **Voiceover:** each cue needs `text` (synthesised by a local engine) or `file`. `engine` is `auto`, `piper`, `espeak`, `say` or `file`. `auto` uses the first local engine it finds.
- **Audio:** the mix is high-pass filtered at 80 Hz and normalised to -16 LUFS in two passes. The output is 48 kHz stereo AAC. A silent track is written if there are no cues.

## Writing a scene

A scene module exports `setup({ THREE, scene, camera, renderer, width, height, duration, params })`. It returns `update(t)`, which is called once per frame with the time in seconds within its shot.

```js
import { standardRig, shadowFloor, keyframeCamera, glossy, circlePositions, noiseSculpt } from '../../lib/index.js';

export function setup({ THREE, scene, camera, width, height }) {
  camera.aspect = width / height;
  standardRig(scene);
  shadowFloor(scene);
  // ...add meshes...
  const cam = keyframeCamera(camera, [
    { t: 0, pos: [6, 3, 8], look: [0, 0, 0], fov: 40 },
    { t: 6, pos: [-6, 2.5, 6], look: [0, 0, 0], fov: 40 },
  ]);
  return { update(t) { cam(t); } };
}
```

`lib/` provides:

- `camera.js`: `keyframeCamera` (Catmull-Rom position and look-at, with optional FOV keys) and `catmullRomPoint`.
- `textures.js`: `canvasTexture`, `checkerTexture` and `labelTexture`. Meshes from three.js already carry UVs.
- `lights.js`: `standardRig` (shadow-casting key, fill and rim lights) and `shadowFloor`.
- `layout.js`: `gridPositions` and `circlePositions`.
- `materials.js`: presets `glossy`, `metal`, `glass` and `matte`, plus `timeShader`, a ShaderMaterial with a `uTime` uniform.
- `sculpt.js`: `noise3`, `fbm3` (deterministic) and `noiseSculpt`, which animates a mesh with noise and an optional brush.

## Tests

```bash
npm test
```

## Privacy

Rendering is local. See [PRIVACY.md](PRIVACY.md) for exactly what is read, written and sent.

## Licence

MIT. See [LICENSE](LICENSE).
