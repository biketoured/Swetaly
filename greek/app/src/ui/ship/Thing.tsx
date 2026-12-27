// What the ship takes aboard: one drawing per island, in one ink and one tint (objects.json: island id → the drawing, 96 × 96;
// drawn for this app, sources in tools/islands/).
import raw from './objects.json';

const THINGS = raw as Record<string, string>;
export function Thing({ id }: { id: string }) {
  return <svg className="thing" viewBox="0 0 96 96" aria-hidden="true" dangerouslySetInnerHTML={{ __html: THINGS[id] ?? '' }} />;
}
