// The frame of the map of Italy, shared by the map builders (tools/map-mockup) and the app's content build:
// longitude/latitude → UTM zone 32N → map units (1 unit = 1 km), and the small box for southern Sweden.
export function utm(lon, lat) { // in metres
  const a = 6378137, e2 = .00669437999014, ep = e2 / (1 - e2), r = Math.PI / 180, f = lat * r, s = Math.sin(f), c = Math.cos(f), t = Math.tan(f) ** 2, C = ep * c * c, A = (lon - 9) * r * c, n = a / Math.sqrt(1 - e2 * s * s);
  const M = a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * f - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * f) + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * f) - 35 * e2 ** 3 / 3072 * Math.sin(6 * f));
  return [500000 + .9996 * n * (A + (1 - t + C) * A ** 3 / 6 + (5 - 18 * t + t * t + 72 * C - 58 * ep) * A ** 5 / 120), .9996 * (M + n * Math.tan(f) * (A * A / 2 + (5 - t + 9 * C + 4 * C * C) * A ** 4 / 24 + (61 - 58 * t + t * t + 600 * C - 330 * ep) * A ** 6 / 720))];
}
export const X0 = 285, Y1 = 5245, W = 1055, H = 1330; // the frame, in km
export const px = ([x, y]) => [x / 1000 - X0, Y1 - y / 1000];
// southern Sweden in its own box in the top right corner (the students' story starts there): latitude, longitude → map units
export const SWEDEN = { x: 775, y: 14, w: 266, h: 262, north: 59.9 };
export const sweden = (la, lo) => [SWEDEN.x + 12 + (lo - 10.9) * .527 * 111 * .485, SWEDEN.y + 8 + (SWEDEN.north - la) * 111 * .485];
