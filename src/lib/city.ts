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
  air: [`in vec2 a; in vec4 i; uniform mat4 M; uniform vec3 uEye,uDir; uniform float uFast,uPx,uFlow; out vec2 u; out float k; void main(){ vec3 f=uDir, r=normalize(cross(f,vec3(0.,1.,0.))), up=cross(r,f);
       float z=fract(i.z-uFlow); k=smoothstep(1.,.75,z); vec3 p=uEye+f*(.7+z*24.)+r*i.x+up*i.y; vec4 c=M*vec4(p,1.), b=M*vec4(p+f*uFast*(2.+i.w*4.),1.); u=a; if(c.w<.1||b.w<.1){gl_Position=vec4(2.);return;}
       vec4 q=mix(c,b,a.x); vec2 v=normalize(b.xy/b.w-c.xy/c.w+1e-5); q.xy+=vec2(-v.y,v.x)*a.y*uPx*q.w*(1.+i.w*1.6); gl_Position=q; }`,
    `in vec2 u; in float k; uniform vec3 uCar; uniform float uFast; void main(){ float s=(1.-abs(u.y))*sin(u.x*3.14)*uFast*k; o=vec4(uCar*s,s); }`],
  /* checked tiles that fly together into hoops around the route */
  gate: [`in vec3 a,n; in vec4 i,j; uniform mat4 M; uniform vec3 uEye; uniform float uT; out float d,lit,sh; void main(){
       float k=smoothstep(34.,13.,distance(uEye.xz,i.xy)), g=i.z+uT*.3*j.w+(1.-k)*2.4, R=mix(7.+j.y*12.,2.2,k), tum=(1.-k)*9.*(j.y+.3), c=cos(g), s=sin(g);
       vec3 l=vec3(a.x*.52,(a.y-.5)*.09,a.z*.4); l.yz=mat2(cos(tum),sin(tum),-sin(tum),cos(tum))*l.yz; l*=smoothstep(.02,.35,k);
       vec2 q=vec2(c,s)*(R+l.y)+vec2(-s,c)*l.x; float z=j.z+l.z+(1.-k)*(j.y-.5)*16.; vec2 r=vec2(-sin(i.w),cos(i.w)), f=vec2(cos(i.w),sin(i.w));
       vec2 w=i.xy+r*q.x+f*z; lit=j.x; sh=n.z<-.5||n.z>.5?.82:(n.y<-.5?1.:.7); gl_Position=M*vec4(w.x,1.45+q.y,w.y,1.); d=gl_Position.w; }`,
    `in float d,lit,sh; uniform vec3 uSign,uPale; uniform float uNight; ${FOG} void main(){ vec3 c=mix(uPale,uSign,lit)*mix(sh,mix(sh,1.15,lit),uNight); o=vec4(haze(c,d),1.); }`],
  /* the finished picture, smeared away from the point we are flying toward */
  rush: [`in vec2 a; out vec2 p; void main(){ p=a*.5+.5; gl_Position=vec4(a,0.,1.); }`,
    `in vec2 p; uniform sampler2D uPic; uniform vec2 uTo; uniform float uFast; void main(){ vec2 v=(p-uTo)*uFast; float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))); vec3 c=vec3(0.); for(int k=0;k<TAPS;k++) c+=texture(uPic,p-v*(float(k)+j)/float(TAPS)).rgb; o=vec4(c/float(TAPS),1.); }`],
  /* wrap paper under the landed plate */
  paper: [`in vec2 a; uniform mat3 R; uniform vec4 uPos; out vec2 p; void main(){ p=a; vec3 q=R*vec3(a,0.)*uPos.z; gl_Position=vec4(q.x/uPos.w+uPos.x,q.y+uPos.y,0.,1.); }`,
    `in vec2 p; uniform vec3 uPale,uCheck; uniform float uFast,uDish; void main(){ vec2 q=floor(p*4.5); vec3 c=mix(uPale,uCheck,mod(q.x+q.y,2.)); c*=mix(vec3(1.),vec3(.74,.62,.55),smoothstep(uDish*1.3,uDish*.85,length(p-vec2(.03,-.06)))*uFast); o=vec4(c*uFast,uFast); }`],
  /* the plate: a turned ceramic bowl with the food raised out of its photo */
  dish: [`in vec3 a; uniform mat3 R; uniform vec4 uPos; uniform vec3 uCrop; uniform sampler2D uPic; out vec2 uv,p; out vec3 n; out float side;
     vec2 at(vec2 q){ return uCrop.xy+vec2(q.x,q.y)*uCrop.z; }
     float up(vec2 q){ float r=length(q); float l=dot(textureLod(uPic,at(q),4.2).rgb,vec3(.35,.5,.15)); return (.07+l*.2)*smoothstep(.9,.7,r)+.03*smoothstep(.86,.95,r); }
     void main(){ side=a.z; vec2 q=a.x*vec2(cos(a.y),sin(a.y)); vec3 v; p=q;
       if(side<.5){ float e=.035,h=up(q); v=vec3(q,h); n=normalize(vec3(h-up(q+vec2(e,0.)),h-up(q+vec2(0.,e)),e)); }
       else { float b=a.x; float dr=mix(1.,.46,b), hh=.03-.5*pow(b,.75); if(b>.999){ dr=0.; hh=-.44; } v=vec3(dr*cos(a.y),dr*sin(a.y),hh); n=normalize(vec3(cos(a.y),sin(a.y),b>.95?-4.:-.75)); p=vec2(b,a.y); }
       uv=at(q); n=R*n; v=R*v; float w=1.-v.z*.3; gl_Position=vec4((v.x*uPos.z/uPos.w+uPos.x*w),v.y*uPos.z+uPos.y*w,-v.z*.4*w,w); }`,
    `in vec2 uv,p; in vec3 n; in float side; uniform sampler2D uPic; uniform vec3 uSign; uniform float uNight,uFast; void main(){ vec3 N=normalize(n), L=normalize(vec3(-.35,.8,.55)); float l=max(0.,dot(N,L)), g=pow(max(0.,dot(N,normalize(L+vec3(0.,0.,1.)))),26.);
       float rim=pow(1.-abs(N.z),3.); vec3 c; if(side<.5){ c=texture(uPic,uv).rgb*(.6+.55*l)+vec3(1.,.93,.82)*g*.3; }
       else { c=mix(vec3(.99,.95,.89),uSign,step(.16,p.x)*step(p.x,.3)+step(.36,p.x)*step(p.x,.4)); c*=.5+.6*l; c+=g*.25; }
       c+=uSign*rim*(.25*uNight+uFast*.3); o=vec4(c,1.); }`],
  /* the pressure cone and the sparks it throws back */
  cone: [`in vec2 a; uniform mat3 R; uniform vec4 uPos; out vec2 u; out float w; void main(){ u=a; float r=mix(.5,2.5,pow(a.x,.8)), y=1.25-a.x*2.9; vec3 v=R*vec3(cos(a.y)*r,y,sin(a.y)*r*.8+.02); w=max(.05,1.-v.z*.3); gl_Position=vec4(v.x*uPos.z/uPos.w+uPos.x*w,v.y*uPos.z+uPos.y*w,.9*w,w); }`,
    `in vec2 u; in float w; uniform vec3 uSign,uCar; uniform float uFlow,uFast,uNight; float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float m=22.; return mix(mix(h(vec2(mod(i.x,m),i.y)),h(vec2(mod(i.x+1.,m),i.y)),f.x),mix(h(vec2(mod(i.x,m),i.y+1.)),h(vec2(mod(i.x+1.,m),i.y+1.)),f.x),f.y); }
     void main(){ float g=u.y/6.28318*22.; float s=ns(vec2(g,u.x*3.-uFlow*26.)); float a=smoothstep(.3,.95,s)*smoothstep(0.,.16,u.x)*pow(max(0.,1.-u.x),1.4); float front=smoothstep(.09,.0,abs(u.x-.2+.03*s)); a=clamp(a*.75+front*.85,0.,1.)*uFast; vec3 c=mix(uSign,vec3(1.,.84,.5),front*.8); o=vec4(c*a,a*mix(1.,.25,uNight)); }`],
  spark: [`in vec2 a; in vec4 i; uniform mat3 R; uniform vec4 uPos; uniform float uFlow,uFast,uPx; out vec2 u; void main(){ float t=fract(i.y+uFlow*(5.+i.z*5.)); u=vec2(a.x,a.y); float c=cos(i.x),s=sin(i.x); 
       vec4 q[2]; for(int k=0;k<2;k++){ float y=.3+s*.5-(t+float(k)*(.05+.16*uFast))*3.; vec3 v=R*vec3(c*(1.+t*.45),y,-.05+(i.w-.5)*(.3+t)); float w=max(.12,1.-v.z*.3); q[k]=vec4(v.x*uPos.z/uPos.w+uPos.x*w,v.y*uPos.z+uPos.y*w,.95*w,w); }
       vec4 g=mix(q[0],q[1],a.x); vec2 d=q[1].xy/q[1].w-q[0].xy/q[0].w; d.x*=uPos.w; d=normalize(d+1e-5); g.xy+=vec2(-d.y/uPos.w,d.x)*a.y*uPos.z*(.008+.022*i.z)*(1.-t)*1.4; u.x=a.x; gl_Position=g; if(t>.9) gl_Position=vec4(2.,2.,2.,1.); }`,
    `in vec2 u; uniform vec3 uSign; uniform float uFast,uNight; void main(){ float a=(1.-abs(u.y))*(1.-u.x)*min(1.,uFast*1.6); o=vec4(mix(uSign,vec3(1.,.86,.55),1.-u.x)*a,a*mix(1.,.2,uNight)); }`],
} as const

