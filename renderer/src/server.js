import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const RENDERER_ROOT = path.resolve(here, '..');
const TYPES = {
  '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json',
  '.wav': 'audio/wav', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
};

// Serves the host page, three.js, and files under /fs/<absolute path> (only inside allowed roots).
export function startServer({ allowedRoots }) {
  const roots = allowedRoots.map((r) => path.resolve(r));
  const threeModule = path.join(RENDERER_ROOT, 'node_modules/three/build/three.module.js');
  const importMap = JSON.stringify({ imports: { three: `/fs${threeModule}` } });
  const hostDir = path.join(here, 'host');

  const server = http.createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      let file;
      if (pathname === '/') {
        const html = await fs.readFile(path.join(hostDir, 'index.html'), 'utf8');
        res.writeHead(200, { 'content-type': 'text/html' });
        res.end(html.replace('__IMPORT_MAP__', importMap));
        return;
      }
      if (pathname === '/host.js') file = path.join(hostDir, 'host.js');
      else if (pathname.startsWith('/fs/')) file = path.resolve(pathname.slice(3));
      if (!file || !roots.some((r) => file === r || file.startsWith(r + path.sep))) {
        res.writeHead(404); res.end('not found'); return;
      }
      const data = await fs.readFile(file);
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
      res.end(data);
    } catch {
      res.writeHead(404); res.end('not found');
    }
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ url: `http://127.0.0.1:${port}/`, close: () => new Promise((r) => server.close(r)) });
    });
  });
}
