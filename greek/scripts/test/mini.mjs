// The tests' own small course (fixtures/mini), loaded fresh each time, because the tests change it.
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadContent } from '../lib/content.mjs';

export const MINI = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'mini');
export const mini = () => loadContent(MINI);
