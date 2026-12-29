// The Earth at night. Its land and lights are painted onto one picture, then bent and shaded on the graphics chip.
import { M4, Shape, V, mix, rnd, rr } from './kit';
import { BRITAIN, CITIES, INDIA, LAND, SEAS } from './places-data';

const RAD = Math.PI / 180,
  W = 2048,
  H = 1024;
export const BENGALURU = [77.59, 12.97],
  HERTFORDSHIRE = [-0.24, 51.76];
// a place on a globe of size r, with the North Pole up
export const spot = (lon, lat, r = 10) => {
  const a = lon * RAD,
    b = lat * RAD;
  return [Math.cos(b) * Math.cos(a) * r, Math.sin(b) * r, -Math.cos(b) * Math.sin(a) * r];
};
// turns the globe so this point sits at 0, 0, 0 with north away from us. In flight, that point is under the plane
export const under = (point, turn = 0) => {
  const up = V.unit(point),
    east = V.unit([up[2], 0, -up[0]]),
    north = V.cross(up, east),
    face = [east[0], up[0], -north[0], 0, east[1], up[1], -north[1], 0, east[2], up[2], -north[2], 0, 0, 0, 0, 1];
  return M4.mul(M4.mul(M4.move(0, -10, 0), face), M4.turn('y', turn));
};

function paint() {
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true }),
    X = (lon) => ((lon + 180) / 360) * W,
    Y = (lat) => ((90 - lat) / 180) * H;
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  const ring = (P, c) => {
    const n = P.length / 2,
      at = (i) => [X(P[(i % n) * 2]), Y(P[(i % n) * 2 + 1])],
      half = (i) => {
        const a = at(i),
          b = at(i + 1);
        return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      };
    g.beginPath();
    g.moveTo(...half(0));
    for (let i = 1; i <= n; i++) g.quadraticCurveTo(...at(i), ...half(i));
    g.closePath();
    g.fillStyle = c;
    g.fill();
    g.lineJoin = 'round';
    for (const [w, a] of [
      [9, 0.16],
      [5, 0.25],
      [2, 0.5],
    ]) {
      g.lineWidth = w;
      g.globalAlpha = a;
      g.strokeStyle = c;
      g.stroke();
    }
    g.globalAlpha = 1;
  };
  LAND.forEach((P) => ring(P, '#f00'));
  g.fillStyle = '#f00';
  g.fillRect(0, Y(-72), W, H);
  SEAS.forEach((P) => ring(P, '#000'));
  const dry = g.getImageData(0, 0, W, H).data,
    isLand = (lon, lat) => dry[((Y(lat) | 0) * W + (X(lon) | 0)) * 4] > 200;
  g.globalCompositeOperation = 'lighter';
  ring(INDIA, '#00f');
  ring(BRITAIN, '#00f');
  // India is where the eye should land on Bengaluru, so its other lights stay small and few
  const calm = (lon, lat) => lon > 67 && lon < 93 && lat > 5 && lat < 36;
  const glow = (lon, lat, r, a) => {
    const x = X(lon),
      y = Y(lat),
      s = g.createRadialGradient(x, y, 0, x, y, r);
    s.addColorStop(0, `rgba(0,255,0,${a})`);
    s.addColorStop(0.35, `rgba(0,255,0,${a * 0.35})`);
    s.addColorStop(1, 'rgba(0,255,0,0)');
    g.fillStyle = s;
    g.save();
    g.translate(x, 0);
    g.scale(1 / Math.max(0.35, Math.cos(lat * RAD)), 1);
    g.translate(-x, 0);
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.restore();
  };
  for (let i = 0; i < CITIES.length; i += 3) {
    const [lon, lat, size] = CITIES.slice(i, i + 3),
      s = calm(lon, lat) ? size * 0.3 : size;
    glow(lon, lat, (calm(lon, lat) ? 1.8 : 2.2) + s * 0.75, 0.95);
    for (let k = 0; k < s * 5; k++) {
      const a = rnd() * 6.283,
        d = 0.5 + rnd() ** 2 * s * 0.55;
      if (isLand(lon + Math.cos(a) * d, lat + Math.sin(a) * d))
        glow(lon + Math.cos(a) * d, lat + Math.sin(a) * d, rr(1.1, 1.9), rr(0.25, 0.7));
    }
  }
  // smaller towns, thick where many people live
  for (const [a, b, c, d, n] of [
    [69, 90, 8, 32, 210],
    [-9, 30, 37, 60, 800],
    [104, 122, 22, 41, 330],
    [-98, -70, 27, 47, 760],
    [105, 115, -9, -5, 110],
    [-10, 14, 4, 13, 170],
    [29, 34, 22, 31.6, 110],
    [128, 141, 32, 40, 190],
    [-55, -37, -28, -7, 230],
    [30, 60, 45, 60, 220],
    [35, 56, 13, 38, 230],
    [-106, -96, 15, 27, 120],
    [95, 108, 9, 22, 180],
    [26, 41, -34, 8, 220],
  ])
    for (let i = 0; i < n; i++) {
      const lon = rr(a, b),
        lat = rr(c, d);
      if (!isLand(lon, lat)) continue;
      const soft = calm(lon, lat) ? 0.6 : 1;
      glow(lon, lat, rr(0.9, 1.8) * (soft < 1 ? 0.75 : 1), rr(0.18, 0.7) * soft);
    }
  return cv;
}

