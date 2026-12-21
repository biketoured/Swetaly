// Serves build/pages/ on http://localhost:8766 (127.0.0.1 only: nothing on the network can reach it).
// For the phone, over USB (nothing is published):
//   1. Phone: Settings → About phone → tap "Build number" 7 times; then Developer options → USB debugging on.
//   2. Connect the phone with a USB data cable and accept "Allow USB debugging".
//   3. PC, Chrome: chrome://inspect/#devices → Port forwarding… → 8766 → localhost:8766, tick "Enable port forwarding".
//   4. Phone, Chrome: http://localhost:8766. If the phone shows a 404 JSON message, another phone app uses the port:
//      start on another port and change the forwarding rule to match.
// Usage: npm run serve:pages [-- port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, normalize, sep } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'build', 'pages');
const PORT = Number(process.argv[2]) || 8766;

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const name = path === '/' ? 'index.html' : path.slice(1);
  const file = normalize(join(dir, name));
  // only plain .html files directly inside build/pages
  if (!file.startsWith(dir + sep) || !/^[\w.-]+\.html$/.test(name)) { res.writeHead(404); res.end('Not found'); return; }
  try {
    const html = await readFile(file);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(html);
  } catch {
    res.writeHead(404); res.end('Not found (run npm run pages first)');
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Review pages: http://localhost:${PORT}  (Ctrl+C to stop)`));
