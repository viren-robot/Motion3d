import { execFile } from 'node:child_process';
import { commandExists } from './which.js';

export const espeakEngine = {
  name: 'espeak',
  available: () => commandExists('espeak-ng'),
  synth(text, { voice, out }) {
    const args = ['-w', out];
    if (voice) args.push('-v', voice);
    args.push(text);
    return new Promise((resolve, reject) => {
      execFile('espeak-ng', args, (err) => (err ? reject(err) : resolve(out)));
    });
  },
};
