// The frame of the map of Greece: latitude, longitude → map units (1 unit = 1 km, 0–800 from the north-west corner).
// Transverse Mercator round 24° E, as the Greek national grid. The map itself (app/src/ui/map/greece.json) was made in the same
// frame: tools/islands/README.md.
const a = 6378137, e2 = 0.00669437999014, ep = e2 / (1 - e2), k0 = 0.9996, R = Math.PI / 180, LON0 = 24, X0 = -406, Y1 = 4636;
const M = f => a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * f - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * f) + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * f) - 35 * e2 ** 3 / 3072 * Math.sin(6 * f));
export function px(la, lo) {
  const f = la * R, s = Math.sin(f), c = Math.cos(f), t = Math.tan(f) ** 2, C = ep * c * c, A = (lo - LON0) * R * c, n = a / Math.sqrt(1 - e2 * s * s);
  const x = k0 * n * (A + (1 - t + C) * A ** 3 / 6 + (5 - 18 * t + t * t + 72 * C - 58 * ep) * A ** 5 / 120);
  const y = k0 * (M(f) + n * Math.tan(f) * (A * A / 2 + (5 - t + 9 * C + 4 * C * C) * A ** 4 / 24 + (61 - 58 * t + t * t + 600 * C - 330 * ep) * A ** 6 / 720));
  return [x / 1000 - X0, Y1 - y / 1000];
}
