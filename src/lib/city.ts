import type { Dhaka } from './dhaka'

/**
 * The flight over Dhaka, in plain WebGL2.
 * One unit is 100 metres: x runs east, y up, z south. Every orange building is a real place from the data;
 * the pale blocks between them are filler placed along the real streets.
 */
type V3 = [number, number, number]
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
export const ease = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const rng = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

/** Combined view and projection, column major. `sx`, `sy` slide the picture to leave room for text. */
function camera(eye: V3, at: V3, roll: number, fov: number, aspect: number, sx: number, sy: number) {
  const f = unit(sub(at, eye)), r0 = unit(cross(f, [0, 1, 0])), u0 = cross(r0, f), c = Math.cos(roll), s = Math.sin(roll)
  const r: V3 = [r0[0] * c + u0[0] * s, r0[1] * c + u0[1] * s, r0[2] * c + u0[2] * s], u: V3 = [u0[0] * c - r0[0] * s, u0[1] * c - r0[1] * s, u0[2] * c - r0[2] * s]
  const g = 1 / Math.tan(fov / 2), n = 0.08, far = 700, A = (far + n) / (n - far), B = (2 * far * n) / (n - far), m = new Float32Array(16)
  const row = (i: number, x: V3, w: number) => { m[i] = x[0]; m[4 + i] = x[1]; m[8 + i] = x[2]; m[12 + i] = w }
  const rx = -dot(r, eye), ux = -dot(u, eye), fx = -dot(f, eye), gx = g / aspect
  row(0, [r[0] * gx + f[0] * sx, r[1] * gx + f[1] * sx, r[2] * gx + f[2] * sx], rx * gx + fx * sx)
  row(1, [u[0] * g + f[0] * sy, u[1] * g + f[1] * sy, u[2] * g + f[2] * sy], ux * g + fx * sy)
  row(2, [-f[0] * A, -f[1] * A, -f[2] * A], -fx * A + B)
  row(3, f, fx)
  return m
}

