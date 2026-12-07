// Serves build/learner/ to the phone over the HOME Wi-Fi (Edvard, 2026-12-07: home network only, never a work network).
// Usage: npm run serve:learner [-- --host 192.168.1.20] [-- --allow 192.168.1.42] [-- --port 8767]
//   --host   the PC's address on the home network (default: picked automatically if there is exactly one)
//   --allow  only answer this phone's address; everyone else gets 403 (recommended once you know it)
// Security: it listens only on the home-network address (not 0.0.0.0), serves only the five learner files,
// read-only, and prints every new device that connects. Plain http, so Chrome blocks the microphone here
// (decided: no microphone in this test). Stop it with Ctrl+C when you are done.
// How it fails: no home-network address → it lists what it found and stops; port busy → says so and stops.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'build', 'learner');
const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const PORT = Number(opt('--port')) || 8767;
const ALLOW = opt('--allow');
const TYPES = { 'index.html': 'text/html', 'app.js': 'text/javascript', 'answer.mjs': 'text/javascript', 'style.css': 'text/css', 'content.json': 'application/json' };

const isPrivate = ip => /^192\.168\./.test(ip) || /^10\./.test(ip) || /^172\.(1[6-9]|2\d|3[01])\./.test(ip);
const candidates = Object.entries(networkInterfaces())
  .flatMap(([name, addrs]) => (addrs ?? []).filter(a => a.family === 'IPv4' && !a.internal && isPrivate(a.address)).map(a => ({ name, ip: a.address })));
// Virtual adapters (WSL, Hyper-V, VirtualBox) also have private addresses; skip the usual ones.
// VPN adapters are never used: serving on one could expose the pages to a company network (this PC has one).
const isVpn = name => /VPN|AnyConnect|GlobalProtect|Fortinet|WireGuard|TAP-Windows|Pulse/i.test(name);
const real = candidates.filter(c => !/vEthernet|WSL|Hyper-V|VirtualBox|VMware|Loopback/i.test(c.name) && !isVpn(c.name));
const vpns = candidates.filter(c => isVpn(c.name));

let HOST = opt('--host');
if (HOST && vpns.some(v => v.ip === HOST)) {
  console.error(`✗ ${HOST} belongs to a VPN adapter (${vpns.find(v => v.ip === HOST).name}). Refusing: that could expose the pages to the company network.`);
  process.exit(1);
}
if (vpns.length && HOST !== '127.0.0.1') console.warn(`! A VPN adapter is active (${vpns.map(v => v.name).join(', ')}). Company VPNs often block the phone from reaching the PC; if the page doesn't load, that is the likely cause.`);
if (!HOST) {
  if (real.length === 1) HOST = real[0].ip;
  else {
    console.error(real.length === 0
      ? '✗ Found no home-network address. Is the PC on the Wi-Fi?'
      : '✗ Found several network addresses; pick the Wi-Fi one with --host:');
    for (const c of candidates) console.error(`    ${c.ip}  (${c.name})`);
    process.exit(1);
  }
}

const seen = new Set();
const server = createServer(async (req, res) => {
  const ip = (req.socket.remoteAddress ?? '').replace(/^::ffff:/, '');
  if (!seen.has(ip)) { seen.add(ip); console.log(`  New device: ${ip}${ALLOW && ip !== ALLOW ? '  (blocked: not the --allow address)' : ''}`); }
  if (ALLOW && ip !== ALLOW) { res.writeHead(403); res.end('Forbidden'); return; }
  const name = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\//, '') || 'index.html';
  if (!Object.hasOwn(TYPES, name)) { res.writeHead(404); res.end('Not found'); return; }
  try {
    const body = await readFile(join(dir, name));
    res.writeHead(200, { 'Content-Type': `${TYPES[name]}; charset=utf-8`, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(body);
  } catch {
    res.writeHead(404); res.end('Not found (run npm run learner first)');
  }
});
server.on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `✗ Port ${PORT} is busy. Try --port 8790.` : `✗ ${e.message}`);
  process.exit(1);
});
server.listen(PORT, HOST, () => {
  if (HOST === '127.0.0.1') {
    console.log(`Learner test (USB): in Chrome on the PC, chrome://inspect/#devices → Port forwarding → ${PORT} → localhost:${PORT}`);
    console.log(`  Then on the phone open  http://localhost:${PORT}`);
  } else {
    console.log(`Learner test: on the phone (same Wi-Fi), open  http://${HOST}:${PORT}`);
    console.log(ALLOW ? `  Only ${ALLOW} is allowed.` : '  Tip: once you see your phone\'s address below, restart with --allow <that address>.');
  }
  console.log('  Ctrl+C to stop.');
});
