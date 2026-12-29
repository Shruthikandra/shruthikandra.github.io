// The tissue: rings of cells, like the images in her project. A few are not like the others.
import { M4, Shape, rnd, rr, TAU } from './kit';

export function tissue(K) {
  const cyto = K.mesh(new Shape().ink('#ffffff', 0.55, 0, 0, 7).ball(0, 0, 0, 1, 24, 0.62), 1300),
    nuc = K.mesh(new Shape().ink('#ffffff', 0.6, 0, 0, 8).ball(0, 0, 0, 1, 20, 0.8), 1300);
  {
    const P = [];
    const free = (x, z, r) => P.every((p) => Math.hypot(p[0] - x, p[1] - z) > (p[2] + r) * 0.84),
      push = (x, z, r, b, y = 0) => {
        P.push([x, z, r, b, y]);
      };
    push(0, 0, 1.18, 1);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + 0.2;
      push(Math.cos(a) * 2.15, Math.sin(a) * 2.15, rr(0.95, 1.15), 1, rr(-0.2, 0.3));
    }
    for (const [gx, gz, R] of [
      [-7.5, -4.5, 2.8],
      [6.8, -5.6, 3.1],
      [7.4, 5.2, 2.6],
      [-5.8, 6.6, 3],
      [0, -11.5, 2.7],
      [0.8, 12, 3],
      [-14.5, 1, 3.2],
      [14.8, -0.5, 3],
      [-13, -10.5, 2.6],
      [13, -12, 2.8],
      [12.5, 12, 3],
      [-12.8, 12.4, 2.8],
      [-20, -6, 3],
      [20.5, 6, 3],
      [20, -9, 2.6],
      [-20, 9, 2.8],
      [5, -19, 2.8],
      [-6.5, -19, 3],
      [6.5, 19.5, 2.8],
      [-6, 19.5, 2.6],
    ]) {
      const n = Math.round((R * TAU) / 1.45);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          x = gx + Math.cos(a) * R,
          z = gz + Math.sin(a) * R;
        if (free(x, z, 0.72)) push(x, z, 0.8, 0, rr(-0.15, 0.2));
      }
    }
    for (let i = 0; i < 9000 && P.length < 1200; i++) {
      const a = rnd() * TAU,
        q = Math.sqrt(rnd()) * 27,
        x = Math.cos(a) * q,
        z = Math.sin(a) * q,
        r = rr(0.42, 0.7);
      if (
        free(x, z, r) &&
        ![
          [-7.5, -4.5],
          [6.8, -5.6],
          [7.4, 5.2],
          [-5.8, 6.6],
          [0, -11.5],
          [0.8, 12],
          [-14.5, 1],
          [14.8, -0.5],
        ].some((g) => Math.hypot(g[0] - x, g[1] - z) < 2.4)
      )
        push(x, z, r, 0, rr(-0.5, 0.1));
    }
    P.forEach((p, i) => {
      const o = i * 8,
        b = p[3];
      cyto.data.set([p[0], p[4], p[1], p[2], ...(b ? [1, 0.6, 0.3] : [rr(0.86, 1), rr(0.38, 0.52), rr(0.66, 0.78)]), 1], o);
      nuc.data.set(
        [
          p[0] + rr(-0.1, 0.1),
          p[4] + p[2] * 0.42,
          p[1] + rr(-0.1, 0.1),
          p[2] * (b ? 0.66 : 0.44),
          ...(b ? [0.95, 0.34, 0.12] : [0.42, 0.24, 0.78]),
          1,
        ],
        o,
      );
    });
    K.copies(cyto, P.length);
    K.copies(nuc, P.length);
  }
  const bed = new Shape()
    .ink('#5a1f4c', 0.3)
    .in(M4.move(0, -0.9, 0))
    .lathe(
      [
        [29, -0.3],
        [29, 0],
        [29, 0],
        [0, 0],
      ],
      64,
    )
    .out();

  return { bed: K.mesh(bed), cyto, nuc };
}
