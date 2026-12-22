// The folding air taxi in the "How I work" section, drawn with three.js.
// Built into aircraft.js with: npx esbuild src/aircraft.js --bundle --minify --format=iife --outfile=aircraft.js
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const section = document.getElementById('work'), stage = document.getElementById('stage'), canvas = document.getElementById('craft');
const panels = [...document.querySelectorAll('.panel')], steps = [...document.querySelectorAll('.steps button')];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, N = panels.length;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, smooth = v => v * v * (3 - 2 * v), TAU = Math.PI * 2;
const COBALT = 0x3d74f0;

let renderer = null;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { /* no WebGL: the still picture stays */ }

const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);

/* ---------- Materials ---------- */
const white = new THREE.MeshPhysicalMaterial({ color: 0xe9edf3, metalness: 0.15, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 });
const glass = new THREE.MeshPhysicalMaterial({ color: 0x0a1222, metalness: 0.6, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 });
const dark = new THREE.MeshStandardMaterial({ color: 0x1b2437, metalness: 0.7, roughness: 0.42 });
const metal = new THREE.MeshStandardMaterial({ color: 0xaab4c4, metalness: 1, roughness: 0.28 });
const accent = new THREE.MeshStandardMaterial({ color: COBALT, metalness: 0.35, roughness: 0.35, emissive: COBALT, emissiveIntensity: 0.12 });
const arm = white.clone();
const lamp = new THREE.MeshBasicMaterial({ color: 0xeaf2ff });
const disc = new THREE.MeshBasicMaterial({ color: 0xbfd2ff, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide });
const solids = [white, glass, dark, metal, accent, arm];

/* ---------- Shapes ---------- */
// The cabin is one smooth surface; every panel on it is a patch cut from the same surface.
function skin(theta, phi, out = 0) {
  const x = Math.cos(theta), s = Math.sin(theta), y = s * Math.cos(phi), z = s * Math.sin(phi);
  const rear = x < 0 ? x * x : 0, nose = x > 0 ? x * x : 0;
  const p = new THREE.Vector3(x * 1.42 - rear * 0.12, (y < 0 ? y * 0.5 : y * 0.7) * (1 - 0.2 * rear) + rear * 0.16 - nose * 0.1, z * 0.68 * (1 - 0.3 * rear - 0.08 * nose));
  return p.add(new THREE.Vector3(x * 0.5, y * 1.2, z * 1.2).normalize().multiplyScalar(out));
}
function patch(theta, phi, ht, hp, out, power = 2.6, rings = 26, seg = 112) {
  const pos = [], index = [], pw = v => Math.sign(v) * Math.abs(v) ** (2 / power);
  for (let r = 0; r <= rings; r++) for (let a = 0; a <= seg; a++) {
    const g = a / seg * TAU, k = r / rings, p = skin(theta + pw(Math.cos(g)) * ht * k, phi + pw(Math.sin(g)) * hp * k, out);
    pos.push(p.x, p.y, p.z);
  }
  for (let r = 0; r < rings; r++) for (let a = 0; a < seg; a++) { const i = r * (seg + 1) + a, j = i + seg + 1; index.push(i, j, i + 1, i + 1, j, j + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(index); geo.computeVertexNormals();
  const nrm = geo.attributes.normal, P = geo.attributes.position; let dot = 0;
  for (let i = 0; i < P.count; i += 37) dot += nrm.getX(i) * P.getX(i) + nrm.getY(i) * P.getY(i) + nrm.getZ(i) * P.getZ(i);
  if (dot < 0) { geo.index.array.forEach((_, i, arr) => { if (i % 3 === 0) { const q = arr[i + 1]; arr[i + 1] = arr[i + 2]; arr[i + 2] = q; } }); geo.computeVertexNormals(); }
  return geo;
}
function hull() {
  const geo = new THREE.SphereGeometry(1, 128, 96), P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(P, i).normalize(), th = Math.acos(clamp(v.x, -1, 1)), p = skin(th, Math.atan2(v.z, v.y)); P.setXYZ(i, p.x, p.y, p.z);
  }
  geo.computeVertexNormals(); return geo;
}
const tube = (pts, r, seg = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 12);
const add = (group, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); group.add(m); return m; };