const FOG = `uniform vec3 uHaze; uniform float uFog; vec3 haze(vec3 c, float d){ return mix(uHaze, c, exp(-pow(max(d,0.)*uFog, 1.6))); }`
const RING = `uniform vec3 uRing; uniform vec2 uFrom; float ring(vec2 p, float w){ float d=(length(p-uFrom)-uRing.x)/w; return exp(-d*d)*uRing.y; }`
const SH = {
  sky: [`in vec2 a; out vec2 p; void main(){ p=a; gl_Position=vec4(a,.9999,1.); }`, `in vec2 p; uniform vec3 uSky,uHaze; uniform float uHor; void main(){ float y=max(0.,p.y-uHor); o=vec4(mix(uSky,uHaze,exp(-y*y*7.)),1.); }`],
  ground: [`in vec2 a; uniform mat4 M; out vec2 p; out float d; void main(){ p=a; gl_Position=M*vec4(a.x,0.,a.y,1.); d=gl_Position.w; }`,
    `in vec2 p; in float d; uniform sampler2D uWater; uniform vec3 uLand,uWet,uCheck; uniform vec4 uBox; ${FOG}${RING}
     void main(){ float w=texture(uWater,(p-uBox.xy)/uBox.zw).r; vec3 c=mix(uLand,uWet,w);
       vec2 q=floor(p/2.2); float k=mod(q.x+q.y,2.); c=mix(c,uCheck,k*clamp(ring(p,9.),0.,1.)*(1.-.6*w)); o=vec4(haze(c,d),1.); }`],
  road: [`in vec4 a; in vec2 b; uniform mat4 M; uniform float uPx; out float s,d,k; void main(){ vec4 c=M*vec4(a.x,0.,a.y,1.); float w=max(b.y, abs(c.w)*uPx); vec2 p=a.xy+a.zw*w; gl_Position=M*vec4(p.x,.012,p.y,1.); d=gl_Position.w; s=b.x; k=b.y; }`,
    `in float s,d,k; uniform vec3 uRoad,uCar; uniform float uT,uGlow; ${FOG} void main(){ float t=fract(s*.11-uT*(k>.17?.9:.45)); float car=smoothstep(.93,1.,t)*uGlow; o=vec4(haze(mix(uRoad,uCar,car),d),1.); }`],
  box: [`in vec3 a,n; in vec4 i,j; uniform mat4 M; ${RING} out vec3 q,m; out float d,lit,seed; out vec2 wd;
     void main(){ float hop=ring(i.xy,5.); float c=cos(j.w),s=sin(j.w); vec2 l=a.xz*i.zw; vec3 p=vec3(i.x+l.x*c-l.y*s, a.y*j.x*(1.+hop*1.6)+hop*1.5*step(.5,j.y)+hop*.25, i.y+l.x*s+l.y*c);
       q=vec3(a.x*i.z,a.y*j.x,a.z*i.w); m=n; lit=j.y; seed=j.z; wd=vec2(j.x,a.y); gl_Position=M*vec4(p,1.); d=gl_Position.w; }`,
    `in vec3 q,m; in float d,lit,seed; in vec2 wd; uniform vec3 uWall,uSign; uniform float uNight,uT; ${FOG}
     void main(){ float sh = m.y>.5 ? 1. : (abs(m.x)>.5 ? .8 : .9); vec3 c;
       if(uNight<.5){ vec3 b = lit>.5 ? uSign : mix(uWall, vec3(1.,.93,.86), step(.62,fract(seed*7.))*.75);
         float ao=m.y>.5?1.:mix(.86,1.,smoothstep(0.,.35,q.y)); c = b*mix(lit>.5?vec3(.72,.62,.6):vec3(.8,.73,.66), vec3(1.), (sh-.72)/.28*step(.5,m.y)+(1.-step(.5,m.y))*(sh-.72)/.28)*ao;
         if(m.y<.5 && lit<.5){ vec2 g=abs(m.x)>.5?q.zy:q.xy; vec2 f=fract(g/vec2(.1,.12)); float win=step(.3,f.x)*step(.4,f.y)*(1.-smoothstep(5.,16.,d)); c*=1.-.09*win; } }
       else { float top=m.y>.5?1.:0.; c = uWall*(sh*.8+.2); 
         vec2 g = abs(m.x)>.5 ? q.zy : q.xy; vec2 cell=floor(g/vec2(.085,.1)), f=fract(g/vec2(.085,.1)); float on=step(.28,f.x)*step(.34,f.y)*(1.-top);
         float h=fract(sin(dot(cell,vec2(12.9,78.2))+seed*91.)*43758.5); float near=1.-smoothstep(9.,26.,d);
         vec3 warm=vec3(1.,.72,.38);
         if(lit>.5){ c=mix(c,uSign*.5,.35); c+=uSign*on*step(.25,h)*near*1.1; c=mix(c,uSign,top*.95); c+=uSign*.32*(1.-near)*(1.-top); }
         else c+=warm*on*step(.8,h)*near*.55; }
       o=vec4(haze(c,d),1.); }`],
  glow: [`in vec2 a; in vec4 i; uniform mat4 M,P; uniform vec2 uView; uniform float uSize,uT,uMin; ${RING} out vec2 u; out float al,L;
     void main(){ float hop=ring(i.xy,5.); vec4 p=vec4(i.x,i.z+.12+hop*3.,i.y,1.); vec4 c=M*p,b=P*p; if(b.w<.3||c.w<.3){ gl_Position=vec4(2.,2.,2.,1.); return; }
       vec2 s=c.xy/c.w*uView, e=b.xy/b.w*uView, v=s-e; float l=min(length(v),uView.x*.9); vec2 t=l>.5?v/length(v):vec2(1.,0.), n=vec2(-t.y,t.x);
       float r=clamp(uSize*2.2/c.w,uMin,uSize*.16)*(1.+hop); vec2 x=s-t*l*(1.-a.x)*step(a.x,.5)+t*r*(a.x*2.-1.)+n*r*a.y; gl_Position=vec4(x/uView*c.w,c.z,c.w);
       u=vec2(a.x*(l+2.*r)-r,a.y*r); L=l; u/=r; L/=r; al=(.72+.28*sin(uT*2.+i.w*40.))*smoothstep(.3,3.,c.w)/(1.+l*.022); }`,
    `in vec2 u; in float al,L; uniform vec3 uSign; uniform float uNight; void main(){ float x=max(max(-u.x,u.x-L),0.); float r=length(vec2(x,u.y)); float g=smoothstep(1.,0.,r); float t=L>.01?clamp(u.x/L,.0,1.):1.;
       float k=al*mix(.12,1.,t*t); if(uNight>.5){ o=vec4(uSign*(g*g*1.1)*k+vec3(1.,.8,.55)*pow(g,7.)*k,0.); } else { float s=smoothstep(1.,.75,r)*k; o=vec4(uSign*s,s); } }`],
  air: [`in vec2 a; in vec4 i; uniform mat4 M; uniform vec3 uEye,uDir; uniform float uFast,uPx; out vec2 u; void main(){ vec3 f=uDir, r=normalize(cross(f,vec3(0.,1.,0.))), up=cross(r,f);
       vec3 p=uEye+f*(1.5+fract(i.z-uFast*0.)*16.)+r*i.x+up*i.y; vec4 c=M*vec4(p,1.), b=M*vec4(p+f*uFast*3.,1.); u=a; if(c.w<.1||b.w<.1){gl_Position=vec4(2.);return;}
       vec4 k=mix(c,b,a.x); vec2 v=normalize(b.xy/b.w-c.xy/c.w+1e-5); k.xy+=vec2(-v.y,v.x)*a.y*uPx*k.w*1.1; gl_Position=k; }`,
    `in vec2 u; uniform vec3 uCar; uniform float uFast; void main(){ float s=(1.-abs(u.y))*sin(u.x*3.14)*uFast*.8; o=vec4(uCar*s,s); }`],
} as const

