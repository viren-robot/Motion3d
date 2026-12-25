# Privacy: motion3d renderer

This describes exactly what the renderer reads, writes, and sends.

## What it reads

- The spec JSON file you pass on the command line.
- Scene modules and narration files that the spec names, and the renderer's own `lib/` and `src/host/` files.
- Any voice engine you choose (`piper`, `espeak-ng`, or macOS `say`) runs on your machine and reads only the text in your spec.

## What it writes

- The MP4 file at the output path you give.
- Temporary files in your system temp folder (`os.tmpdir()`). These hold PNG frames passed to ffmpeg and the intermediate audio mix. They are deleted when the render finishes or fails.

## What it sends over the network

- **Nothing to any external service.** The renderer makes no telemetry, analytics, crash reporting, or update checks.
- The only network traffic is between the renderer and a small web server it starts on `127.0.0.1` on a random port for the lifetime of one render. That server serves a local page, `three.js`, and your scene files to the local headless browser. It accepts connections from localhost only.
- Scene code runs locally in the headless browser. If a scene you write fetches a URL, that request comes from your code, not from the renderer. Check your scenes before you render.

## Cloud voice engines

- Cloud voice engines are **not included** in this version. A spec that names one is rejected before anything runs.
- Nothing is sent to any voice provider.

## Your responsibility

- Your scene, narration and output files stay where you put them. Anyone you share the MP4 with receives its contents.
- Chromium and ffmpeg are third-party programs with their own privacy behaviour. Check their documentation if that matters to you.

## Changes

If the renderer ever sends data elsewhere, this file will say so before that change is released.
