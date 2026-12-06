// Minimal static server for the phone test page. No dependencies.
// Usage: node tools/speech-test/serve.mjs [port]   → http://localhost:8765 (default)
// 8080 is avoided: on Edvard's OnePlus another app already answers on the phone's port 8080.
// Listens on 127.0.0.1 only, so nothing on the network can reach it.
// The phone reaches it through Chrome's USB port forwarding (see README.md).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.argv[2]) || 8765;

createServer(async (req, res) => {
  if (req.url !== '/' && req.url !== '/index.html') { res.writeHead(404); res.end('Not found'); return; }
  try {
    const html = await readFile(join(dir, 'index.html'));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } catch (e) {
    res.writeHead(500); res.end('Could not read index.html');
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Phone test page: http://localhost:${PORT}  (Ctrl+C to stop)`));
