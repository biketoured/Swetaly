// Downloads the elevation tiles for build-images.mjs into <folder>/dem (163 files, about 200 MB; only the half-resolution part of each). Files already there are kept, so it can be run again after a failure.
//   node tools/map-mockup/get-elevation.mjs <folder>
import fs from 'node:fs'; import path from 'node:path';
const dir = path.join(process.argv[2] ?? (console.error('Usage: node get-elevation.mjs <folder>'), process.exit(1)), 'dem'), HOST = 'https://copernicus-dem-90m.s3.amazonaws.com'; fs.mkdirSync(dir, { recursive: true });
const names = (await (await fetch(HOST + '/tileList.txt')).text()).split(/\r?\n/).filter(n => /_N(3[5-9]|4[0-7])_00_E0(0[5-9]|1[0-9]|20)_00/.test(n)), queue = [...names], bad = [];
await Promise.all(Array.from({ length: 12 }, async () => { for (let n; (n = queue.shift());) { const f = path.join(dir, n.match(/N\d\d_00_E\d{3}/)[0].replace('_00_', '_') + '.tif'); if (fs.existsSync(f)) continue;
  for (let t = 1; ; t++) try { const r = await fetch(`${HOST}/${n}/${n}.tif`, { headers: { Range: 'bytes=0-1500000' }, signal: AbortSignal.timeout(60000) }); if (r.status !== 206) throw new Error('answer ' + r.status); fs.writeFileSync(f + '.part', Buffer.from(await r.arrayBuffer())); fs.renameSync(f + '.part', f); break; } catch (e) { if (t === 3) { bad.push(`${n}: ${e.message}`); break; } } } }));
console.log(`${names.length - bad.length} of ${names.length} tiles in ${dir}`); if (bad.length || names.length !== 163) { console.error('BLOCK: tiles missing\n' + bad.join('\n')); process.exit(1); }
