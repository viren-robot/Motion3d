import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { commandExists } from './which.js';

const bin = () => process.env.MOTION3D_PIPER_BIN || 'piper';
const model = () => process.env.MOTION3D_PIPER_MODEL;

export const piperEngine = {
  name: 'piper',
  available: async () => Boolean(model() && fs.existsSync(model()) && (await commandExists(bin()))),
  synth(text, { out }) {
    return new Promise((resolve, reject) => {
      const p = spawn(bin(), ['--model', model(), '--output_file', out]);
      let stderr = '';
      p.stderr.on('data', (d) => { stderr += d; });
      p.on('error', reject);
      p.on('close', (code) => (code === 0 ? resolve(out) : reject(new Error(`piper exited ${code}: ${stderr.trim()}`))));
      p.stdin.end(text);
    });
  },
};