/* ---------- The aircraft ---------- */
const craft = new THREE.Group(), cabin = new THREE.Group(), canopy = new THREE.Group(), base = new THREE.Group(), power = new THREE.Group();
craft.add(cabin, canopy, base, power);
add(cabin, hull(), white);
add(cabin, patch(0.98, 0, 0.66, 1.02, 0.006), dark);
for (const s of [1, -1]) {
  add(cabin, patch(2.06, s * 1.02, 0.3, 0.27, 0.007, 3), glass);
  add(cabin, patch(1.6, s * 1.86, 0.98, 0.035, 0.008, 5, 8), accent);
  add(cabin, patch(0.42, s * 1.72, 0.045, 0.42, 0.012, 3, 8), lamp);
}
add(cabin, patch(2.86, Math.PI, 0.1, 0.9, 0.01, 3, 8), accent);
add(canopy, patch(0.98, 0, 0.625, 0.975, 0.02), glass);
add(base, mergeGeometries([1, -1].flatMap(s => [
  tube([[-1.15, -0.72, s * 0.52], [-0.95, -0.82, s * 0.52], [0, -0.84, s * 0.52], [0.95, -0.82, s * 0.52], [1.25, -0.68, s * 0.52]], 0.034),
  tube([[-0.55, -0.3, s * 0.28], [-0.6, -0.6, s * 0.46], [-0.62, -0.83, s * 0.52]], 0.03, 16), tube([[0.55, -0.34, s * 0.28], [0.6, -0.6, s * 0.46], [0.62, -0.83, s * 0.52]], 0.03, 16)])), metal);
add(power, new RoundedBoxGeometry(1.25, 0.17, 0.62, 5, 0.06), dark, 0, -0.33, 0);
for (let i = 0; i < 6; i++) add(power, new RoundedBoxGeometry(0.15, 0.06, 0.5, 3, 0.02), i === 5 ? accent : metal, -0.47 + i * 0.188, -0.235, 0);

const profile = []; // cross-section of a duct, turned into a ring
for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, c = Math.cos(a), s = Math.sin(a); profile.push(new THREE.Vector2(0.585 + c * 0.04 * (1 + 0.35 * s), s * 0.125)); }
const ring = new THREE.LatheGeometry(profile, 96), trimRing = new THREE.TorusGeometry(0.551, 0.008, 8, 96).rotateX(Math.PI / 2);
const blade = new THREE.BoxGeometry(0.46, 0.012, 0.105, 14, 1, 3); { // twist and taper
  const P = blade.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i) + 0.23, k = x / 0.46, w = 1 - 0.42 * k * k, g = 0.62 - 0.44 * k, y = P.getY(i), z = P.getZ(i) * w; P.setXYZ(i, x + 0.06, y * Math.cos(g) - z * Math.sin(g), y * Math.sin(g) + z * Math.cos(g)); }
  blade.computeVertexNormals(); }
const blades = mergeGeometries([0, 1, 2, 3, 4].map(i => blade.clone().rotateY(i / 5 * TAU)));
const hub = mergeGeometries([new THREE.CylinderGeometry(0.075, 0.09, 0.13, 32), new THREE.SphereGeometry(0.075, 24, 12, 0, TAU, 0, Math.PI / 2).translate(0, 0.065, 0)].map(g => g.toNonIndexed()));
const struts = mergeGeometries([0, 1, 2].map(i => new THREE.BoxGeometry(0.52, 0.022, 0.045).translate(0.3, -0.07, 0).rotateY(i / 3 * TAU + 0.3)));