export type Look = { sky: V3; glow: V3; land: V3; wet: V3; check: V3; road: V3; car: V3; wall: V3; sign: V3; pale: V3; paper: V3; square: V3; night: boolean }
const hex = (h: string): V3 => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255) as V3
export const looks: Record<'light' | 'dark', Look> = {
  light: { sky: hex('#fafaf8'), glow: hex('#ffd9c2'), land: hex('#efe9de'), wet: hex('#bcdadf'), check: hex('#ff8a5c'), road: hex('#ffffff'), car: hex('#ff6b35'), wall: hex('#fbf7f0'), sign: hex('#ff6b35'), pale: hex('#fff7ed'), paper: hex('#fff7ed'), square: hex('#ffc9ad'), night: false },
  dark: { sky: hex('#141110'), glow: hex('#54260f'), land: hex('#1b1512'), wet: hex('#0c1a1f'), check: hex('#a3431d'), road: hex('#5a3a22'), car: hex('#ffd59a'), wall: hex('#2f2620'), sign: hex('#ff7a3d'), pale: hex('#4a3527'), paper: hex('#2f2620'), square: hex('#54301e'), night: true },
}

export type Pose = { eye: V3; at: V3; roll: number; fov: number }
/** What the plate and the air around it are doing in one frame. `x`, `y` and `size` are in clip space. */
export type Scene = { p: number; v: number; look: Look; t: number; sx: number; sy: number; rush: number; flow: number; boom: number; at: [number, number]; plate: { x: number; y: number; size: number; tilt: number; bank: number; roll: number; spin: number; paper: number; turn: number; wide: number } }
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
  const prog = Object.fromEntries(Object.entries(SH).map(([k, [v, f]]) => [k, program(v, f.replaceAll('TAPS', small ? '8' : '12'))])) as Record<keyof typeof SH, ReturnType<typeof program>>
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
  const air = mesh(prog.air.p, [{ data: quad, parts: [['a', 2]] }, { data: Array.from({ length: small ? 90 : 210 }, () => { const t = rand() * 6.28, r = 0.9 + rand() * 4; return [Math.cos(t) * r * 1.5, Math.sin(t) * r * 0.8 + 0.5, rand(), rand()] }).flat(), parts: [['i', 4]], each: true }])

  const lathe = (rows: number, cols: number, from: number, z?: number) => { const q: number[] = [], v = (i: number, k: number) => { q.push(from + ((1 - from) * i) / rows, (k / cols) * Math.PI * 2); if (z !== undefined) q.push(z) }; for (let i = 0; i < rows; i++) for (let k = 0; k < cols; k++) { v(i, k); v(i + 1, k); v(i + 1, k + 1); v(i, k); v(i + 1, k + 1); v(i, k + 1) } return q }
  const dish = mesh(prog.dish.p, [{ data: [...lathe(small ? 36 : 52, small ? 84 : 120, 0, 0), ...lathe(24, 84, 0, 1)], parts: [['a', 3]] }])
  const cone = mesh(prog.cone.p, [{ data: lathe(14, 64, 0), parts: [['a', 2]] }])
  const paper = mesh(prog.paper.p, [{ data: [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], parts: [['a', 2]] }])
  const screen = mesh(prog.rush.p, [{ data: [-1, -1, 3, -1, -1, 3], parts: [['a', 2]] }])
  const spark = mesh(prog.spark.p, [{ data: quad, parts: [['a', 2]] }, { data: Array.from({ length: small ? 70 : 130 }, () => [rand() * 6.28, rand(), rand(), rand()]).flat(), parts: [['i', 4]], each: true }])

  /* ---- rivers and lakes, painted once into a texture ---- */
  const box = [-160, -260, 340, 460], tw = small ? 1024 : 1700, th = Math.round((tw * box[3]) / box[2]), pic = document.createElement('canvas')
  pic.width = tw; pic.height = th
  const c2 = pic.getContext('2d')!; c2.fillStyle = '#000'; c2.fillRect(0, 0, tw, th); c2.fillStyle = '#fff'
  for (const w of data.water) { c2.beginPath(); for (let k = 0; k < w.length; k += 2) c2.lineTo(((w[k] / 100 - box[0]) / box[2]) * tw, ((w[k + 1] / 100 - box[1]) / box[3]) * th); c2.fill() }
  const water = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, water); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); gl.generateMipmap(gl.TEXTURE_2D)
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
    return { eye: [mix(high[0], eye[0], dive), h, mix(high[2], eye[2], dive)], at: mix3(look, ahead, dive), roll: Math.max(-0.42, Math.min(0.42, turn * 0.012)) * dive * (1 - ease(0.8, 0.95, p)), fov: mix(0.86, 1.12, dive) }
  }

  /* ---- hoops: one at each stop, a few at the start and a long tunnel before the airport ---- */
  const stopAt = (k: number) => miles[Math.round((k / (stops.length - 1)) * steps)], gates = [1, 2, 3, 4, 5, 6, 7].map(stopAt)
  const hoops = [...gates, ...[0, 1, 2, 3].map((k) => 5 + k * 1.7), ...Array.from({ length: small ? 14 : 20 }, (_, k) => mix(gates[5], gates[6], 0.3) + k * 1.35)], tiles: number[] = []
  hoops.forEach((s, g) => { const [x, z] = go(s), [x1, z1] = go(s + 0.6), [x0, z0] = go(s - 0.6), yaw = Math.atan2(z1 - z0, x1 - x0), n = 24; for (let row = 0; row < 2; row++) for (let k = 0; k < n; k++) tiles.push(x, z, (k / n) * Math.PI * 2, yaw, (k + row) % 2, rand(), (row - 0.5) * 0.42, g % 2 ? 1 : -1) })
  const gate = mesh(prog.gate.p, [{ data: cube, parts: [['a', 3], ['n', 3]] }, { data: tiles, parts: [['i', 4], ['j', 4]], each: true }])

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
  /* an off-screen picture for the speed blur, made only when the plate really moves */
  let buf: { draw: WebGLFramebuffer; read: WebGLFramebuffer; pic: WebGLTexture; w: number; h: number; parts: WebGLRenderbuffer[] } | null = null
  const drop = () => { if (!buf) return; gl.deleteFramebuffer(buf.draw); gl.deleteFramebuffer(buf.read); gl.deleteTexture(buf.pic); buf.parts.forEach((r) => gl.deleteRenderbuffer(r)); buf = null }
  const buffer = () => {
    if (buf && buf.w === W && buf.h === H) return buf
    drop()
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) as number), draw = gl.createFramebuffer()!, read = gl.createFramebuffer()!, t = gl.createTexture()!
    const parts = ([[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]] as const).map(([kind, slot]) => { const r = gl.createRenderbuffer()!; gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, kind, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, draw); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, slot, gl.RENDERBUFFER, r); return r })
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H)
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    gl.bindFramebuffer(gl.FRAMEBUFFER, read); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    return (buf = { draw, read, pic: t, w: W, h: H, parts })
  }
  let food: WebGLTexture | null = null, crop: V3 = [0.5, 0.5, 0.5]

  const paint = (m: Float32Array, prev: Float32Array, c: Pose, q: Scene, ringR: number, ringA: number, from: [number, number]) => {
    const { look, t, rush } = q, smear = rush > 0.04 ? buffer() : null
    gl.bindFramebuffer(gl.FRAMEBUFFER, smear ? smear.draw : null); gl.bindTexture(gl.TEXTURE_2D, water)
    gl.viewport(0, 0, W, H); gl.clearColor(...look.sky, 1); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    const near = 1 - ease(5, 40, c.eye[1]), haze = mix3(look.sky, look.glow, near), px = Math.tan(c.fov / 2) / H, fog = 1 / Math.max(34, c.eye[1] * 4.6)
    const use = (k: keyof typeof prog) => {
      const { p, u } = prog[k]; gl.useProgram(p); gl.uniformMatrix4fv(u('M'), false, m)
      gl.uniform3f(u('uSky'), ...look.sky); gl.uniform3f(u('uHaze'), ...haze); gl.uniform1f(u('uMin'), H / (near > 0.5 ? 620 : 330)); gl.uniform1f(u('uFog'), fog); gl.uniform3f(u('uRing'), ringR, ringA, 0); gl.uniform2f(u('uFrom'), ...from); gl.uniform1f(u('uT'), t); gl.uniform1f(u('uNight'), look.night ? 1 : 0)
      gl.uniform3f(u('uSign'), ...look.sign); gl.uniform3f(u('uCar'), ...look.car); gl.uniform1f(u('uPx'), px); gl.uniform1f(u('uFlow'), q.flow); gl.uniform1f(u('uFast'), rush); gl.uniform3f(u('uEye'), ...c.eye); gl.uniform3f(u('uPale'), ...look.pale); return u
    }
    const f0 = unit([c.at[0] - c.eye[0], 0, c.at[2] - c.eye[2]]), hx = c.eye[0] + f0[0] * 1e4, hz = c.eye[2] + f0[2] * 1e4, hw = m[3] * hx + m[7] * c.eye[1] + m[11] * hz + m[15]
    const vx = (m[0] * hx + m[4] * c.eye[1] + m[8] * hz + m[12]) / hw, vy = (m[1] * hx + m[5] * c.eye[1] + m[9] * hz + m[13]) / hw
    gl.disable(gl.DEPTH_TEST); let u = use('sky'); gl.uniform1f(u('uHor'), vy); sky.draw(); gl.enable(gl.DEPTH_TEST)
    u = use('ground'); gl.uniform3f(u('uLand'), ...look.land); gl.uniform3f(u('uWet'), ...look.wet); gl.uniform3f(u('uCheck'), ...look.check); gl.uniform4f(u('uBox'), box[0], box[1], box[2], box[3]); ground.draw()
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2); if (c.eye[1] > 12) gl.disable(gl.DEPTH_TEST)
    u = use('road'); gl.uniform3f(u('uRoad'), ...look.road); gl.uniform1f(u('uGlow'), look.night ? 1 : 0.75); road.draw(); gl.disable(gl.POLYGON_OFFSET_FILL); gl.enable(gl.DEPTH_TEST)
    u = use('box'); gl.uniform3f(u('uWall'), ...look.wall); boxes.draw()
    if (c.eye[1] < 30) { use('gate'); gate.draw() }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false)
    u = use('glow'); gl.uniformMatrix4fv(u('P'), false, prev); gl.uniform2f(u('uView'), W / 2, H / 2); gl.uniform1f(u('uSize'), H / 9); glow.draw()
    if (rush > 0.02) { u = use('air'); gl.uniform3f(u('uDir'), ...f0); air.draw() }
    gl.disable(gl.BLEND)
    if (smear) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, smear.draw); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, smear.read); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.DEPTH_TEST); gl.bindTexture(gl.TEXTURE_2D, smear.pic); u = use('rush'); gl.uniform2f(u('uTo'), vx / 2 + 0.5, vy / 2 + 0.5); gl.uniform1f(u('uFast'), rush * rush * 0.17); screen.draw()
    }
    const d = q.plate
    if (food && d.size > 0) {
      const mul = (a: number[], b: number[]) => [0, 1, 2].flatMap((col) => [0, 1, 2].map((row) => a[row] * b[col * 3] + a[3 + row] * b[col * 3 + 1] + a[6 + row] * b[col * 3 + 2]))
      const rz = (g: number) => [Math.cos(g), Math.sin(g), 0, -Math.sin(g), Math.cos(g), 0, 0, 0, 1], rx = (g: number) => [1, 0, 0, 0, Math.cos(g), Math.sin(g), 0, -Math.sin(g), Math.cos(g)], ry = (g: number) => [Math.cos(g), 0, -Math.sin(g), 0, 1, 0, Math.sin(g), 0, Math.cos(g)]
      const body = mul(rz(d.bank), rx(-d.tilt)), spun = mul(mul(body, ry(d.roll)), rz(d.spin)), place = (w: typeof u, r: number[], size = d.size) => { gl.uniformMatrix3fv(w('R'), false, r); gl.uniform4f(w('uPos'), d.x, d.y, size, W / H) }
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT)
      if (d.paper > 0.01) { gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); u = use('paper'); place(u, rz(d.turn), d.wide); gl.uniform1f(u('uFast'), d.paper); gl.uniform1f(u('uDish'), d.size / d.wide); gl.uniform3f(u('uPale'), ...look.paper); gl.uniform3f(u('uCheck'), ...look.square); paper.draw(); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST) }
      gl.bindTexture(gl.TEXTURE_2D, food); u = use('dish'); place(u, spun); gl.uniform3f(u('uCrop'), ...crop); dish.draw()
      if (rush > 0.02) { gl.enable(gl.BLEND); gl.depthMask(false); u = use('spark'); place(u, body); spark.draw(); u = use('cone'); place(u, body); cone.draw(); gl.disable(gl.BLEND); gl.depthMask(true) }
    }
  }
  return {
    signs, total, travelled, pose,
    /** Index into LEGS for the current progress */
    leg: (p: number) => { const [x, z] = go(travelled(p)); let best = 1e9, k = 0; LEG_AT.forEach((s, i) => { const l = Math.hypot(stops[s][0] - x, stops[s][1] - z); if (l < best) { best = l; k = i } }); return k },
    size: (w: number, h: number) => { W = canvas.width = w; H = canvas.height = h },
    gates,
    /** Point on the map after `d` units of the route */
    spot: go,
    /** Gives the plate its photo: `cx`, `cy` and `r` mark the plate inside a picture that must allow cross-origin use */
    serve: (img: HTMLImageElement, cx: number, cy: number, r: number) => {
      food = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, food); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); crop = [cx, 1 - cy, r]
    },
    served: () => !!food,
    /** Draws one frame. `v` is progress per second and sets the length of the light streaks. Returns the camera matrix. */
    frame: (q: Scene) => {
      const { p, v, sx, sy } = q, asp = W / H, wide = (c: Pose): Pose => ({ ...c, fov: c.fov + q.rush * 0.34 }), c = wide(pose(p, asp)), back = Math.max(-0.02, Math.min(0.02, v * 0.034)), o = wide(pose(p - back, asp))
      const m = camera(c.eye, c.at, c.roll, c.fov, asp, sx, sy), prev = camera(o.eye, o.at, o.roll, o.fov, asp, sx, sy)
      const out = ease(0.1, 0.36, p), amp = Math.sin(Math.min(1, out) * Math.PI) ** 0.6 || 0, hit = q.boom < 1.3 ? (1 - q.boom / 1.3) ** 0.8 * 1.25 : 0
      if (hit > amp) paint(m, prev, c, q, 1 + q.boom * 34, hit, q.at); else paint(m, prev, c, q, out * 230, amp, go(0))
      return m
    },
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  }
}
export type City = NonNullable<ReturnType<typeof createCity>>
