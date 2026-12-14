// Test setup: an in-memory IndexedDB for storage tests (fake-indexeddb), so tests never touch a real browser profile.
import 'fake-indexeddb/auto';
// jsdom has no canvas: say so quietly (null) instead of printing "Not implemented" for every painting (2026-12-14)
HTMLCanvasElement.prototype.getContext = (() => null) as unknown as HTMLCanvasElement['getContext'];
