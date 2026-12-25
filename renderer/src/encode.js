import { spawn } from 'node:child_process';

// Starts ffmpeg reading PNG frames on stdin and an audio WAV from disk; writes H.264 MP4 with +faststart.
export function startEncoder({ out, fps, duration, audioPath }) {
  const args = [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(fps), '-i', '-',
    '-i', audioPath,
    '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
    '-t', duration.toFixed(3), '-movflags', '+faststart',
    out,
  ];
  const proc = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'pipe'] });
  let stderr = '';
  proc.stderr.on('data', (d) => { stderr += d; });
  let done;
  done = new Promise((resolve, reject) => {

    proc.on('error', reject);
    proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg encode failed (${code}): ${stderr.trim()}`))));
  });

  done.catch(() => {}); // errors surface through finish()
  return {
    async write(buf) {
      if (!proc.stdin.write(buf)) await new Promise((r) => proc.stdin.once('drain', r));
    },
    async finish() {
      proc.stdin.end();
      await done;
    },
    abort() { proc.kill('SIGKILL'); },
  };
}
