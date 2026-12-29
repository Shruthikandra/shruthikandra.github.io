// The city: a grid of streets around one house, with headlights moving through it.
import { M4, Shape, rnd, rr, TAU } from './kit';

export function city(K) {
  const tower = (w, h, d, c) =>
      new Shape()
        .ink(c, 0.35, 0, 0, 2)
        .box(0, h / 2, 0, w, h, d, 0.04)
        .ink('#3c3a5e', 0.3)
        .box(w * 0.2, h + 0.12, -d * 0.2, w * 0.3, 0.26, d * 0.3, 0.03),
    block = [
      tower(2.7, 2.2, 2.6, '#3a3560'),
      tower(2.5, 4, 2.7, '#2c335f'),
      tower(2.8, 1.5, 2.5, '#4b3558'),
      tower(3, 9, 3, '#242f60'),
      tower(2.6, 3, 2.6, '#513a52'),
    ].map((s) => K.mesh(s, 1100)),
    leafy = K.mesh(new Shape().ink('#1c5a3c', 0.15).ball(0, 0, 0, 1, 10), 900);
  {
    const G = -3.2,
      add = (m, x, y, z, s, t = [1, 1, 1, 1]) => {
        const o = m.count++ * 8;
        m.data.set([x, y, z, s, ...t], o);
      };
    for (let i = -15; i <= 15; i++)
      for (let j = -15; j <= 15; j++) {
        const far = Math.hypot(i, j);
        if (far > 15.4) continue;
        for (let a = 0; a < 3; a++)
          for (let b = 0; b < 3; b++) {
            const x = i * 11 + (a - 1) * 3.05,
              z = j * 11 + (b - 1) * 3.05;
            if (Math.hypot(x, z) < 2) continue;
            const park = (i * 7 + j * 13 + 99) % 11 === 3;
            if (park || rnd() < 0.1) {
              if (leafy.count < 896) add(leafy, x, G + 0.9, z, rr(0.9, 1.5));
              continue;
            }
            const tall = rnd() < (far > 1.6 ? 0.16 : 0.0),
              m = tall ? 3 : Math.hypot(x, z) < 7 ? 2 : [0, 1, 2, 4][(rnd() * 4) | 0];
            if (block[m].count < 1096) add(block[m], x, G, z, rr(0.86, 1.05), [rr(0.7, 1.3), rr(0.7, 1.2), rr(0.8, 1.3), 1]);
          }
      }
    [...block, leafy].forEach((m) => K.copies(m));
  }
  const ourHouse = new Shape().ink('#6b4a72', 0.3, 0, 0, 2).box(0, -1.75, 0, 3.1, 2.9, 2.7, 0.04),
    cityFloor = new Shape()
      .ink('#ffffff', 0.2, 0, 0, 3)
      .in(M4.move(0, -3.2, 0))
      .lathe(
        [
          [880, 0],
          [0, 0],
        ],
        72,
      )
      .out();
  const suburbs = Array.from({ length: 520 }, () => {
    const a = rnd() * TAU,
      r = 165 + 640 * rnd() ** 1.5;
    return [Math.cos(a) * r, -2.6, Math.sin(a) * r, rr(0.7, 1.9), rnd() < 0.8];
  });
  const cars = Array.from({ length: 420 }, () => ({
      l: Math.round(rr(-12, 12)) * 11 + 5.5,
      s: rnd() < 0.5 ? 1 : -1,
      p: rr(0, 300),
      v: rr(5, 12),
      x: rnd() < 0.5,
    })),
    risk = Array.from({ length: 22 }, (_, i) => {
      const a = i * 2.4,
        r = 7 + i * 2.1;
      return [Math.round((Math.cos(a) * r) / 3) * 3, rr(-0.5, 0.4), Math.round((Math.sin(a) * r) / 3) * 3];
    });

  return { floor: K.mesh(cityFloor), house: K.mesh(ourHouse), blocks: block, trees: leafy, cars, risk, suburbs };
}