export function earth(K) {
  K.skin(paint());
  K.grain();
  const from = spot(...BENGALURU, 1),
    to = spot(...HERTFORDSHIRE, 1),
    arc = [];
  for (let i = 0; i <= 80; i++) {
    const t = i / 80;
    arc.push(V.mul(V.unit(V.mix(from, to, t)), 10.04 + 2 * Math.sin(t * Math.PI)));
  }
  const plane = new Shape()
    .ink('#ffffff', 0.6, 0, 0.75)
    .in(M4.size(0.46))
    .pipe(
      [
        [-1, 0, 0],
        [-0.6, 0, 0],
        [0.6, 0, 0],
        [1.05, -0.03, 0],
      ],
      (t) => (t < 0.1 ? 0.08 : t > 0.95 ? 0.06 : 0.15),
      14,
    );
  // swept wings and a tail
  const wing = (x, z, chord, sweep, y, thick) => {
    for (const s of [-1, 1])
      for (const up of [1, -1]) {
        const p = [
            [x, y, 0],
            [x - chord, y, 0],
            [x - sweep - chord * 0.45, y, s * z],
            [x - sweep, y, s * z],
          ].map((q) => [q[0], q[1] + up * thick, q[2]]),
          n = plane.n;
        p.forEach((q) => plane.vert(q, [0, up, 0]));
        const flip = s > 0 === up > 0;
        plane.i.push(...(flip ? [n, n + 1, n + 2, n, n + 2, n + 3] : [n, n + 2, n + 1, n, n + 3, n + 2]).map((v) => v));
      }
  };
  wing(0.36, 1.15, 0.52, 0.62, -0.03, 0.02);
  wing(-0.62, 0.42, 0.3, 0.26, 0.05, 0.015);
  plane.box(-0.86, 0.24, 0, 0.26, 0.46, 0.04, 0.02).out();
  const beacons = [];
  for (let i = 0; i < CITIES.length; i += 3)
    if (CITIES[i + 2] > 4 && !(CITIES[i] > 67 && CITIES[i] < 93 && CITIES[i + 1] > 5 && CITIES[i + 1] < 36))
      beacons.push([spot(CITIES[i], CITIES[i + 1], 10.05), CITIES[i + 2]]);
  const mesh = { globe: K.mesh(new Shape().ink('#ffffff', 0, 0, 0, 1).ball(0, 0, 0, 10, 96)), plane: K.mesh(plane) };
  return {
    ...mesh,
    arc,
    beacons,
    ends: [spot(...BENGALURU, 10.1), spot(...HERTFORDSHIRE, 10.1)],
    plane_at(t) {
      const g = t * 80,
        j = Math.min(79, Math.floor(g)),
        p = arc[j].map((v, i) => mix(v, arc[j + 1][i], g - j)),
        d = V.unit(V.sub(arc[j + 1], arc[j])),
        side = V.unit(V.cross(d, V.unit(p))),
        up = V.cross(side, d);
      return { p, m: [...d, 0, ...up, 0, ...side, 0, ...V.add(p, V.mul(up, 0.07)), 1] };
    },
  };
}
