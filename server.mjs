import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./', import.meta.url));
const mime = {
  '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.txt': 'text/plain',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf', '.xml': 'application/xml',
};

async function serve(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();
  try {
    let path = new URL(req.url, 'http://localhost').pathname;
    if (path.endsWith('/')) path += 'index.html';
    // Only ship browser files, never the worker, server, tests or dependencies.
    const ext = extname(path);
    if (!mime[ext] || !/^\/(?:(?:assets|arena|fish|habitats|guide|about)\/(?:[\w-]+\/)?)?[\w-]+\.\w+$/.test(path)) {
      return res.writeHead(404).end();
    }
    const content = await readFile(resolve(root, '.' + path));
    res.writeHead(200, { 'Content-Type': mime[ext], 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' });
    res.end(content);
  } catch {
    res.writeHead(404).end();
  }
}

const port = Number(process.env.PORT || 8080);
createServer(serve).listen(port, '127.0.0.1', () => {
  console.log('潮汐小境  http://127.0.0.1:' + port);
});
