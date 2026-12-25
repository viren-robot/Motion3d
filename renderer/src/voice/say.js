import { execFile } from 'node:child_process';
import { commandExists } from './which.js';

export const sayEngine = {
  name: 'say',
  available: async () => process.platform === 'darwin' && (await commandExists('say')),
  synth(text, { voice, out }) {
    const args = ['-o', out, '--data-format=LEI16@22050'];
    if (voice) args.push('-v', voice);
    args.push(text);
    return new Promise((resolve, reject) => {
      execFile('say', args, (err) => (err ? reject(err) : resolve(out)));
    });
  },
};
