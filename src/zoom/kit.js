// A small 3D kit made for this site. No libraries.
// Shapes are gathered into one mesh, so a whole set is drawn in a single call.
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  mix = (a, b, t) => a + (b - a) * t,
  ease = (t) => ((t = clamp(t)), t * t * (3 - 2 * t));
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit: (a) => V.mul(a, 1 / (Math.hypot(...a) || 1)),
  mix: (a, b, t) => a.map((v, i) => mix(v, b[i], t)),
};
export const M4 = {
  id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul(a, b) {
    const o = new Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++)
        o[c * 4 + r] = a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3];
    return o;
  },
  move: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  size: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  turn(axis, a) {
    const c = Math.cos(a),
      s = Math.sin(a);
    return axis === 'x'
      ? [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]
      : axis === 'y'
        ? [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]
        : [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  },
  look(eye, to, up = [0, 1, 0]) {
    const f = V.unit(V.sub(eye, to)),
      r = V.unit(V.cross(up, f)),
      u = V.cross(f, r);
    return [r[0], u[0], f[0], 0, r[1], u[1], f[1], 0, r[2], u[2], f[2], 0, -V.dot(r, eye), -V.dot(u, eye), -V.dot(f, eye), 1];
  },
  lens(f, asp, n, z, ox = 0, oy = 0) {
    return [f / asp, 0, 0, 0, 0, f, 0, 0, -ox, -oy, (z + n) / (n - z), -1, 0, 0, (2 * z * n) / (n - z), 0];
  },
  flat(s, n, z) {
    return [1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (z - n), 0, 0, 0, -(z + n) / (z - n), 1];
  },
  at: (m, p) => [0, 1, 2, 3].map((r) => m[r] * p[0] + m[r + 4] * p[1] + m[r + 8] * p[2] + m[r + 12]),
};
export class Shape {
  constructor() {
    this.v = [];
    this.i = [];
    this.n = 0;
    this.m = M4.id();
    this.stack = [];
    this.ink('#ffffff');
  }
  ink(c, gloss = 0.35, metal = 0, glow = 0, kind = 0) {
    this.c = typeof c === 'string' ? hex(c) : c;
    this.gloss = gloss;
    this.metal = metal;
    this.glow = glow;
    this.kind = kind;
    return this;
  }
  in(...ms) {
    this.stack.push(this.m);
    this.m = ms.reduce((a, b) => M4.mul(a, b), this.m);
    return this;
  }
  out() {
    this.m = this.stack.pop();
    return this;
  }
  vert(p, n, u = 0, w = 0) {
    const m = this.m,
      q = M4.at(m, p),
      a = V.unit([
        m[0] * n[0] + m[4] * n[1] + m[8] * n[2],
        m[1] * n[0] + m[5] * n[1] + m[9] * n[2],
        m[2] * n[0] + m[6] * n[1] + m[10] * n[2],
      ]);
    this.v.push([q[0], q[1], q[2], a, u, w, this.c, this.gloss, this.metal, this.glow, this.kind]);
    return this.n++;
  }
  grid(nu, nv, fn) {
    const s = this.n;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const [p, n] = fn(i / nu, j / nv);
        this.vert(p, n, i / nu, j / nv);
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = s + j * (nu + 1) + i,
          b = a + nu + 1;
        this.i.push(a, a + 1, b + 1, a, b + 1, b);
      }
    return this;
  }
  // a box by its centre; r rounds the edges so they catch the light
  box(x, y, z, w, h, d, r = 0) {
    const H = [w / 2, h / 2, d / 2];
    r = Math.min(r, ...H.map((v) => v * 0.98));
    for (let a = 0; a < 3; a++)
      for (const s of [-1, 1]) {
        const b = (a + 1) % 3,
          c = (a + 2) % 3,
          st = (k) => (r ? [-H[k], -H[k] + r, H[k] - r, H[k]] : [-H[k], H[k]]),
          B = st(b),
          C = st(c),
          n0 = this.n;
        for (const q of C)
          for (const p of B) {
            const v = [];
            v[a] = s * H[a];
            v[b] = p;
            v[c] = q;
            let n = [0, 0, 0];
            n[a] = s;
            if (r) {
              const k = v.map((e, i) => clamp(e, -H[i] + r, H[i] - r));
              n = V.unit(V.sub(v, k));
              v.forEach((e, i) => (v[i] = k[i] + n[i] * r));
            }
            this.vert([v[0] + x, v[1] + y, v[2] + z], n, (p / H[b]) * 0.5 + 0.5, (q / H[c]) * 0.5 + 0.5);
          }
        const L = B.length;
        for (let j = 0; j < L - 1; j++)
          for (let i = 0; i < L - 1; i++) {
            const p = n0 + j * L + i;
            s > 0 ? this.i.push(p, p + 1, p + L + 1, p, p + L + 1, p + L) : this.i.push(p, p + L + 1, p + 1, p, p + L, p + L + 1);
          }
      }
    return this;
  }
  // points [radius, height] spun around the upright axis; repeat a point for a sharp edge
  lathe(pts, seg = 28, sweep = 6.28319, from = 0) {
    for (let k = 0; k < pts.length - 1; k++) {
      const [r0, y0] = pts[k],
        [r1, y1] = pts[k + 1];
      if (r0 === r1 && y0 === y1) continue;
      const n = V.unit([y1 - y0, r0 - r1, 0]);
      const soft = (o) => {
          const q = pts[o],
            t = pts[o + 1];
          if (!q || !t || (q[0] === t[0] && q[1] === t[1])) return n;
          const m = V.unit([t[1] - q[1], q[0] - t[0], 0]);
          return V.dot(m, n) > 0.55 ? V.unit(V.add(m, n)) : n;
        },
        na = soft(k - 1),
        nb = soft(k + 1);
      this.grid(seg, 1, (u, v) => {
        const a = from + u * sweep,
          c = Math.cos(a),
          s = -Math.sin(a),
          r = v ? r1 : r0,
          q = v ? nb : na;
        return [
          [r * c, v ? y1 : y0, r * s],
          [q[0] * c, q[1], q[0] * s],
        ];
      });
    }
    return this;
  }
  rod(x, y, z, r, h, seg = 24, r2 = r) {
    return this.in(M4.move(x, y, z))
      .lathe(
        [
          [0, -h / 2],
          [r, -h / 2],
          [r, -h / 2],
          [r2, h / 2],
          [r2, h / 2],
          [0, h / 2],
        ],
        seg,
      )
      .out();
  }
  ball(x, y, z, r, seg = 18, sy = 1) {
    return this.grid(seg, Math.ceil(seg / 2), (u, v) => {
      const a = u * 6.28319,
        b = v * 3.14159 - 1.5708,
        n = [Math.cos(a) * Math.cos(b), Math.sin(b), -Math.sin(a) * Math.cos(b)];
      return [[x + n[0] * r, y + n[1] * r * sy, z + n[2] * r], n];
    });
  }
  // a pipe along points; r may change along it
  pipe(pts, r, seg = 10, closed = false) {
    const L = pts.length,
      R = typeof r === 'function' ? r : () => r;
    let u = null;
    const f = pts.map((p, i) => {
      const a = pts[closed ? (i + L - 1) % L : Math.max(0, i - 1)],
        b = pts[closed ? (i + 1) % L : Math.min(L - 1, i + 1)],
        t = V.unit(V.sub(b, a));
      u = u ? V.unit(V.sub(u, V.mul(t, V.dot(u, t)))) : V.unit(V.cross(t, Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
      return [u, V.cross(t, u)];
    });
    const n = closed ? L : L - 1;
    this.grid(seg, n, (a, b) => {
      const k = Math.round(b * n) % L,
        c = Math.cos(a * 6.28319),
        s = Math.sin(a * 6.28319),
        d = V.add(V.mul(f[k][0], c), V.mul(f[k][1], s));
      return [V.add(pts[k], V.mul(d, R(b))), d];
    });
    if (!closed) for (const k of [0, L - 1]) this.ball(...pts[k], R(k ? 1 : 0), seg);
    return this;
  }
  ring(x, y, z, R, r, seg = 40, s2 = 10) {
    return this.pipe(
      Array.from({ length: seg }, (_, i) => [x + Math.cos((i / seg) * 6.28319) * R, y, z + Math.sin((i / seg) * 6.28319) * R]),
      r,
      s2,
      true,
    );
  }
  flat(w, d) {
    return this.grid(1, 1, (u, v) => [
      [(u - 0.5) * w, 0, (0.5 - v) * d],
      [0, 1, 0],
    ]);
  }
}

let seed = 5;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  rr = (a, b) => a + rnd() * (b - a),
  TAU = Math.PI * 2;

// look: {env, surf, bend, extra uniforms}: pieces of shader each scene writes for itself
export function kit(cv, look) {
  const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const e = gl.createShader(t);
      gl.shaderSource(e, '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n' + s);
      gl.compileShader(e);
      if (!gl.getShaderParameter(e, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(e));
      gl.attachShader(p, e);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const n = gl.getActiveUniform(p, i).name;
      u[n.replace('[0]', '')] = gl.getUniformLocation(p, n);
    }
    return { p, u };
  };
  const HEAD = `layout(location=0) in vec3 pos;layout(location=1) in vec3 nrm;layout(location=2) in vec2 tex;layout(location=3) in vec4 hue;layout(location=4) in vec4 stuff;layout(location=5) in vec4 spot;layout(location=6) in vec4 tint;
uniform mat4 pv,model;uniform float time;${look.uni || ''}
vec3 bend(vec3 p,int k,vec4 sp){${look.bend || ''} return p;}`;
  const A = prog(
    HEAD +
      `out vec3 wp,nor,col;out vec2 uv;out vec3 mat;flat out int kind;flat out float seed;
void main(){int k=int(stuff.w*255.+.5);vec4 w=model*vec4(pos*spot.w+spot.xyz,1);w.xyz=bend(w.xyz,k,spot);wp=w.xyz;nor=mat3(model)*nrm;col=hue.rgb*tint.rgb;uv=tex;mat=vec3(stuff.x,stuff.y,hue.a*4.*tint.a);kind=k;seed=fract(sin(dot(spot.xyz,vec3(12.98,78.23,37.7)))*4375.85);gl_Position=pv*w;}`,
    `in vec3 wp,nor,col;in vec2 uv;in vec3 mat;flat in int kind;flat in float seed;out vec4 o;
uniform vec3 cam,sunDir,sunCol,sky,ground,fog;uniform vec4 lampP[4];uniform vec3 lampC[4];uniform mat4 shade;uniform float time,glass,shadeOn,haze,seen;uniform sampler2DShadow map;${look.uni || ''}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.5+noise(p*2.1+3.)*.25+noise(p*4.3+7.)*.125+noise(p*8.7+1.)*.0625;}
vec3 env(vec3 r,float g){${look.env}}
void surf(int k,inout vec3 b,inout vec3 n,inout float gloss,inout float metal,inout vec3 em){${look.surf || ''}}
void main(){vec3 N=normalize(nor),E=normalize(cam-wp);if(dot(N,E)<0.&&glass>0.)N=-N;vec3 b=col*col,em=vec3(0);float gloss=mat.x,metal=mat.y;surf(kind,b,N,gloss,metal,em);em+=b*mat.z;
  float nl=max(dot(N,sunDir),0.),sh=1.;if(shadeOn>.5&&nl>0.){vec4 q=shade*vec4(wp+N*.05,1);vec3 s=q.xyz/q.w*.5+.5;if(all(greaterThan(s,vec3(0)))&&all(lessThan(s,vec3(1)))){vec2 t=1.3/vec2(textureSize(map,0));sh=0.;s.z-=.0012;for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;sh+=texture(map,vec3(s.xy+d*t*vec2(1.,.6)+d.yx*vec2(-.5,.5)*t,s.z))*.25;}}}
  vec3 l=sunCol*nl*sh+mix(ground,sky,N.y*.5+.5),sp=vec3(0);float pw=exp2(2.+gloss*8.);vec3 h=normalize(sunDir+E);sp+=sunCol*sh*nl*pow(max(dot(N,h),0.),pw)*(pw+8.)*.02;
  for(int i=0;i<4;i++){if(lampP[i].w<=0.)continue;vec3 d=lampP[i].xyz-wp;float q=dot(d,d),r=lampP[i].w*lampP[i].w;d/=sqrt(q);float at=1./(1.+q/r*4.);at*=at*1.6;float n=max(dot(N,d)*.85+.15,0.);l+=lampC[i]*at*n;sp+=lampC[i]*at*n*pow(max(dot(N,normalize(d+E)),0.),pw)*(pw+8.)*.02;}
  float fr=pow(1.-max(dot(N,E),0.),5.);vec3 f0=mix(vec3(.04),b,metal),F=f0+(max(vec3(gloss),f0)-f0)*fr,rf=env(reflect(-E,N),gloss);
  vec3 c=b*l*(1.-metal)+sp*F*(metal>.5?1.:2.)+rf*F*(.25+.75*gloss)*mix(1.,.75+.25*sh,metal)+em;
  float a=1.;if(glass>0.){a=clamp(glass+fr*.75+dot(sp,vec3(.2))*F.r*2.,0.,1.);}
  float dist=length(cam-wp);c=mix(c,fog,1.-exp(-dist*haze));c=mix(fog,c,seen);c*=.92;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);o=vec4(pow(clamp(c,0.,1.),vec3(.4545)),a);}`,
  );
  const S = prog(
    HEAD + `void main(){int k=int(stuff.w*255.+.5);vec4 w=model*vec4(pos*spot.w+spot.xyz,1);w.xyz=bend(w.xyz,k,spot);gl_Position=pv*w;}`,
    'void main(){}',
  );
  const G = prog(
    `layout(location=0) in vec4 at;layout(location=1) in vec4 c;uniform mat4 pv;uniform vec2 px;out vec4 k;out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;k=c;vec4 p=pv*vec4(at.xyz,1);p.xy+=v*at.w*px;gl_Position=p;}`,
    `in vec4 k;in vec2 v;out vec4 o;float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}float puff(vec2 p){return noise(p)*.5+noise(p*2.1+3.)*.27+noise(p*4.3+7.)*.15+noise(p*8.9)*.08;}void main(){float d=length(v),a=max(0.,1.-d);float lit=0.;if(k.a<0.){vec2 q=v*1.9+vec2(k.r*40.,k.g*60.);float n=puff(q),e=a;a=-k.a*smoothstep(.3,.62,e*.95+(n-.5)*1.15)*smoothstep(0.,.2,e);lit=clamp(.42+(n-puff(q+vec2(-.22,.3)))*1.9+v.y*.28,0.,1.);}else if(k.a>=2.){float e=d-.8;a=(k.a-2.)*(e>0.?exp(-e*26.)*smoothstep(1.,.93,d):0.)*(.16+.84*smoothstep(-.75,.8,dot(v/d,vec2(-.98,-.2))));}else a=a*a*k.a+smoothstep(.16,.0,d)*k.a;if(k.a<0.){float noon=clamp((k.b-.8)*2.5,0.,1.);o=vec4(mix(mix(vec3(.075,.09,.25),vec3(.5,.6,.76),noon),mix(vec3(.62,.66,.92),vec3(.97,.98,1.),noon),lit)*a,a);}else o=vec4(k.rgb*a,0);}`,
  );
  const B = prog(
    `out vec2 v;void main(){v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(v,.99999,1);}`,
    `in vec2 v;out vec4 o;uniform float asp,time;uniform vec2 mid;${look.uni || ''}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 q=(v-mid)*vec2(asp,1.);vec3 c;${look.back}
o=vec4(c+(hash(gl_FragCoord.xy)-.5)/190.,1);}`,
  );
  const SM = look.shadow || 1536,
    tex = gl.createTexture(),
    fb = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
    [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const K = { gl, W: 0, H: 0, best: Math.min(devicePixelRatio || 1, 1.75), pv: null };
  // a picture the shader can read, used for the Earth's land and lights
  let skin = null,
    grain = null;
  K.skin = (pic) => {
    skin = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, skin);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, pic);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  // cloudy noise worked out once, a repeating tile 32 units wide, so the shader only has to look it up
  K.grain = () => {
    const S = 256,
      px = new Uint8Array(S * S),
      sum = new Float32Array(S * S);
    for (let o = 0; o < 4; o++) {
      const n = 32 << o,
        step = S / n,
        dots = Float32Array.from({ length: n * n }, rnd),
        amp = 0.5 / (1 << o);
      for (let y = 0; y < S; y++) {
        const j = Math.floor(y / step),
          v = ease(y / step - j),
          a = j * n,
          b = ((j + 1) % n) * n;
        for (let x = 0; x < S; x++) {
          const i = Math.floor(x / step),
            k = (i + 1) % n,
            u = ease(x / step - i);
          sum[y * S + x] += amp * mix(mix(dots[a + i], dots[a + k], u), mix(dots[b + i], dots[b + k], u), v);
        }
      }
    }
    for (let i = 0; i < px.length; i++) px[i] = sum[i] * 255;
    grain = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, grain);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, S, S, 0, gl.RED, gl.UNSIGNED_BYTE, px);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  };
  K.mesh = (s, inst = 0) => {
    // inst: how many copies this mesh may be drawn as
    const ab = new ArrayBuffer(s.n * 36),
      f = new Float32Array(ab),
      b = new Uint8Array(ab),
      sb = new Int8Array(ab);
    s.v.forEach((v, i) => {
      const o = i * 9,
        q = i * 36;
      f[o] = v[0];
      f[o + 1] = v[1];
      f[o + 2] = v[2];
      f[o + 3] = v[4];
      f[o + 4] = v[5];
      for (let k = 0; k < 3; k++) {
        sb[q + 20 + k] = v[3][k] * 127;
        b[q + 24 + k] = clamp(v[6][k]) * 255;
      }
      b[q + 27] = clamp(v[9] / 4) * 255;
      b[q + 28] = clamp(v[7]) * 255;
      b[q + 29] = clamp(v[8]) * 255;
      b[q + 31] = v[10];
    });
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, ab, gl.STATIC_DRAW);
    [
      [0, 3, gl.FLOAT, false, 0],
      [1, 3, gl.BYTE, true, 20],
      [2, 2, gl.FLOAT, false, 12],
      [3, 4, gl.UNSIGNED_BYTE, true, 24],
      [4, 4, gl.UNSIGNED_BYTE, true, 28],
    ].forEach(([l, n, t, z, o]) => {
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, n, t, z, 36, o);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(s.i), gl.STATIC_DRAW);
    const m = { vao, n: s.i.length, count: 0, data: null };
    if (inst) {
      m.data = new Float32Array(inst * 8);
      m.buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
      gl.bufferData(gl.ARRAY_BUFFER, m.data.byteLength, gl.DYNAMIC_DRAW);
      for (const [l, o] of [
        [5, 0],
        [6, 16],
      ]) {
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, o);
        gl.vertexAttribDivisor(l, 1);
      }
    }
    gl.bindVertexArray(null);
    s.v = s.i = null;
    return m;
  };
  K.copies = (m, n = m.count) => {
    m.count = n;
    gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.data, 0, n * 8);
  };
  const gv = gl.createVertexArray(),
    gb = gl.createBuffer(),
    gd = new Float32Array(8 * 3000),
    bare = gl.createVertexArray();
  gl.bindVertexArray(gv);
  gl.bindBuffer(gl.ARRAY_BUFFER, gb);
  gl.bufferData(gl.ARRAY_BUFFER, gd.byteLength, gl.DYNAMIC_DRAW);
  for (const l of [0, 1]) {
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, l * 16);
    gl.vertexAttribDivisor(l, 1);
  }
  gl.bindVertexArray(null);
  const one = M4.id(),
    items = (P, list, only) => {
      for (const it of list) {
        if (!it || it.hide || (only && !only(it))) continue;
        gl.uniformMatrix4fv(P.u.model, false, it.m || one);
        gl.bindVertexArray(it.mesh.vao);
        if (P === A) gl.uniform1f(P.u.glass, it.glass || 0);
        if (it.mesh.data) {
          if (it.mesh.count) gl.drawElementsInstanced(gl.TRIANGLES, it.mesh.n, gl.UNSIGNED_INT, 0, it.mesh.count);
        } else {
          gl.vertexAttrib4f(5, 0, 0, 0, 1);
          gl.vertexAttrib4f(6, 1, 1, 1, 1);
          gl.drawElements(gl.TRIANGLES, it.mesh.n, gl.UNSIGNED_INT, 0);
        }
      }
    };
  const own = (P, c) => {
    for (const k in c.own || {})
      if (P.u[k]) {
        const v = c.own[k];
        Array.isArray(v) ? gl['uniform' + v.length + 'f'](P.u[k], ...v) : gl.uniform1f(P.u[k], v);
      }
    if (P.u.time) gl.uniform1f(P.u.time, c.time || 0);
  };
  K.fit = () => {
    K.W = cv.clientWidth;
    K.H = cv.clientHeight;
    cv.width = K.W * K.best;
    cv.height = K.H * K.best;
  };
  // c: eye, to, f, near, far, ox, oy, items, glow, and the light. first: paint the backdrop too.
  K.draw = (c, first = true) => {
    const asp = K.W / K.H,
      view = M4.look(c.eye, c.to, c.up),
      pv = (K.pv = M4.mul(M4.lens(c.f, asp, c.near, c.far, c.ox || 0, c.oy || 0), view));
    let sh = one;
    const sd = V.unit(c.sunDir);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    if (c.shadeAt) {
      const { at, r } = c.shadeAt;
      sh = M4.mul(M4.flat(r, 0.1, r * 6), M4.look(V.add(at, V.mul(sd, r * 3)), at, Math.abs(sd[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0]));
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, SM, SM);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(S.p);
      own(S, c);
      gl.uniformMatrix4fv(S.u.pv, false, sh);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(2, 3);
      items(S, c.items, (i) => !i.glass && !i.noShade);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    if (first) {
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(B.p);
      own(B, c);
      gl.uniform1f(B.u.asp, asp);
      gl.uniform2f(B.u.mid, c.ox || 0, c.oy || 0);
      gl.bindVertexArray(bare);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST);
    }
    gl.useProgram(A.p);
    const u = A.u;
    own(A, c);
    gl.uniformMatrix4fv(u.pv, false, pv);
    gl.uniformMatrix4fv(u.shade, false, sh);
    gl.uniform1f(u.shadeOn, c.shadeAt ? 1 : 0);
    gl.uniform3fv(u.cam, c.eye);
    gl.uniform3fv(u.sunDir, sd);
    gl.uniform3fv(u.sunCol, c.sunCol);
    gl.uniform3fv(u.sky, c.sky);
    gl.uniform3fv(u.ground, c.ground);
    gl.uniform3fv(u.fog, c.fog || [0, 0, 0]);
    gl.uniform1f(u.haze, c.haze || 0);
    gl.uniform1f(u.seen, c.seen ?? 1);
    const lp = new Float32Array(16),
      lc = new Float32Array(12);
    (c.lamps || []).slice(0, 4).forEach((l, i) => {
      lp.set([...l.at, l.r], i * 4);
      lc.set(l.c, i * 3);
    });
    gl.uniform4fv(u.lampP, lp);
    gl.uniform3fv(u.lampC, lc);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(u.map, 0);
    if (u.skin) {
      gl.uniform1i(u.skin, 1);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, skin);
      gl.uniform1i(u.grain, 2);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, grain);
      gl.activeTexture(gl.TEXTURE0);
    }
    items(A, c.items, (i) => !i.glass);
    if (c.items.some((i) => i && i.glass && !i.hide)) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      for (const face of [gl.FRONT, gl.BACK]) {
        gl.cullFace(face);
        items(A, c.items, (i) => i.glass && (face === gl.BACK || !i.single));
      }
      gl.cullFace(gl.BACK);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    if (c.glow && c.glow.length) {
      let n = Math.min(3000, c.glow.length);
      for (let i = 0; i < n; i++) gd.set(c.glow[i], i * 8);
      gl.useProgram(G.p);
      gl.uniformMatrix4fv(G.u.pv, false, pv);
      gl.uniform2f(G.u.px, c.f / asp, c.f);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // lights add up, clouds cover
      gl.depthMask(false);
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(gv);
      gl.bindBuffer(gl.ARRAY_BUFFER, gb);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, gd, 0, n * 8);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    gl.bindVertexArray(null);
  };
  K.screen = (p, pv = K.pv) => {
    const q = M4.at(pv, p);
    return [((q[0] / q[3] + 1) * K.W) / 2, ((1 - q[1] / q[3]) * K.H) / 2, q[3]];
  };
  // runs only while the stage is on screen; a slower phone gets fewer pixels, not fewer frames
  K.wake = () => {};
  K.run = (stage, step, still, signal) => {
    let raf = 0,
      last = 0,
      seen = true,
      slow = 0,
      pace = 16,
      drop = null,
      capped = false,
      clock = 0;
    const tick = (n) => {
      raf = 0;
      const d = Math.min(60, n - (last || n));
      last = n;
      clock += still ? 0 : d / 1000;
      if (d > 0) pace += (d - pace) * 0.05;
      if (d > 24) slow++;
      else slow = Math.max(0, slow - 0.5);
      if (slow > 40 && !capped) {
        slow = 0;
        if (drop && pace > drop.pace * 0.88 && pace < 40) {
          // less detail didn't help, so the device itself is holding at 30, as phones do to save battery
          K.best = drop.from;
          capped = true;
          K.fit();
        } else if (K.best > 0.8) {
          drop = { pace, from: K.best };
          K.best = Math.max(0.8, K.best - 0.25);
          K.fit();
        }
      }
      // drawn after any change of detail, because changing it wipes the canvas
      const more = step(clock, d / 1000);
      if (seen && (!still || more)) K.wake();
      else last = 0;
    };
    K.wake = () => {
      if (seen) raf ||= requestAnimationFrame(tick);
    };
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      K.wake();
    });
    eye.observe(stage);
    signal.addEventListener('abort', () => {
      seen = false;
      eye.disconnect();
      cancelAnimationFrame(raf);
    });
    let w0 = innerWidth;
    addEventListener(
      'resize',
      () => {
        if (innerWidth !== w0 || !matchMedia('(pointer:coarse)').matches) {
          w0 = innerWidth;
          K.fit();
          K.wake();
        }
      },
      { signal },
    );
    cv.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        seen = false;
      },
      { signal },
    );
    cv.addEventListener('webglcontextrestored', () => location.reload(), { signal });
    K.fit();
    K.wake();
  };
  return K;
}