const arms = [];
for (const fx of [1, -1]) for (const s of [1, -1]) {
  const pivot = new THREE.Group(), fan = new THREE.Group(), rotor = new THREE.Group();
  const hx = fx > 0 ? 0.62 : -0.66, hz = s * (fx > 0 ? 0.5 : 0.47); pivot.position.set(hx, 0.22, hz);
  add(pivot, new THREE.CylinderGeometry(0.072, 0.072, 0.34, 32).rotateZ(Math.PI / 2), accent);
  const bar = new THREE.CapsuleGeometry(0.075, 0.27, 8, 24).rotateX(Math.PI / 2); bar.scale(1.75, 0.62, 1); add(pivot, bar, arm, fx * 0.07, 0.02, s * 0.18);
  fan.position.set(fx * 0.32, 0.04, s * 0.95); pivot.add(fan);
  add(fan, ring, arm); add(fan, trimRing, accent, 0, 0.085, 0); add(fan, struts, dark); add(rotor, blades, dark); add(rotor, hub, metal); add(rotor, new THREE.CircleGeometry(0.53, 48).rotateX(-Math.PI / 2), disc, 0, 0.02, 0);
  fan.add(rotor); craft.add(pivot); arms.push({ pivot, fan, rotor, s, fx, home: pivot.position.clone() });
}
scene.add(craft);

/* ---------- X-ray copy, shown on one side of the scan ---------- */
const cut = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 99), rest = new THREE.Plane(new THREE.Vector3(1, 0, 0), 99);
const wire = new THREE.LineBasicMaterial({ color: 0x6f9bff, transparent: true, opacity: 0.5, clippingPlanes: [rest], depthWrite: false });
const xray = new THREE.Group(); scene.add(xray);
const lines = (geo, deg) => new THREE.EdgesGeometry(geo, deg);
{
  const shape = new THREE.SphereGeometry(1, 40, 26), P = shape.attributes.position;
  for (let i = 0; i < P.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(P, i).normalize(), p = skin(Math.acos(clamp(v.x, -1, 1)), Math.atan2(v.z, v.y)); P.setXYZ(i, p.x, p.y, p.z); }
  xray.add(new THREE.LineSegments(new THREE.WireframeGeometry(shape), wire));
  const ringLow = new THREE.WireframeGeometry(new THREE.LatheGeometry(profile.filter((_, i) => i % 5 === 0), 40));
  for (const a of arms) for (const g of [ringLow, lines(blades, 25)]) { const l = new THREE.LineSegments(g, wire); l.position.copy(a.home).add(a.fan.position); xray.add(l); }
  for (const m of [...power.children, ...base.children]) { const l = new THREE.LineSegments(lines(m.geometry, 30), wire); l.position.copy(m.position); xray.add(l); }
}
const beam = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.1).rotateY(Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { k: { value: 0 } },
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 v;uniform float k;void main(){vec2 e=min(v,1.-v);float line=smoothstep(.012,.0,min(e.x*1.7,e.y));gl_FragColor=vec4(.42,.62,1.,(line*.9+.07)*k);}' }));
scene.add(beam);

/* ---------- 100 sheets ---------- */
const paper = document.createElement('canvas'); paper.width = 128; paper.height = 180; {
  const g = paper.getContext('2d'); g.fillStyle = '#f4f6fa'; g.fillRect(0, 0, 128, 180); g.fillStyle = '#18233c'; g.fillRect(18, 20, 58, 9);
  g.fillStyle = '#9aa5ba'; for (let i = 0; i < 13; i++) g.fillRect(18, 44 + i * 9, i % 5 === 4 ? 50 : 92, 3); }
const paperMap = new THREE.CanvasTexture(paper); paperMap.colorSpace = THREE.SRGBColorSpace; paperMap.anisotropy = 4;
const sheetMat = new THREE.MeshBasicMaterial({ map: paperMap, side: THREE.DoubleSide, transparent: true });
const sheets = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.34, 0.48), sheetMat, 100), dummy = new THREE.Object3D(); sheets.frustumCulled = false; scene.add(sheets);
const rnd = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/* ---------- Headwind ---------- */
const WIND = 150, windMat = new THREE.MeshBasicMaterial({ color: 0x8fb0ff, transparent: true, opacity: 0, depthWrite: false });
const wind = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.006, 0.006), windMat, WIND); wind.frustumCulled = false; scene.add(wind);

/* ---------- Fleet: copies that share the same shapes ---------- */
const fleet = new THREE.Group(), // right, up and away, as seen from the last camera position
  spots = [[-2.1, 0.15, 3.4], [2.4, 0.1, 3.9], [0.3, 0.55, 6.6], [-3.0, 0.45, 8.6], [3.4, 0.4, 9.2], [1.1, 0.75, 12], [-1.6, 0.8, 14.5]].map(([x, y, z]) => [Math.sin(0.52) * x - Math.cos(0.52) * z, y, -Math.cos(0.52) * x - Math.sin(0.52) * z]);
