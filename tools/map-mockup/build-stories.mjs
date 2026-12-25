// Builds story-data.js (the layer Story in the mockup) from content/map/stories.json and the lessons' own titles. Needs no downloads:
//   node tools/map-mockup/build-stories.mjs
// The app has its own build of the same file (scripts/build-app-content.mjs); both use scripts/lib/story-map.mjs.
import fs from 'node:fs'; import { storyMap } from '../../scripts/lib/story-map.mjs';
const at = f => new URL(f, import.meta.url), raw = JSON.parse(fs.readFileSync(at('../../content/map/stories.json'), 'utf8')), stop = [];
const lessons = {}; for (const f of fs.readdirSync(at('../../content/lessons/')).filter(f => /^[LE]\d+\.yaml$/.test(f))) { const t = fs.readFileSync(at('../../content/lessons/' + f), 'utf8'), id = f.slice(0, 4);
  const title = t.match(/^theme:\s*\n\s+sv:\s*"(.*)"/m)?.[1], chapters = [...t.matchAll(/^    title: \{sv: "([^"]*)"/gm)].map(m => m[1]); if (!title || !chapters.length) stop.push(`${id}: no title or chapters found`); lessons[id] = { title, chapters }; }
const win = {}; new Function('window', fs.readFileSync(at('./map-data.js'), 'utf8'))(win);
const { places, errors, missing } = storyMap(raw, new Map(Object.entries(lessons).map(([id, L]) => [id, L.chapters.length])), win.ITALY.regions); stop.push(...errors, ...missing.map(c => `${c} has no place in content/map/stories.json`));
if (stop.length) { console.error('BLOCK:\n  ' + stop.join('\n  ')); process.exit(1); }
fs.writeFileSync(at('./story-data.js'), '// Built by build-stories.mjs from content/map/stories.json and content/lessons; do not edit.\nwindow.STORIES = ' + JSON.stringify({ places, stories: raw.stories, lessons }) + ';\n');
console.log(`${raw.stories.length} stories, ${Object.keys(places).length} places, ${Object.keys(lessons).length} lessons, each chapter with a place.`);
