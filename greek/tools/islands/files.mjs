// Where things are. data(name) reads a file of data/, packed or not.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const D = path.join(import.meta.dirname, 'data');
export const GREEK = path.join(import.meta.dirname, '..', '..'), UI = path.join(GREEK, 'app/src/ui'), YAML = path.join(GREEK, 'content/islands.yaml');
export const data = name => (fs.existsSync(path.join(D, name + '.gz')) ? zlib.gunzipSync(fs.readFileSync(path.join(D, name + '.gz'))) : fs.readFileSync(path.join(D, name)));
export const json = name => JSON.parse(data(name));
export const save = (name, o) => fs.writeFileSync(path.join(D, name), JSON.stringify(o));
/** the islands in the order of islands.yaml, which decides the route */
export const order = () => [...fs.readFileSync(YAML, 'utf8').matchAll(/^  - id: (\S+)/gm)].map(m => m[1]);
