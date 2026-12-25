import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { loadSpec } from './spec.js';
import { buildShotStarts, shotAt, titlesAt } from './timeline.js';
import { buildAudio } from './audio.js';
import { startEncoder } from './encode.js';
import { startServer, RENDERER_ROOT } from './server.js';

// Renders a spec to an MP4. Frame i is always shown at t = i / fps, so output is repeatable.
export async function renderSpec(specPath, outPath, { log = () => {} } = {}) {
  const { spec, specDir } = await loadSpec(specPath);
  const shots = buildShotStarts(spec.shots);
  const frames = Math.round(spec.duration * spec.fps);
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'motion3d-'));
  const out = path.resolve(outPath);
  await fs.mkdir(path.dirname(out), { recursive: true });

  const server = await startServer({ allowedRoots: [RENDERER_ROOT, specDir] });
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.MOTION3D_CHROMIUM || undefined,
    args: [
      '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
      ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []),
    ],
  });

  let encoder;
  try {
    log(`audio: ${spec.voiceover.length} cue(s)`);
    const audioPath = await buildAudio({ spec, tmpDir });

    const page = await browser.newPage({ viewport: { width: spec.width, height: spec.height }, deviceScaleFactor: 1 });
    const pageErrors = [];
    page.on('pageerror', (e) => pageErrors.push(e.message));
    await page.goto(server.url);
    await page.waitForFunction(() => window.m3d && window.m3d.ready === true);
    await page.evaluate(([w, h]) => window.m3d.init(w, h), [spec.width, spec.height]);

    encoder = startEncoder({ out, fps: spec.fps, duration: spec.duration, audioPath });
    let loadedShot = -1;
    for (let i = 0; i < frames; i++) {
      const T = i / spec.fps;
      const { shotIndex, localT, dip } = shotAt(shots, T);
      if (shotIndex !== loadedShot) {
        const shot = shots[shotIndex];
        await page.evaluate(([url, w, h, d, params]) => window.m3d.load(url, w, h, d, params),
          ['/fs' + shot.scene, spec.width, spec.height, shot.duration, shot.params]);
        loadedShot = shotIndex;
      }
      await page.evaluate((args) => window.m3d.draw(args), {
        localT,
        dip,
        titles: titlesAt(spec.titles, T),
      });
      if (pageErrors.length) throw new Error(`scene error: ${pageErrors[0]}`);
      const png = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: spec.width, height: spec.height } });
      await encoder.write(png);
      if (i % spec.fps === 0) log(`frame ${i + 1}/${frames}`);
    }
    await encoder.finish();
    log(`wrote ${out}`);
    return out;
  } catch (err) {
    encoder?.abort();
    throw err;
  } finally {
    await browser.close();
    await server.close();
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}