export type Look = { sky: V3; glow: V3; land: V3; wet: V3; check: V3; road: V3; car: V3; wall: V3; sign: V3; night: boolean }
const hex = (h: string): V3 => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255) as V3
export const looks: Record<'light' | 'dark', Look> = {
  light: { sky: hex('#fafaf8'), glow: hex('#ffd9c2'), land: hex('#efe9de'), wet: hex('#bcdadf'), check: hex('#ff8a5c'), road: hex('#ffffff'), car: hex('#ff6b35'), wall: hex('#fbf7f0'), sign: hex('#ff6b35'), night: false },
  dark: { sky: hex('#141110'), glow: hex('#54260f'), land: hex('#1b1512'), wet: hex('#0c1a1f'), check: hex('#a3431d'), road: hex('#5a3a22'), car: hex('#ffd59a'), wall: hex('#2f2620'), sign: hex('#ff7a3d'), night: true },
}

export type Pose = { eye: V3; at: V3; roll: number; fov: number }
export type Sign = { name: string; x: number; y: number; z: number }
const STOPS = ['Islampur', 'Nazimuddin Road', 'Shahbagh', 'Karwan Bazar', 'Farmgate', 'Mohakhali', 'Banani', 'Airport', 'Uttara']
/** Names shown on screen for each stop, with the areas counted under it */
export const LEGS: [string, string[]][] = [['Old Dhaka', ['Islampur', 'Nazimuddin Road', 'Lakshmibazar', 'Bangshal', 'Chawkbazar', 'Lalbagh', 'Wari']], ['Shahbagh', ['Shahbagh', 'Dhaka University', 'Katabon']], ['Karwan Bazar', ['Karwan Bazar']], ['Farmgate', ['Farmgate', 'Tejgaon']], ['Mohakhali', ['Mohakhali']], ['Banani', ['Banani']], ['Airport', ['Airport', 'Nikunja', 'Khilkhet']], ['Uttara', ['Uttara']]]
const LEG_AT = [0, 2, 3, 4, 5, 6, 7, 8]