const copies = spots.map(p => { const g = craft.clone(true); g.position.set(...p); fleet.add(g); const spin = []; g.traverse(o => { if (o.isMesh && o.geometry === blades) spin.push(o.parent); }); return { g, spin, p }; });
scene.add(fleet);

/* ---------- Light ---------- */
const floor = new THREE.Mesh(new THREE.CircleGeometry(7, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 1 } },
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 v;uniform float k;void main(){float d=length(v-.5)*2.;float a=pow(max(0.,1.-d),2.2)*.5;float s=smoothstep(.0,.34,length((v-.5)*vec2(1.,1.35)));gl_FragColor=vec4(.24,.38,.72,a*mix(.25,1.,s)*k);}' }));
floor.position.y = -0.92; scene.add(floor);
const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(3, 6, 4); const rim = new THREE.DirectionalLight(0x6f9bff, 2.6); rim.position.set(-5, 2.5, -5); scene.add(key, rim);
function studio() { // softboxes, seen only as reflections
  const s = new THREE.Scene(); s.background = new THREE.Color(0x0a1120);
  const box = (w, h, x, y, z, color, power) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(9, 3.2, 0, 7, 0, 0xffffff, 5); box(3, 5, 8, 2, 5, 0xffffff, 3.2); box(8, 1.1, 1, 1.5, 9, 0xdfe9ff, 3.4); box(5, 4, -8, 3, -6, 0x4f82ff, 3.2); box(8, 1, 2, 2, -9, 0xffffff, 2.4); box(12, 12, 0, -7, 0, 0x16213a, 1);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.03).texture; p.dispose(); return t;
}

/* ---------- The six stages ----------
   cam: angle around, height angle, distance. The rest say how much of each effect is on. */
const keys = [
  { a: 0.62, h: 0.3, d: 9.6, apart: 0 },
  { a: 1.12, h: 0.24, d: 9.2, scan: 1 },
  { a: 0.36, h: 0.34, d: 9.2, ghost: 1 },
  { a: 0.8, h: 0.12, d: 11.4, sheets: 1 },
  { a: 0.92, h: 0.05, d: 8.6, wind: 1 },
  { a: 0.52, h: 0.27, d: 14.5, fleet: 1 }
];
const STAY = 0.62, names = ['a', 'h', 'd', 'scan', 'ghost', 'sheets', 'wind', 'fleet'];
let last = 0, slow = 0, detail = 1, W = 0, H = 0, tall = false, glide = null, seen = false, frame = 0, fade = 0, look = { x: 0, y: 0 }, drift = { x: 0, y: 0 };

function resize() {
  W = stage.clientWidth; H = stage.clientHeight; tall = W / H < 0.95; glide = null;
  if (renderer) {
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W < 900 ? 2 : 1.75) * detail); renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // The aircraft sits right of the text on wide screens and above it on tall ones.
    if (tall) camera.setViewOffset(W, H, 0, H * 0.2, W, H); else camera.setViewOffset(W, H, -W * 0.2, H * 0.015, W, H);
    camera.updateProjectionMatrix();
  }
  if (!seen) draw(performance.now());
}

