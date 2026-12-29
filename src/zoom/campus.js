// The University of Hertfordshire end of the trip, by day: fields and hedges, brick houses, and a campus round one lab.
import { M4, Shape, rnd, rr } from './kit';

const G = -3.2;
export function campus(K) {
  const roof = (s, w, h, d, y, c) =>
    s
      .ink(c, 0.12)
      .in(M4.move(0, y, 0), M4.size(w * 0.76, h, d * 0.76))
      .lathe(
        [
          [1, 0],
          [0, 1],
        ],
        4,
        6.28319,
        0.7854,
      )
      .out();
  const home = (w, h, d, wall, tile) =>
    roof(new Shape().ink(wall, 0.12, 0, 0, 15).box(0, h / 2, 0, w, h, d), w, 0.95, d, h, tile)
      .ink('#a34e36', 0.1)
      .box(w * 0.28, h + 0.6, 0, 0.3, 0.9, 0.3);
  const hall = (w, h, d, c, trim) =>
    new Shape()
      .ink(c, 0.25, 0, 0, 15)
      .box(0, h / 2, 0, w, h, d, 0.05)
      .ink(trim, 0.25)
      .box(0, h + 0.05, 0, w + 0.24, 0.18, d + 0.24, 0.04)
      .ink('#c4ccd3', 0.3)
      .box(w * 0.2, h + 0.4, 0, w * 0.22, 0.5, d * 0.4, 0.03);
  const homes = [
      home(2.6, 1.9, 2.2, '#b4583c', '#6d3f3a'),
      home(2.9, 1.9, 2.3, '#c98a62', '#59525c'),
      home(2.4, 2, 2.4, '#e8dccb', '#8a4a38'),
    ].map((s) => K.mesh(s, 520)),
    halls = [hall(9, 4.2, 5, '#d9dfe2', '#ffffff'), hall(6, 6.4, 6, '#b86a48', '#efe6d8'), hall(13, 2.8, 4.4, '#e9e4d8', '#4c7f9c')].map(
      (s) => K.mesh(s, 12),
    ),
    trees = [
      new Shape().ink('#4d8a35', 0.1).ball(0, 0, 0, 1, 9),
      new Shape().ink('#7fa03a', 0.1).ball(0, 0, 0, 1, 9),
      new Shape().ink('#d08a2c', 0.1).ball(0, 0, 0, 1, 9),
    ].map((s) => K.mesh(s, 900));
  const add = (m, x, y, z, s, t = [1, 1, 1, 1]) => m.data.set([x, y, z, s, ...t], m.count++ * 8),
    tint = () => {
      const v = rr(0.85, 1.15);
      return [v, v * rr(0.94, 1.04), v, 1];
    };
  // the campus round the lawn
  for (const [k, x, z] of [
    [0, -13, -9],
    [1, 13, -12],
    [2, 1, -20],
    [0, 15, 7],
    [2, -14, 14],
    [1, -25, 2],
    [0, 4, 20],
  ])
    add(halls[k], x, G, z, 1);
  const busy = [];
  // streets of houses that curve round the campus
  for (let ring = 0; ring < 5; ring++) {
    const r = 46 + ring * 11.5,
      n = Math.floor((r * 6.283) / 4.3);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283;
      if (Math.sin(a * 3 + ring) > 0.5 + ring * -0.12 || rnd() < 0.08) continue;
      const x = Math.cos(a) * r + rr(-0.4, 0.4),
        z = Math.sin(a) * r + rr(-0.4, 0.4),
        m = homes[(rnd() * 3) | 0];
      if (m.count < 516) add(m, x, G, z, rr(0.92, 1.1), tint());
      busy.push([x, z]);
    }
  }
  // villages further off
  for (let v = 0; v < 16; v++) {
    const a = v * 2.4 + 0.5,
      r = 130 + v * 24;
    for (let i = 0; i < 26; i++) {
      const m = homes[i % 3];
      if (m.count < 516) add(m, Math.cos(a) * r + rr(-16, 16), G, Math.sin(a) * r + rr(-13, 13), rr(0.95, 1.2), tint());
    }
  }
  for (let i = 0; i < 1500; i++) {
    const near = i < 260,
      a = rnd() * 6.283,
      r = near ? rr(6, 38) : 40 + 330 * rnd() ** 1.4,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    if (
      near &&
      (r < 9 ||
        (Math.abs(x) < 2 && r < 34) ||
        [
          [-13, -9],
          [13, -12],
          [1, -20],
          [15, 7],
          [-14, 14],
          [-25, 2],
          [4, 20],
        ].some((h) => Math.abs(h[0] - x) < 7.6 && Math.abs(h[1] - z) < 4.6))
    )
      continue;
    if (!near && r < 105 && busy.some((b) => Math.hypot(b[0] - x, b[1] - z) < 2.4)) continue;
    const k = rnd() < 0.6 ? 0 : rnd() < 0.8 ? 1 : 2,
      s = rr(0.7, 1.5);
    if (trees[k].count < 896) add(trees[k], x, G + s * 0.75, z, s, tint());
  }
  [...homes, ...halls, ...trees].forEach((m) => K.copies(m));
  const ground = new Shape()
    .ink('#ffffff', 0.05, 0, 0, 14)
    .in(M4.move(0, G, 0))
    .lathe(
      [
        [2400, 0],
        [0, 0],
      ],
      72,
    )
    .out();
  // the lab in the middle, with a glass roof to drop through
  const lab = new Shape()
    .ink('#eef1f0', 0.3, 0, 0, 15)
    .box(0, -1.8, 0, 3.1, 2.8, 2.7, 0.04)
    .ink('#bfe0ee', 0.95, 0, 0.25)
    .box(0, -0.38, 0, 2.9, 0.08, 2.5, 0.02)
    .ink('#ffffff', 0.3);
  for (let i = -2; i <= 2; i++) lab.box(i * 0.7, -0.34, 0, 0.05, 0.08, 2.6);
  lab.box(0, -0.34, -1.3, 3.1, 0.1, 0.08).box(0, -0.34, 1.3, 3.1, 0.1, 0.08);
  return { items: [ground, lab].map((s) => ({ mesh: K.mesh(s) })).concat([...homes, ...halls, ...trees].map((mesh) => ({ mesh }))) };
}