export function createCity(canvas: HTMLCanvasElement, data: Dhaka, small: boolean) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' })
  if (!gl) return null
  const rand = rng(7)
  const program = (vs: string, fs: string) => {
    const p = gl.createProgram()!
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, 'out vec4 o;' + fs]] as const) {
      const sh = gl.createShader(t)!; gl.shaderSource(sh, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? 'shader')
      gl.attachShader(p, sh)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link')
    const at = new Map<string, WebGLUniformLocation | null>()
    return { p, u: (n: string) => { if (!at.has(n)) at.set(n, gl.getUniformLocation(p, n)); return at.get(n)! } }
  }
  const prog = Object.fromEntries(Object.entries(SH).map(([k, [v, f]]) => [k, program(v, f)])) as Record<keyof typeof SH, ReturnType<typeof program>>
  const mesh = (p: WebGLProgram, sets: { data: number[]; parts: [string, number][]; each?: boolean }[]) => {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao)
    let count = 0, many = 0
    for (const { data: d, parts, each } of sets) {
      const stride = parts.reduce((n, x) => n + x[1], 0)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW)
      let off = 0
      for (const [name, size] of parts) { const l = gl.getAttribLocation(p, name); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, off * 4); if (each) gl.vertexAttribDivisor(l, 1) } off += size }
      if (each) many = d.length / stride; else count = d.length / stride
    }
    return { draw: () => { gl.bindVertexArray(vao); if (many) gl.drawArraysInstanced(gl.TRIANGLES, 0, count, many); else gl.drawArrays(gl.TRIANGLES, 0, count) } }
  }

  /* ---- geometry ---- */
  const E = 420
  const sky = mesh(prog.sky.p, [{ data: [-1, -1, 3, -1, -1, 3], parts: [['a', 2]] }])
  const ground = mesh(prog.ground.p, [{ data: [-E, -E, E, -E, E, E, -E, -E, E, E, -E, E], parts: [['a', 2]] }])
  const strip: number[] = [], filler: number[] = [], wide = [0, 0.11, 0.16, 0.24]
  let gap = 0
  for (const r of data.roads) {
    const w = wide[r[0]]; let run = rand() * 50
    for (let k = 1; k + 3 < r.length; k += 2) {
      const ax = r[k] / 100, ay = r[k + 1] / 100, bx = r[k + 2] / 100, by = r[k + 3] / 100, L = Math.hypot(bx - ax, by - ay)
      if (!L) continue
      const dx = (bx - ax) / L, dy = (by - ay) / L, e = w * 0.5, s1 = run + L
      const A = [ax - dx * e, ay - dy * e], B = [bx + dx * e, by + dy * e], v = (q: number[], s: number, o: number) => strip.push(q[0], q[1], -dy * o, dx * o, s, w)
      v(A, run, 1); v(A, run, -1); v(B, s1, 1); v(B, s1, 1); v(A, run, -1); v(B, s1, -1)
      for (gap -= L; gap < 0; gap += small ? 0.42 : 0.26) {
        const t = rand() * L, side = rand() < 0.5 ? -1 : 1, off = w + 0.22 + rand() * rand() * 3.2, a = 0.22 + rand() * 0.34, b = 0.22 + rand() * 0.34
        filler.push(ax + dx * t - dy * side * off, ay + dy * t + dx * side * off, a, b, 0.12 + rand() ** 3 * 0.95, 0, rand(), Math.atan2(dy, dx))
      }
      run = s1
    }
  }
  const road = mesh(prog.road.p, [{ data: strip, parts: [['a', 4], ['b', 2]] }])
  const homes: number[] = [], lights: number[] = []
  for (const p of data.places) { const h = 0.3 + rand() * 0.5, s = rand(); homes.push(p[1] / 100, p[2] / 100, 0.3 + rand() * 0.14, 0.3 + rand() * 0.14, h, 1, s, rand() * 1.5); lights.push(p[1] / 100, p[2] / 100, h, s) }
  // the lanes around each place are too small for the street data, so give every place a few neighbours
  for (const p of data.places) for (let k = 0; k < (small ? 2 : 3); k++) { const t = rand() * 6.28, r = 0.55 + rand() * 1.5; filler.push(p[1] / 100 + Math.cos(t) * r, p[2] / 100 + Math.sin(t) * r, 0.22 + rand() * 0.3, 0.22 + rand() * 0.3, 0.12 + rand() ** 2 * 0.7, 0, rand(), rand() * 1.5) }
  const cube: number[] = []
  const face = (n: V3, q: V3[]) => [0, 1, 2, 0, 2, 3].forEach((i) => cube.push(...q[i], ...n)), h = 0.5
  face([0, 1, 0], [[-h, 1, h], [h, 1, h], [h, 1, -h], [-h, 1, -h]]); face([0, 0, 1], [[-h, 0, h], [h, 0, h], [h, 1, h], [-h, 1, h]]); face([0, 0, -1], [[h, 0, -h], [-h, 0, -h], [-h, 1, -h], [h, 1, -h]])
  face([1, 0, 0], [[h, 0, h], [h, 0, -h], [h, 1, -h], [h, 1, h]]); face([-1, 0, 0], [[-h, 0, -h], [-h, 0, h], [-h, 1, h], [-h, 1, -h]])
  const boxes = mesh(prog.box.p, [{ data: cube, parts: [['a', 3], ['n', 3]] }, { data: [...homes, ...filler], parts: [['i', 4], ['j', 4]], each: true }])
  const quad = [0, -1, 1, -1, 1, 1, 0, -1, 1, 1, 0, 1]
  const glow = mesh(prog.glow.p, [{ data: quad, parts: [['a', 2]] }, { data: lights, parts: [['i', 4]], each: true }])
  const air = mesh(prog.air.p, [{ data: quad, parts: [['a', 2]] }, { data: Array.from({ length: small ? 60 : 130 }, () => { const t = rand() * 6.28, r = 1.3 + rand() * 4; return [Math.cos(t) * r * 1.5, Math.sin(t) * r * 0.8 + 0.5, rand(), rand()] }).flat(), parts: [['i', 4]], each: true }])

  /* ---- rivers and lakes, painted once into a texture ---- */
  const box = [-160, -260, 340, 460], tw = small ? 1024 : 1700, th = Math.round((tw * box[3]) / box[2]), pic = document.createElement('canvas')
  pic.width = tw; pic.height = th
  const c2 = pic.getContext('2d')!; c2.fillStyle = '#000'; c2.fillRect(0, 0, tw, th); c2.fillStyle = '#fff'
  for (const w of data.water) { c2.beginPath(); for (let k = 0; k < w.length; k += 2) c2.lineTo(((w[k] / 100 - box[0]) / box[2]) * tw, ((w[k + 1] / 100 - box[1]) / box[3]) * th); c2.fill() }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  /* ---- the route ---- */
  const stops = STOPS.map((n) => { const a = data.areas.find((q) => q[0] === n)!; return [a[1] / 100, a[2] / 100] })
  const at = (t: number): [number, number] => {
    const n = stops.length - 1, i = Math.min(n - 1, Math.max(0, Math.floor(t))), f = t - i, g = (k: number) => stops[Math.min(n, Math.max(0, k))]
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]
    return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3)) as [number, number]
  }
  const steps = 600, way = Array.from({ length: steps + 1 }, (_, i) => at((i / steps) * (stops.length - 1))), miles = [0]
  for (let i = 1; i <= steps; i++) miles.push(miles[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]))
  const total = miles[steps]
  /** Point on the route after `d` units, plus the straight run-out past either end */
  const go = (d: number): [number, number] => {
    if (d <= 0) return [way[0][0] - (way[1][0] - way[0][0]) * -d * 0, way[0][1]]
    if (d >= total) { const a = way[steps - 4], b = way[steps], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [b[0] + ((b[0] - a[0]) / l) * (d - total), b[1] + ((b[1] - a[1]) / l) * (d - total)] }
    let lo = 0, hi = steps
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (miles[m] < d) lo = m; else hi = m }
    const f = (d - miles[lo]) / (miles[hi] - miles[lo] || 1)
    return [mix(way[lo][0], way[hi][0], f), mix(way[lo][1], way[hi][1], f)]
  }
  const travelled = (p: number) => (total - 9) * Math.min(1, Math.max(0, (p - 0.24) / 0.6)) ** 1.25

  /** Camera for a progress value between 0 and 1 */
  const pose = (p: number, aspect: number): Pose => {
    const d = travelled(p), low = mix(1.75, 1.35, ease(0.3, 0.5, p)) + ease(0.82, 0.96, p) * 4.2
    const e = go(d), a = go(d + 7), b = go(d + 3), g = go(d + 14)
    const tall = Math.max(1, 1.25 / aspect), lift = 175 * Math.min(1.5, tall)
    const dive = 1 - (1 - ease(0.1, 0.3, p)) ** 1.6
    const high: V3 = [4 + p * 30, lift * 1.06, 92 * Math.min(1.35, tall) + 34], look: V3 = [2, 0, -6]
    const turn = (g[0] - a[0]) * (a[1] - e[1]) - (g[1] - a[1]) * (a[0] - e[0])
    const eye: V3 = [e[0], low, e[1]], ahead: V3 = [mix(a[0], b[0], 0.2), low - 1.15 - ease(0.84, 1, p) * 3, mix(a[1], b[1], 0.2)]
    const h = Math.exp(mix(Math.log(high[1]), Math.log(eye[1]), dive))
    return { eye: [mix(high[0], eye[0], dive), h, mix(high[2], eye[2], dive)], at: mix3(look, ahead, dive), roll: Math.max(-0.3, Math.min(0.3, turn * 0.008)) * dive * (1 - ease(0.8, 0.95, p)), fov: mix(0.86, 1.12, dive) }
  }

  /* ---- shop signs along the route ---- */
  const signs: Sign[] = []
  { const near = data.places.filter((q) => q[0].length < 26 && /^[\x20-\x7e]+$/.test(q[0])).map((q) => {
      const x = q[1] / 100, z = q[2] / 100; let best = 1e9, k = 0
      for (let i = 0; i <= steps; i += 3) { const l = (way[i][0] - x) ** 2 + (way[i][1] - z) ** 2; if (l < best) { best = l; k = i } }
      return { q, x, z, off: Math.sqrt(best), s: miles[k] }
    }).filter((n) => n.off > 0.5 && n.off < 9).sort((a, b) => a.s - b.s)
    const names = new Set<string>(); let last = -9
    for (const n of near) if (n.s - last > (small ? 2.2 : 1.35) && !names.has(n.q[0])) { names.add(n.q[0]); last = n.s; signs.push({ name: n.q[0], x: n.x, y: 1.15 + (signs.length % 3) * 0.34, z: n.z }) } }

  let W = 1, H = 1
  const paint = (m: Float32Array, prev: Float32Array, c: Pose, look: Look, t: number, fast: number, ringR: number, ringA: number, from: [number, number]) => {
    gl.viewport(0, 0, W, H); gl.clearColor(...look.sky, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND)
    const near = 1 - ease(5, 40, c.eye[1]), haze = mix3(look.sky, look.glow, near), px = Math.tan(c.fov / 2) / H, fog = 1 / Math.max(34, c.eye[1] * 4.6)
    const use = (k: keyof typeof prog) => {
      const { p, u } = prog[k]; gl.useProgram(p); gl.uniformMatrix4fv(u('M'), false, m)
      gl.uniform3f(u('uSky'), ...look.sky); gl.uniform3f(u('uHaze'), ...haze); gl.uniform1f(u('uMin'), H / (near > 0.5 ? 620 : 330)); gl.uniform1f(u('uFog'), fog); gl.uniform3f(u('uRing'), ringR, ringA, 0); gl.uniform2f(u('uFrom'), ...from); gl.uniform1f(u('uT'), t); gl.uniform1f(u('uNight'), look.night ? 1 : 0)
      gl.uniform3f(u('uSign'), ...look.sign); gl.uniform3f(u('uCar'), ...look.car); gl.uniform1f(u('uPx'), px); return u
    }
    const f0 = unit([c.at[0] - c.eye[0], 0, c.at[2] - c.eye[2]]), hx = c.eye[0] + f0[0] * 1e4, hz = c.eye[2] + f0[2] * 1e4, hw = m[3] * hx + m[7] * c.eye[1] + m[11] * hz + m[15]
    gl.disable(gl.DEPTH_TEST); let u = use('sky'); gl.uniform1f(u('uHor'), (m[1] * hx + m[5] * c.eye[1] + m[9] * hz + m[13]) / hw); sky.draw(); gl.enable(gl.DEPTH_TEST)
    u = use('ground'); gl.uniform3f(u('uLand'), ...look.land); gl.uniform3f(u('uWet'), ...look.wet); gl.uniform3f(u('uCheck'), ...look.check); gl.uniform4f(u('uBox'), box[0], box[1], box[2], box[3]); ground.draw()
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2); if (c.eye[1] > 12) gl.disable(gl.DEPTH_TEST)
    u = use('road'); gl.uniform3f(u('uRoad'), ...look.road); gl.uniform1f(u('uGlow'), look.night ? 1 : 0.75); road.draw(); gl.disable(gl.POLYGON_OFFSET_FILL); gl.enable(gl.DEPTH_TEST)
    u = use('box'); gl.uniform3f(u('uWall'), ...look.wall); boxes.draw()
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false)
    u = use('glow'); gl.uniformMatrix4fv(u('P'), false, prev); gl.uniform2f(u('uView'), W / 2, H / 2); gl.uniform1f(u('uSize'), H / 9); glow.draw()
    if (fast > 0.02) { u = use('air'); const f = unit(sub(c.at, c.eye)); gl.uniform3f(u('uEye'), ...c.eye); gl.uniform3f(u('uDir'), ...f); gl.uniform1f(u('uFast'), fast); air.draw() }
    gl.depthMask(true)
  }
  return {
    signs, total, travelled, pose,
    /** Index into LEGS for the current progress */
    leg: (p: number) => { const [x, z] = go(travelled(p)); let best = 1e9, k = 0; LEG_AT.forEach((s, i) => { const l = Math.hypot(stops[s][0] - x, stops[s][1] - z); if (l < best) { best = l; k = i } }); return k },
    size: (w: number, h: number) => { W = canvas.width = w; H = canvas.height = h },
    /** Draws one frame. `v` is progress per second and sets the length of the light streaks. Returns the camera matrix. */
    frame: (p: number, v: number, look: Look, t: number, sx: number, sy: number) => {
      const asp = W / H, c = pose(p, asp), back = Math.max(-0.02, Math.min(0.02, v * 0.034)), q = pose(p - back, asp)
      const m = camera(c.eye, c.at, c.roll, c.fov, asp, sx, sy), prev = camera(q.eye, q.at, q.roll, q.fov, asp, sx, sy)
      const out = ease(0.1, 0.36, p), r = out * 230, amp = Math.sin(Math.min(1, out) * Math.PI) ** 0.6
      paint(m, prev, c, look, t, Math.min(1, Math.abs(v) * 5) * ease(0.26, 0.34, p) * (1 - ease(0.84, 0.92, p)), r, amp || 0, go(0))
      return m
    },
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  }
}
export type City = NonNullable<ReturnType<typeof createCity>>