function draw(ms) {
  const t = calm ? 0.6 : ms / 1000, run = section.offsetHeight - stage.offsetHeight;
  const want = clamp(-section.getBoundingClientRect().top / run) * (N - 1 + STAY);
  const dt = Math.min(0.5, Math.max(0, (ms - last) / 1000)); last = ms;
  glide = glide === null || calm ? want : mix(glide, want, 1 - Math.exp(-dt * 9)); // the same speed on fast and slow devices
  const i = Math.min(N - 1, Math.floor(glide)), part = glide - i, go = i === N - 1 ? 0 : smooth(clamp((part - STAY) / (1 - STAY))), next = Math.min(N - 1, i + 1);

  panels.forEach((p, n) => {
    const off = n === i ? -clamp((part - STAY) / 0.19) * (i < N - 1) : n === i + 1 ? 1 - clamp((part - 0.81) / 0.19) : n < i ? -1 : 1;
    p.style.opacity = 1 - Math.abs(off); p.style.transform = calm ? '' : `translateY(${off * 28}px)`; p.style.visibility = Math.abs(off) > 0.99 ? 'hidden' : 'visible';
  });
  steps.forEach((b, n) => { b.style.setProperty('--done', n < i ? 1 : n === i ? clamp(part / (i === N - 1 ? STAY : 1)) : 0); if (n === (go > 0.5 ? next : i)) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  if (!renderer) return;

  const v = {}; for (const n of names) v[n] = mix(keys[i][n] || 0, keys[next][n] || 0, go);
  const q = clamp(part / STAY), apart = i === 0 && !calm ? 1 - smooth(clamp((part - 0.1) / 0.44)) : 0;
  const local = n => i === n ? q : i > n ? 1 : 0;

  // assembly
  canopy.position.set(apart * 0.35, apart * 0.95, 0); canopy.rotation.z = apart * 0.12; base.position.y = -apart * 0.55; power.position.y = -apart * 0.42; power.visible = apart > 0.01;
  const fold = v.ghost * (calm ? 0.35 : smooth(clamp(0.5 - 0.62 * Math.cos(clamp(local(2) * 1.05) * TAU))));
  for (const a of arms) {
    a.pivot.position.copy(a.home).add(new THREE.Vector3(a.fx * 0.2, 0.08, a.s * 0.48).multiplyScalar(apart)); a.pivot.rotation.x = -a.s * fold * 1.5;
    a.rotor.position.y = apart * 0.5; a.rotor.rotation.y = a.s * a.fx * t * mix(1.2, 22, (1 - apart) * (1 - v.ghost * 0.95));
  }
  const hover = calm ? 0 : Math.sin(t * 1.1) * 0.04 * (1 - apart);
  craft.position.set(calm ? 0 : v.wind * Math.sin(t * 2.3) * 0.02, hover, 0); craft.rotation.set(v.wind * Math.sin(t * 1.7) * 0.02, 0, -v.wind * 0.1 + (calm ? 0 : Math.sin(t * 0.8) * 0.008));

  // scan: solid in front of the beam, x-ray behind it
  const sweep = mix(1.95, -2.05, calm ? 0.5 : smooth(clamp((local(1) - 0.06) / 0.86))), on = v.scan > 0.02 && i <= 1 && (i === 1 || go > 0.5);
  cut.constant = on ? sweep : 99; rest.constant = on ? -sweep : -99; xray.visible = on; beam.visible = on; beam.position.set(sweep, 0.1, 0); beam.material.uniforms.k.value = v.scan * clamp(Math.min(sweep + 2.05, 1.95 - sweep) * 5);

  // claims: everything steps back except the folding arm
  const g = v.ghost; white.color.setHex(0xe9edf3).lerp(new THREE.Color(0x1d2840), g); white.envMapIntensity = mix(1, 0.4, g); metal.color.setHex(0xaab4c4).lerp(new THREE.Color(0x2a3650), g);
  arm.color.setHex(0xe9edf3).lerp(new THREE.Color(COBALT), g); arm.emissive.setHex(COBALT); arm.emissiveIntensity = g * 0.22; accent.emissiveIntensity = mix(0.12, 0.5, g);

  // sheets: 100, settling into a curved wall
  sheets.visible = v.sheets > 0.01; sheetMat.opacity = v.sheets;
  if (sheets.visible) { const s = calm ? 1 : i < 3 ? 0 : local(3);
    for (let n = 0; n < 100; n++) { const k = smooth(clamp(s * 2 - rnd(n) * 0.8)), col = n % 20, row = Math.floor(n / 20), g2 = keys[3].a + Math.PI + (col - 9.5) * (tall ? 0.062 : 0.074), R = tall ? 6.4 : 6;
      const x = Math.cos(g2) * R, z = Math.sin(g2) * R, y = 1.62 - row * 0.6, m = 1 - k;
      dummy.position.set(x + (rnd(n + 3) - 0.5) * 7 * m, y + (rnd(n + 5) - 0.3) * 5 * m, z + (rnd(n + 7) - 0.5) * 7 * m); dummy.rotation.set(0, -g2 - Math.PI / 2, 0); dummy.rotateX((rnd(n + 9) - 0.5) * 5 * m); dummy.rotateY((rnd(n + 11) - 0.5) * 5 * m); dummy.updateMatrix(); sheets.setMatrixAt(n, dummy.matrix); }
    sheets.instanceMatrix.needsUpdate = true; }

  // headwind
  wind.visible = v.wind > 0.01; windMat.opacity = v.wind * 0.38;
  if (wind.visible) { for (let n = 0; n < WIND; n++) { const speed = 9 + rnd(n) * 9, x = 8 - ((t * speed + rnd(n + 1) * 18) % 18), z0 = (rnd(n + 2) - 0.5) * 8, y0 = (rnd(n + 4) - 0.42) * 4.6;
      const near = Math.exp(-(x * x) / 3.2), rad = Math.hypot(y0 / 0.95, z0 / 2.3) || 1, push = 1 + near * Math.max(0, 1.15 / rad - 0.35) * 0.7; dummy.position.set(x, y0 * push, z0 * push); dummy.rotation.set(0, 0, 0); dummy.scale.set(0.4 + rnd(n + 6) * 1.2, 1, 1); dummy.updateMatrix(); wind.setMatrixAt(n, dummy.matrix); }
    dummy.scale.set(1, 1, 1); wind.instanceMatrix.needsUpdate = true; }

  // fleet
  fleet.visible = v.fleet > 0.01;
  if (fleet.visible) copies.forEach((c, n) => { const k = smooth(clamp((i < 5 ? go * 0.4 : 0.4 + local(5) * 1.3) - n * 0.09)); c.g.position.set(c.p[0] - (1 - k) * 15, c.p[1] + (1 - k) * 3.5 + Math.sin(t * 1.1 + n) * 0.05, c.p[2] - (1 - k) * 8.6); c.spin.forEach((r, m) => { r.rotation.y = (m % 2 ? -1 : 1) * t * 22; }); });

  drift.x += (look.x - drift.x) * 0.05; drift.y += (look.y - drift.y) * 0.05;
  const far = Math.max(1, tall ? 0.96 / (W / H) : 1.62 / (W / H)), ang = v.a + (calm ? 0 : Math.sin(t * 0.22) * 0.05) + drift.x * 0.12, el = v.h + drift.y * 0.06, D = v.d * far * (1 + apart * 0.24);
  camera.position.set(Math.cos(ang) * Math.cos(el) * D, Math.sin(el) * D + 0.1, Math.sin(ang) * Math.cos(el) * D); camera.lookAt(0, v.sheets * 0.35 + v.fleet * 0.5, 0);
  floor.material.uniforms.k.value = 1 - v.fleet * 0.6;
  renderer.render(scene, camera);
  if (!fade) { fade = 1; stage.classList.add('ready'); }
}
function loop(ms) {
  slow = ms - last > 38 && ms - last < 400 ? slow + 1 : Math.max(0, slow - 0.5);
  if (slow > 24 && detail > 0.5) { slow = 0; detail -= 0.17; const keep = glide; resize(); glide = keep; } // draw fewer pixels if the device struggles
  draw(ms); if (seen) frame = requestAnimationFrame(loop); }

if (renderer) { renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.localClippingEnabled = true; scene.environment = studio(); for (const m of solids) m.clippingPlanes = [cut]; for (const m of [lamp, disc]) m.clippingPlanes = [cut]; }
section.classList.add('live');
new ResizeObserver(resize).observe(stage);
new IntersectionObserver(([e]) => { seen = e.isIntersecting && !calm; cancelAnimationFrame(frame); if (seen) { glide = null; frame = requestAnimationFrame(loop); } }, { rootMargin: '10%' }).observe(section);
if (calm || !renderer) addEventListener('scroll', () => draw(0), { passive: true });
stage.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') look = { x: e.clientX / W * 2 - 1, y: e.clientY / H * 2 - 1 }; });
steps.forEach((b, n) => b.addEventListener('click', () => { const run = section.offsetHeight - stage.offsetHeight; scrollTo({ top: section.getBoundingClientRect().top + scrollY + run * (n + 0.5 * STAY + (n === 0 ? 0.2 : 0)) / (N - 1 + STAY), behavior: calm ? 'auto' : 'smooth' }); }));
