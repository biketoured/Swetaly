// The screen tests' content: the content tools' own small Greek course (scripts/test/fixtures/mini), built fresh.
// Not the real content.json, so rewriting a lesson never breaks a screen test. The real lessons are played through
// from start to end in ui/lessons.test.tsx instead.
import type { Content } from './content/types';
// @ts-expect-error plain JavaScript without types
import { build } from '../../scripts/build-app-content.mjs';
// @ts-expect-error plain JavaScript without types
import { MINI } from '../../scripts/test/mini.mjs';

export const content = (build as (root: string) => { data: Content })(MINI as string).data;
