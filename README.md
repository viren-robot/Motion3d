# Motion3d

**motion3d** renders a JSON timeline of Three.js scenes into an H.264 MP4, frame by frame, in headless Chromium. Output is repeatable: frame `i` is always drawn at `t = i / fps`.

## Features

- Scenes are JavaScript modules that return an `update(t)` function
- Shots with dip-to-colour transitions
- Titles: `title-card`, `lower-third`, `end-card`, each with fades
- Voiceover cues from local engines (`piper`, `espeak`, `say`) or your own audio files
- Audio mixed at cue times, normalised to -16 LUFS, 48 kHz stereo
- Export presets: 16:9, 4K, 9:16, square, 720p draft

## Quick start

Requirements: Node.js 20+, ffmpeg, and Chromium.

Run these by hand:

```bash
cd renderer
npm install
node bin/motion3d.js render examples/demo/spec.json out/demo.mp4
```

The demo is a 10-second video at 1280×720 and 24 fps.

## Documentation

- [Renderer guide, spec format and scene API](renderer/README.md)
- [Privacy](renderer/PRIVACY.md)
- [Licence](renderer/LICENSE)
