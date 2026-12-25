import { spawn } from 'node:child_process';
import path from 'node:path';
import { pickEngine } from './voice/index.js';

// Runs ffmpeg and returns its stderr (loudnorm JSON is printed there).
export function runFfmpegCapture(args) {
  return new Promise((resolve, reject) => {
    const p = spawn("ffmpeg", ["-hide_banner", "-loglevel", "info", "-nostats", ...args], { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => { err += d; });
    p.on("error", reject);
    p.on("close", (c) => (c === 0 ? resolve(err) : reject(new Error("ffmpeg measure failed"))));
  });
}

// Runs ffmpeg and resolves when it exits 0.
export function runFfmpeg(args, opts = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'pipe'] });
    let stderr = '';
    p.stderr.on('data', (d) => { stderr += d; });
    p.on('error', reject);
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg failed (${code}): ${stderr.trim()}`))));
  });
}

// Builds one 48 kHz stereo WAV: voiceover cues placed at their times, high-pass 80 Hz, loudnorm to -16 LUFS.
export async function buildAudio({ spec, tmpDir }) {
  const out = path.join(tmpDir, 'mix.wav');
  const cues = spec.voiceover;
  const dur = spec.duration.toFixed(3);

  if (cues.length === 0) {
    await runFfmpeg(['-f', 'lavfi', '-t', dur, '-i', 'anullsrc=r=48000:cl=stereo', '-c:a', 'pcm_s16le', out]);
    return out;
  }

  const engines = new Map();
  const inputs = [];
  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i];
    let file = cue.file;
    if (!file) {
      const name = cue.engine === 'auto' ? spec.voice.engine : cue.engine;
      if (!engines.has(name)) engines.set(name, await pickEngine(name));
      file = path.join(tmpDir, `cue${i}.wav`);
      await engines.get(name).synth(cue.text, { voice: cue.voice, out: file });
    }
    inputs.push({ file, at: cue.at });
  }

  const args = ['-f', 'lavfi', '-t', dur, '-i', 'anullsrc=r=48000:cl=stereo'];
  for (const inp of inputs) args.push('-i', inp.file);

  const chains = [];
  const labels = ['[0:a]'];
  inputs.forEach((inp, k) => {
    const ms = Math.round(inp.at * 1000);
    chains.push(`[${k + 1}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,adelay=${ms}:all=1[c${k}]`);
    labels.push(`[c${k}]`);
  });
  chains.push(`${labels.join('')}amix=inputs=${labels.length}:duration=first:normalize=0[mix]`);
  chains.push(`[mix]highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,aformat=channel_layouts=stereo,atrim=0:${dur}[out]`);

  // Pass 1 measures the mix; pass 2 applies loudnorm linearly with those values for an accurate -16 LUFS.
  const pre = chains.slice(0, -1).join(';');
  const measureChain = pre + ';[mix]highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json,aresample=48000,atrim=0:' + dur + '[out]';
  const json = await runFfmpegCapture([...args, '-filter_complex', measureChain, '-map', '[out]', '-f', 'null', '-']);
  const m = JSON.parse(json.slice(json.lastIndexOf('{'), json.lastIndexOf('}') + 1));
  const loud = '[mix]highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=' + m.input_i + ':measured_TP=' + m.input_tp + ':measured_LRA=' + m.input_lra + ':measured_thresh=' + m.input_thresh + ':offset=' + m.target_offset + ':linear=true,aresample=48000,aformat=channel_layouts=stereo,atrim=0:' + dur + '[out]';
  args.push('-filter_complex', pre + ';' + loud, '-map', '[out]', '-t', dur, '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', out);
  await runFfmpeg(args);
  return out;
}
