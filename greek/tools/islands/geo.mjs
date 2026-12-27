// Longitude/latitude ↔ the map of Greece. Transverse Mercator round 24° E (as the Greek grid), 1 map unit = 1 km.
const a = 6378137, e2 = .00669437999014, ep = e2 / (1 - e2), k0 = .9996, R = Math.PI / 180, LON0 = 24;
const M = f => a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * f - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * f) + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * f) - 35 * e2 ** 3 / 3072 * Math.sin(6 * f));
export const X0 = -406, Y1 = 4636, W = 800, H = 800;
export function px(la, lo) { const f = la * R, s = Math.sin(f), c = Math.cos(f), t = Math.tan(f) ** 2, C = ep * c * c, A = (lo - LON0) * R * c, n = a / Math.sqrt(1 - e2 * s * s);
  const x = k0 * n * (A + (1 - t + C) * A ** 3 / 6 + (5 - 18 * t + t * t + 72 * C - 58 * ep) * A ** 5 / 120), y = k0 * (M(f) + n * Math.tan(f) * (A * A / 2 + (5 - t + 9 * C + 4 * C * C) * A ** 4 / 24 + (61 - 58 * t + t * t + 600 * C - 330 * ep) * A ** 6 / 720));
  return [x / 1000 - X0, Y1 - y / 1000]; }
export function lalo(x, y) { const X = (x + X0) * 1000 / k0, m = (Y1 - y) * 1000 / k0, mu = m / (a * (1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256)), e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
  const f = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu) + 151 * e1 ** 3 / 96 * Math.sin(6 * mu), s = Math.sin(f), c = Math.cos(f), t = Math.tan(f) ** 2, C = ep * c * c, n = a / Math.sqrt(1 - e2 * s * s), r = a * (1 - e2) / (1 - e2 * s * s) ** 1.5, D = X / n;
  return [(f - n * Math.tan(f) / r * (D * D / 2 - (5 + 3 * t + 10 * C - 4 * C * C - 9 * ep) * D ** 4 / 24 + (61 + 90 * t + 298 * C + 45 * t * t - 252 * ep - 3 * C * C) * D ** 6 / 720)) / R, LON0 + (D - (1 + 2 * t + C) * D ** 3 / 6 + (5 - 2 * C + 28 * t - 3 * C * C + 8 * ep + 24 * t * t) * D ** 5 / 120) / c / R]; }
