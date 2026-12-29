// The endless zoom, told in the order it happened: Bengaluru, the flight, then England.
// Down to a rooftop at night, back up, along with the plane, and down again into a bright morning.
import { clamp, ease, kit, M4, mix, Shape, V } from './kit';
import { look } from './look';
import { earth, under } from './earth';
import { city } from './city';
import { rooftop } from './rooftop';
import { campus } from './campus';
import { lab } from './lab';
import { tissue } from './tissue';
import { cell } from './cell';

export function startZoom() {
  const stop = new AbortController(),
    signal = stop.signal,
    $ = (q) => document.querySelector(q),
    trip = $('.trip'),
    stage = $('.stage'),
    cv = $('#sky'),
    says = [...document.querySelectorAll('.say')],
    tabs = [...document.querySelectorAll('.map button')],
    tags = [...document.querySelectorAll('.tag')],
    N = 8,
    // where each caption sits on the trip, and how long it stays
    MARKS = [
      [0, 0.24],
      [1, 0.24],
      [2, 0.24],
      [3.5, 0.72],
      [5, 0.24],
      [6, 0.24],
      [7, 0.24],
    ];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches,
    K = kit(cv, look);
  const jump = (i) => scrollTo({ top: (MARKS[i][0] / (N - 1)) * (trip.offsetHeight - innerHeight), behavior: still ? 'auto' : 'smooth' });
  tabs.forEach((b, i) => b.addEventListener('click', () => jump(i), { signal }));
  // without 3D the words still follow the scroll
  let wake = () => {},
    goal = 0,
    now = -1;
  function move() {
    goal = clamp(scrollY / (trip.offsetHeight - innerHeight)) * (N - 1);
    const n = MARKS.reduce((b, [m], i) => (Math.abs(goal - m) < Math.abs(goal - MARKS[b][0]) ? i : b), 0);
    if (n !== now) {
      now = n;
      tabs.forEach((b, i) => (i === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    }
    says.forEach((e, i) => {
      e.classList.toggle('on', i === n && Math.abs(goal - MARKS[i][0]) < MARKS[i][1]);
      e.classList.toggle('past', goal > MARKS[i][0] + MARKS[i][1] - 0.04);
    });
    wake();
  }
  addEventListener('scroll', move, { passive: true, signal });
  move();
  if (!K) return () => stop.abort();
  // the Earth is made first, so it shows at once. The other places follow in the gaps between pictures
  const m = { earth: earth(K) },
    left = [
      ['city', city],
      ['rooftop', rooftop],
      ['campus', campus],
      ['lab', lab],
      ['tissue', tissue],
      ['cell', cell],
    ];
  const more = () => {
    const next = left.shift();
    if (!next || signal.aborted) return;
    m[next[0]] = next[1](K);
    K.wake();
    setTimeout(more, 30);
  };
  // the flight line, drawn a little at a time behind the plane
  const line = K.mesh(new Shape().ink('#ffc044', 0.4, 0, 1.6, 13).pipe(m.earth.arc, 0.026, 8));
  // one number line for the whole trip: each place has its own size on it, as a power of e
  const CITY = -Math.log(400),
    ROOF = CITY - Math.log(4),
    SLIDE = ROOF - Math.log(800),
    CELL = SLIDE - Math.log(9),
    THREAD = CELL - Math.log(8);
  // globe: seen from outside, from this side. The rest are places on the ground
  const STOPS = [
    { z: Math.log(37), tilt: -0.62, az: 0.75, globe: [-0.5, 0.36], wide: 7.3 },
    { z: CITY + Math.log(58), tilt: 0.95, az: 0.5, wide: 2.4 },
    { z: ROOF + Math.log(4.7), tilt: 0.98, az: 0.42, wide: 0.45 },
    { z: Math.log(26.5), tilt: -0.62, az: 0.75, globe: [-0.42, 0.3], wide: 6.95 },
    { z: Math.log(26.5), tilt: -0.5, az: 0.6, globe: [0.3, -0.12], wide: 6.95 },
    { z: ROOF + Math.log(4.7), tilt: 0.98, az: 0.42, wide: 0.45 },
    { z: SLIDE + Math.log(21), tilt: 0.42, az: 0.2, wide: -3.6 },
    { z: THREAD + Math.log(31), tilt: 1.45, az: 0.5, wide: -7.75 },
  ];
  const read = (e) => {
    const v = 10 ** e,
      f = (n, u) => (n >= 100 ? Math.round(n / 10) * 10 : n >= 10 ? Math.round(n) : n.toFixed(1)).toLocaleString('en-GB') + ' ' + u;
    return e >= 3
      ? v >= 1e6
        ? (Math.round(v / 1e5) * 100).toLocaleString('en-GB') + ' km'
        : f(v / 1e3, 'km')
      : e >= 0
        ? f(v, 'm')
        : e >= -2
          ? f(v * 100, 'cm')
          : e >= -3
            ? f(v * 1e3, 'mm')
            : e >= -6
              ? f(v * 1e6, 'µm')
              : f(v * 1e9, 'nm');
  };
  let at = goal,
    spin = 0,
    turn = 0,
    whirl = 0,
    drag = null,
    px = 0,
    py = 0,
    pxT = 0,
    pyT = 0;
  const puffs = Array.from({ length: 30 }, (_, i) => {
    const h = Math.exp(mix(Math.log(6), Math.log(0.5), i / 29)),
      a = i * 2.399,
      q = 0.12 + 0.62 * Math.sqrt(((i * 7) % 30) / 30);
    return {
      h,
      x: Math.cos(a) * q * h,
      z: Math.sin(a) * q * h,
      r: h * (0.5 + (0.5 * ((i * 13) % 10)) / 10),
      n: (i * 0.37) % 1,
      m: (i * 0.71) % 1,
    };
  });
  const DAY = [0.4, 0.56, 0.78];
  const fade = (d, a, b, c, e) =>
    clamp(Math.min((Math.log(b) - Math.log(d)) / (Math.log(b) - Math.log(a)), (Math.log(d) - Math.log(e)) / (Math.log(c) - Math.log(e)))); // full between c and a, gone past b and below e
  function step(clock, dt) {
    const k = 1 - Math.exp(-dt / 0.15);
    at = still ? Math.round(goal) : at + (goal - at) * k;
    if (Math.abs(goal - at) < 0.0003) at = goal;
    px += (pxT - px) * k * 0.5;
    py += (pyT - py) * k * 0.5;
    if (!drag) spin *= Math.exp(-dt / 2.4);
    // the globe spins freely, then settles back on Bengaluru before the drop
    if (!drag) {
      turn += whirl * dt;
      whirl *= Math.exp(-dt / 1.1);
    }
    if (goal > 0.08) {
      whirl = 0;
      turn = still ? 0 : turn * Math.exp(-dt / 0.22);
    }
    const i = Math.min(N - 2, Math.floor(at)),
      u = clamp((at - i - 0.14) / 0.72),
      // going back up is a dive played in reverse
      rise = !STOPS[i].globe && !!STOPS[i + 1].globe,
      A = STOPS[rise ? i + 1 : i],
      B = STOPS[rise ? i : i + 1],
      far = !!A.globe,
      dive = far && !B.globe,
      e1 = mix(u, ease(u), 0.75),
      e = rise ? 1 - e1 : e1,
      fly = clamp((at - 3.12) / 0.76),
      sail = mix(fly, ease(fly), 0.6),
      dawn = ease((fly - 0.25) / 0.6),
      uk = at > 3.5,
      p = K.W < 761,
      wideFix = p ? Math.log(1.42) : Math.max(0, Math.log(1.5 / (K.W / K.H))),
      z = mix(A.z, B.z, e) + wideFix;
    const te = dive ? ease(clamp(e * 2.6)) : ease(e),
      tilt = mix(A.tilt, B.tilt, te) + py * 0.05,
      az = mix(A.az, B.az, te) + spin + px * 0.1 + (still ? 0 : Math.sin(clock * 0.17) * 0.1),
      cen = dive ? (1 - ease(clamp(e * 2.2))) * Math.exp(z - wideFix - A.z) : far ? 1 : 0;
    let dir = [Math.sin(az) * Math.sin(tilt), Math.cos(tilt), Math.cos(az) * Math.sin(tilt)],
      up = [-Math.sin(az) * Math.cos(tilt), Math.sin(tilt), -Math.cos(az) * Math.cos(tilt)];
    if (far) {
      const q = dive ? 1 - ease(clamp(e * 1.7)) : 1,
        g = B.globe || A.globe,
        a = mix(A.globe[0], g[0], sail) + px * 0.1 + (still ? 0 : Math.sin(clock * 0.17) * 0.08),
        b = mix(A.globe[1], g[1], sail) - py * 0.05,
        w = [Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), -Math.sin(b)];
      dir = V.unit(V.mix(dir, w, q));
      up = V.mix(up, [0, 0, -1], q);
      up = V.unit(V.sub(up, V.mul(dir, V.dot(up, dir))));
    }
    const f = 2.6,
      ox = p ? 0 : 0.36,
      oy = p ? -0.3 : 0;
    let first = true;
    const level = (L, seen, o) => {
      const d = Math.exp(z - L),
        to = o.to || [0, 0, 0];
      if (seen <= 0 && !first) return;
      K.draw(
        {
          eye: V.add(to, V.mul(dir, d)),
          to,
          up,
          f,
          near: d * 0.03,
          ox,
          oy,
          time: clock,
          seen,
          sunDir: [-0.45, 0.75, 0.5],
          sunCol: [1, 1, 1],
          sky: [0.3, 0.32, 0.5],
          ground: [0.1, 0.08, 0.2],
          ...o,
          far: Math.max(d * 4, o.far || 0) + d,
          items: seen > 0 ? o.items : [],
          glow: seen > 0 ? o.glow && o.glow(d, seen) : [],
          own: { deep: clamp((at - 5.2) * 2.4, 0, 2), dawn, grow: sail },
          fog: o.fog || [0.015, 0.018, 0.06],
        },
        first,
      );
      first = false;
    };
    const y = z - wideFix,
      dE = Math.exp(y),
      dC = Math.exp(y - CITY),
      dR = Math.exp(y - ROOF),
      dS = Math.exp(y - SLIDE),
      dI = Math.exp(y - CELL),
      dT = Math.exp(y - THREAD);
    {
      const s = fade(dE, 1e4, 2e4, 3.4, 1.5),
        jet = m.earth.plane_at(sail),
        M = under(jet.p, turn),
        put = (q) => M4.at(M, q).slice(0, 3),
        // the plane pops in for take-off and is gone after landing
        size = ease((at - 2.86) / 0.2) * (1 - ease((at - 3.98) / 0.12)),
        from = V.add(V.sub([0, -10 * cen, 0], [0, -10, 0]), V.mul(dir, Math.exp(z))),
        D = Math.hypot(...from),
        // the edge of the globe as seen from here, where the blue air sits
        limb = 9.85 * Math.sqrt(Math.max(0.05, 1 - 100 / (D * D))),
        rim = V.add([0, -10, 0], V.mul(from, 100 / (D * D)));
      level(0, s, {
        to: [0, -10 * cen, 0],
        far: 30,
        sunDir: [-0.8, 0.3, -0.6],
        sunCol: [0.5, 0.6, 1.2],
        sky: [0.7, 0.7, 0.8],
        items: [
          { mesh: m.earth.globe, m: M },
          ...(sail > 0 ? [{ mesh: line, m: M }] : []),
          ...(size > 0.01 ? [{ mesh: m.earth.plane, m: M4.mul(M4.mul(M, jet.m), M4.size(size)) }] : []),
        ],
        glow: () => {
          const a = 0.65 + 0.35 * Math.sin(clock * 3),
            o = [[...rim, limb / 0.8, 0.12, 0.34, 1, 2 + 0.95 * s * clamp((D - 25) / 8)]];
          m.earth.beacons.forEach(([q, k], n) =>
            o.push([...put(q), 0.07 + k * 0.02, 1, 0.6, 0.22, s * (0.3 + 0.12 * Math.sin(clock * 1.7 + n * 2))]),
          );
          o.push([...put(m.earth.ends[0]), 0.55 * a + 0.25, 1, 0.76, 0.32, s * (1 - dawn * 0.5)]);
          if (sail > 0.5) o.push([...put(m.earth.ends[1]), 0.55 * a + 0.25, 1, 0.76, 0.32, s * ease((sail - 0.5) * 3)]);
          if (size > 0.01)
            for (let k = 0; k < 9; k++)
              o.push([...put(m.earth.plane_at(clamp(sail - k * 0.006)).p), 0.34 - k * 0.028, 1, 0.86, 0.6, size * s * (0.5 - k * 0.05)]);
          return o;
        },
      });
      if (at > 2.7 && at < 4.3) {
        tags.forEach((t, n) => {
          const q = put(m.earth.ends[n]),
            w = K.screen(q),
            front = V.dot(V.sub(q, [0, -10, 0]), dir) > 1.5;
          t.style.opacity = front ? ease(n ? Math.min((at - 3.6) * 5, (4.2 - at) * 6) : Math.min((at - 2.86) * 6, (3.45 - at) * 5)) : 0;
          t.style.transform = `translate(${w[0]}px,${w[1]}px) translate(${n ? '-50%,-170%' : '-50%,75%'})`;
        });
      } else tags.forEach((t) => (t.style.opacity = 0));
    }
    {
      const s = m.city && !uk ? fade(dC, 330, 760, 0.9, 0.16) : 0;
      if (s > 0)
        level(CITY, s, {
          far: 900,
          sunDir: [-0.5, 0.6, -0.4],
          sunCol: [0.34, 0.42, 0.95],
          sky: [0.17, 0.18, 0.42],
          ground: [0.16, 0.08, 0.1],
          haze: 0.0035 * clamp((420 - dC) / 200),
          items: [{ mesh: m.city.floor }, ...m.city.blocks.map((b) => ({ mesh: b })), { mesh: m.city.trees }, { mesh: m.city.house }],
          glow: (d) => {
            const o = [],
              w = d > 90 ? d / 90 : 1;
            if (d > 30)
              for (const q of m.city.suburbs)
                o.push([
                  q[0],
                  q[1],
                  q[2],
                  q[3] * Math.max(1, w * 0.8),
                  ...(q[4] ? [1, 0.6, 0.25] : [0.7, 0.8, 1]),
                  s * 0.6 * clamp((d - 30) / 60),
                ]);
            for (const c of m.city.cars) {
              const q = ((((c.p + clock * c.v * c.s) % 300) + 300) % 300) - 150,
                l = c.l + c.s * 0.55;
              if (Math.hypot(q, l) > 165) continue;
              const a = c.x ? [l, -2.9, q] : [q, -2.9, l];
              o.push([...a, 0.5 * w, ...(c.s > 0 ? [1, 0.85, 0.6] : [1, 0.18, 0.1]), 0.7 * s]);
            }
            for (let n = 0; n < m.city.risk.length; n++) {
              const r = m.city.risk[n],
                b = 0.6 + 0.4 * Math.sin(clock * 2.4 + n * 1.7);
              o.push([r[0], r[1] + 0.9, r[2], (3 + 1.4 * b) * w, 1, 0.6, 0.1, s * (0.7 + 0.3 * b)]);
            }
            if (d > 45)
              for (let n = 0; n < 130; n++) {
                const a = n * 2.399,
                  r = Math.sqrt(n / 130) * 230;
                o.push([Math.cos(a) * r, -2, Math.sin(a) * r, 14, 0.5, 0.24, 0.09, s * 0.16 * clamp((d - 45) / 200)]);
              }
            return o;
          },
        });
    }
    {
      const s = m.rooftop && !uk ? fade(dR, 30, 90, 0.12, 0.045) : 0;
      if (s > 0)
        level(ROOF, s, {
          far: 20,
          sunDir: [-0.5, 0.8, 0.45],
          sunCol: [0.3, 0.36, 0.85],
          sky: [0.2, 0.19, 0.42],
          ground: [0.13, 0.07, 0.12],
          shadeAt: { at: [-0.6, -0.6, -0.2], r: 7 },
          lamps: [
            { at: [0.42, 0.2, -0.15], r: 2.6, c: [3.4, 2, 0.8] },
            { at: [-1.2, 0.15, 0.45], r: 1.7, c: [0.7, 0.95, 2] },
            { at: [-3, 1.5, -2.4], r: 6, c: [1.25, 0.66, 0.28] },
            { at: [2.4, 1.6, 1.2], r: 6.5, c: [1.25, 0.66, 0.28] },
          ],
          items: [{ mesh: m.rooftop.mesh }],
          glow: () => [
            ...m.rooftop.bulbs.map((b, n) => [...b, 0.3, 1, 0.68, 0.28, s * (0.6 + 0.12 * Math.sin(clock * 1.7 + n))]),
            [0.5, 0.32, -0.26, 0.7, 1, 0.7, 0.32, 0.55 * s],
          ],
        });
    }
    {
      const s = m.campus && uk ? fade(dC, 700, 1500, 0.9, 0.16) : 0;
      if (s > 0)
        level(CITY, s, {
          far: 2600,
          sunDir: [-0.55, 0.62, 0.45],
          sunCol: [1.7, 1.45, 1.05],
          sky: [0.42, 0.54, 0.75],
          ground: [0.2, 0.25, 0.18],
          fog: DAY,
          haze: 0.0011,
          shadeAt: { at: [0, -3, 0], r: Math.min(75, Math.max(14, dC * 0.75)) },
          items: m.campus.items,
        });
    }
    {
      const s = m.lab && uk ? fade(dR, 14, 34, 0.12, 0.045) : 0;
      if (s > 0)
        level(ROOF, s, {
          far: 20,
          sunDir: [0.42, 0.78, -0.4],
          sunCol: [1.25, 1.02, 0.72],
          sky: [0.4, 0.46, 0.6],
          ground: [0.26, 0.22, 0.22],
          fog: DAY,
          shadeAt: { at: [-0.6, -0.6, -0.2], r: 7 },
          items: [{ mesh: m.lab.mesh }],
          glow: (d) => [[0, 0.02, 0, Math.min(0.06, d * 0.03), 1, 0.4, 0.7, 0.45 * s * clamp(d * 2)]],
        });
    }
    {
      const s = m.tissue && uk ? fade(dS, 38, 95, 1.6, 0.45) : 0;
      if (s > 0)
        level(SLIDE, s, {
          far: 60,
          sunDir: [-0.55, 0.7, 0.35],
          sunCol: [1.5, 1.15, 1.35],
          sky: [0.5, 0.36, 0.62],
          ground: [0.3, 0.1, 0.26],
          fog: [0.05, 0.012, 0.07],
          shadeAt: { at: [0, 0, 0], r: 24 },
          items: [{ mesh: m.tissue.bed }, { mesh: m.tissue.cyto }, { mesh: m.tissue.nuc }],
          glow: () => [[0, 0.4, 0, 4.6 + 0.5 * Math.sin(clock * 2), 1, 0.55, 0.2, 0.42 * s]],
        });
    }
    {
      const s = m.cell && uk ? fade(dI, 16, 30, 10, 5) : 0;
      if (s > 0)
        level(CELL, s, {
          far: 25,
          sunCol: [1.3, 1.1, 1.2],
          sky: [0.45, 0.36, 0.66],
          ground: [0.3, 0.12, 0.3],
          fog: [0.055, 0.012, 0.075],
          items: [
            { mesh: m.cell.bits, m: M4.turn('y', clock * 0.05) },
            { mesh: m.cell.shell, glass: 0.1 * s },
            { mesh: m.cell.core, glass: 0.16 * s },
          ],
          glow: () => [[0, 0, 0, 5.5, 0.7, 0.3, 1, 0.35 * s]],
        });
    }
    {
      const s = m.cell && uk ? fade(dT, 48, 110, 0.1, 0.01) : 0;
      if (s > 0)
        level(THREAD, s, {
          far: 60,
          sunCol: [1.5, 1.35, 1.4],
          sky: [0.5, 0.42, 0.75],
          ground: [0.35, 0.14, 0.36],
          fog: [0.055, 0.012, 0.075],
          haze: 0.004,
          shadeAt: { at: [0, 0, 0], r: 22 },
          items: [{ mesh: m.cell.helix, m: M4.mul(M4.mul(M4.turn('x', -0.25), M4.turn('z', -0.38)), M4.turn('y', clock * 0.3)) }],
          glow: () =>
            m.cell.motes.map((q, n) => [
              q[0] + Math.sin(clock * 0.3 + q[3]) * 1.5,
              q[1] + Math.sin(clock * 0.4 + n) * 1.2,
              q[2],
              0.35 + 0.25 * (n % 3),
              ...(n % 4 ? [0.8, 0.4, 1] : [1, 0.7, 0.3]),
              s * 0.5,
            ]),
        });
    }
    // clouds hide the change from map to streets
    if (dE < 9 && dE > 0.45) {
      const s = puffs
        .map((c) => {
          const t = dE / c.h,
            a = ease((t - 1.02) / 0.5) * ease((3.6 - t) / 1.7);
          return a > 0.01
            ? [...V.add(V.mul(dir, c.h * Math.exp(wideFix)), [c.x, 0, c.z]), c.r * (p ? 1.25 : 1), c.n, c.m, uk ? 1.2 : 0.8, -0.96 * a]
            : null;
        })
        .filter(Boolean)
        .reverse();
      level(0, 1, { items: [], glow: () => s });
    }
    $('#wide').textContent = read(mix(A.wide, B.wide, e));
    return at !== goal;
  }
  cv.addEventListener(
    'pointerdown',
    (e) => {
      drag = { x: e.clientX, spin, turn, globe: at < 0.3, last: e.clientX, t: performance.now() };
      whirl = 0;
      if (e.pointerType === 'mouse') cv.setPointerCapture(e.pointerId);
    },
    { signal },
  );
  cv.addEventListener(
    'pointermove',
    (e) => {
      pxT = (e.clientX / K.W) * 2 - 1;
      pyT = (e.clientY / K.H) * 2 - 1;
      if (!drag) return;
      const x = e.clientX - drag.x;
      if (drag.globe) {
        turn = drag.turn + (x / Math.min(K.W, K.H)) * 2.6;
        const n = performance.now();
        whirl = clamp((((e.clientX - drag.last) / Math.min(K.W, K.H)) * 2.6) / Math.max(0.008, (n - drag.t) / 1000), -3, 3);
        drag.last = e.clientX;
        drag.t = n;
        if (still) K.wake();
      } else spin = drag.spin - (x / K.W) * 3;
    },
    { signal },
  );
  for (const n of ['pointerup', 'pointercancel'])
    cv.addEventListener(
      n,
      () => {
        if (drag && performance.now() - drag.t > 90) whirl = 0;
        drag = null;
      },
      { signal },
    );
  wake = () => K.wake();
  K.run(stage, step, still, signal);
  // someone who lands part-way down needs those places straight away
  if (goal > 0.4) while (left.length) more();
  else setTimeout(more, 120);
  return () => stop.abort();
}
