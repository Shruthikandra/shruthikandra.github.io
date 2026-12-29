// Inside one cell, and the DNA at its centre.
import { V, Shape, rr, TAU } from './kit';

export function cell(K) {
  const shell = new Shape().ink('#ff9a5c', 0.9, 0, 0.06, 10).ball(0, 0, 0, 10, 48),
    core = new Shape().ink('#c46bff', 0.8, 0, 0.1, 10).ball(0, 0, 0, 4, 40),
    bits = new Shape();
  for (let i = 0; i < 46; i++) {
    const u = V.unit([rr(-1, 1), rr(-1, 1), rr(-1, 1)]);
    if (u[1] > 0.82) continue;
    const q = rr(5.4, 8.6),
      p = V.mul(u, q),
      d = V.mul(V.unit([rr(-1, 1), rr(-1, 1), rr(-1, 1)]), rr(0.5, 0.9));
    if (i % 3 === 0) bits.ink('#ff7a45', 0.6, 0, 0.12, 9).pipe([V.sub(p, d), p, V.add(p, d)], 0.34, 20);
    else bits.ink(['#3fd0c9', '#ffc044', '#ff6fae', '#7d8dff'][i % 4], 0.8, 0, 0.18, 10).ball(...p, rr(0.18, 0.5), 20);
  }
  for (let i = 0; i < 22; i++) {
    const u = V.unit([rr(-1, 1), rr(-1, 0.6), rr(-1, 1)]),
      w = V.unit(V.add(u, [rr(-0.5, 0.5), rr(-0.5, 0.5), rr(-0.5, 0.5)]));
    bits
      .ink('#7aa2ff', 0.4, 0, 0.3, 10)
      .pipe([V.mul(u, 4.3), V.add(V.mul(V.unit(V.add(u, w)), 6.8), [rr(-0.5, 0.5), rr(-0.5, 0.5), 0]), V.mul(w, 9.6)], 0.045, 6);
  }
  // the thread at the centre: a double helix
  const helix = new Shape();
  {
    const L = 46,
      H = 12.6,
      A = [],
      B = [],
      q = (t, o) => [Math.cos((t * TAU) / H + o) * 4.2, t, Math.sin((t * TAU) / H + o) * 4.2];
    for (let i = 0; i <= 200; i++) {
      const t = (i / 200 - 0.5) * L;
      A.push(q(t, 0));
      B.push(q(t, 2.5));
    }
    helix.ink('#ff5fa8', 0.85, 0, 0.16, 10).pipe(A, 0.52, 14);
    helix.ink('#6f8bff', 0.85, 0, 0.16, 10).pipe(B, 0.52, 14);
    const cs = ['#3fe0c5', '#ffd9f0', '#9d7bff', '#ff9a6b'];
    for (let i = 0; i < 44; i++) {
      const t = ((i + 0.5) / 44) * L - L / 2,
        a = q(t, 0),
        b = q(t, 2.5),
        m = V.mix(a, b, 0.5),
        g = i === 24,
        c = g ? ['#ffc02e', '#ffc02e'] : [cs[(i * 7) % 4], cs[(i * 7 + 2) % 4]],
        w = g ? 1.6 : 0.2;
      helix.ink(c[0], 0.8, 0, w, 10).pipe([a, m], g ? 0.36 : 0.24, 10);
      helix.ink(c[1], 0.8, 0, w, 10).pipe([m, b], g ? 0.36 : 0.24, 10);
    }
  }
  const motes = Array.from({ length: 150 }, () => {
    const u = V.unit([rr(-1, 1), rr(-1, 1), rr(-1, 1)]);
    return [...V.mul(u, rr(8, 34)), rr(0, 9)];
  });

  return { shell: K.mesh(shell), core: K.mesh(core), bits: K.mesh(bits), helix: K.mesh(helix), motes };
}
