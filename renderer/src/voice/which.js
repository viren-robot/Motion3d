import { execFile } from 'node:child_process';

export function commandExists(bin) {
  return new Promise((resolve) => {
    execFile('which', [bin], (err) => resolve(!err));
  });
}
