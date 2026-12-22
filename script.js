const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2;

/* ---------- Hero scenes: one per technology ----------
   Each scene draws with three tones of its own colour.
   c = canvas context, w/h = size, t = seconds, p = palette, f = focus point behind the portrait */
const scenes = [
  { // All inventions: parts of every kind, turning together
    p: { bg: '#ffb627', deep: '#ff9f0a', pale: '#ffd06b' },
    draw(c, w, h, t, p) {
      const s = Math.max(105, w / 10), cols = Math.ceil(w / s) + 1, rows = Math.ceil(h / s) + 1;
      const polygon = (n, r, dent = 1) => {
        c.beginPath();
        for (let k = 0; k < n; k++) { const a = k / n * TAU, q = k % 2 ? r * dent : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
        c.closePath(); c.fill();
      };
      const hole = r => { c.fillStyle = p.bg; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); };
      const kinds = [
        r => { for (let k = 0; k < 4; k++) { c.fillRect(-r, -r * 0.17, r * 2, r * 0.34); c.rotate(TAU / 8); } c.beginPath(); c.arc(0, 0, r * 0.76, 0, TAU); c.fill(); hole(r * 0.32); }, // gear
        r => { polygon(6, r); hole(r * 0.45); },                                                    // nut
        r => { for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(r * 0.5, 0, r * 0.5, r * 0.24, 0, 0, TAU); c.fill(); c.rotate(TAU / 3); } }, // propeller
        r => { c.fillRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4); c.fillStyle = p.bg; c.fillRect(-r * 0.32, -r * 0.32, r * 0.64, r * 0.64); },     // chip
        r => polygon(16, r, 0.62),                                                                  // spark
        r => { c.beginPath(); c.arc(0, 0, r, 0, Math.PI); c.fill(); c.beginPath(); c.arc(0, -r * 0.12, r * 0.55, Math.PI, TAU); c.fill(); }        // valve
      ];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        c.save(); c.translate((x + (y % 2) * 0.5) * s, (y + 0.4) * s);
        c.rotate((x + y) % 2 ? -t * 0.5 : t * 0.5);
        c.fillStyle = (x * 3 + y * 5) % 7 === 0 ? p.pale : p.deep;
        kinds[(x * 5 + y * 2) % 6](s * 0.38); c.restore();
      }
    }
  },
  { // 4G/5G: signal bands spreading outwards
    p: { bg: '#ffe04a', deep: '#ffcd1a', pale: '#fff0a0' },
    draw(c, w, h, t, p, f) {
      const band = Math.max(70, w * 0.075), far = Math.hypot(w, h), shift = (t * 0.55) % 2;
      for (let i = Math.ceil(far / band) + 2; i >= 0; i--) {
        c.fillStyle = i % 2 ? p.bg : p.deep;
        c.beginPath(); c.arc(f.x, f.y, Math.max(0, (i + shift) * band), 0, TAU); c.fill();
      }
      c.fillStyle = p.pale; c.beginPath(); c.arc(f.x, f.y, band * (1.9 + 0.12 * Math.sin(t * 3)), 0, TAU); c.fill();
    }
  },
  { // ORAN: modules that separate and slot back together
    p: { bg: '#ff8a70', deep: '#ff6d4f', pale: '#ffb3a1' },
    draw(c, w, h, t, p) {
      const rows = 5, rh = h / rows;
      for (let r = 0; r < rows; r++) {
        const open = (Math.sin(t * 1.1 + r * 0.9) + 1) / 2, gap = 12 + open * rh * 0.55, bw = rh * 1.55;
        let x = -bw + ((r * 0.6) % 1) * bw - open * 60;
        for (let k = 0; x < w; k++) {
          c.fillStyle = (k + r) % 3 === 0 ? p.pale : p.deep;
          c.fillRect(x, r * rh + 8, bw, rh - 16);
          x += bw + gap;
        }
      }
    }
  },
  { // Smart devices: a wall of screens waking up in waves
    p: { bg: '#7cc8ff', deep: '#4fb0fa', pale: '#b5e0ff' },
    draw(c, w, h, t, p, f) {
      const s = Math.max(62, w / 17);
      for (let y = s / 2; y < h + s; y += s) for (let x = s / 2; x < w + s; x += s) {
        const wave = Math.sin(Math.hypot(x - f.x, y - f.y) / s * 0.85 - t * 2.4);
        const k = s * (0.5 + 0.34 * wave);
        c.fillStyle = wave > 0.72 ? p.pale : p.deep;
        c.beginPath(); c.roundRect(x - k / 2, y - k / 2, k, k, k * 0.24); c.fill();
      }
    }
  },
  { // Automotive: lanes streaming past
    p: { bg: '#b5e04a', deep: '#99c928', pale: '#d6f08a' },
    draw(c, w, h, t, p) {
      const n = 13, lh = h / n;
      for (let i = 0; i < n; i++) {
        const v = 260 + ((i * 97) % 7) * 95, len = w * (0.16 + ((i * 53) % 5) * 0.07), span = w + len * 2;
        c.fillStyle = i % 4 === 1 ? p.pale : p.deep;
        for (let k = 0; k < 2; k++) {
          const x = w + len - ((t * v + i * 311 + k * span * 0.5) % span);
          c.beginPath(); c.roundRect(x, i * lh + lh * 0.2, len, lh * 0.6, lh * 0.3); c.fill();
        }
      }
    }
  },
  { // IoT: devices finding each other
    p: { bg: '#5fddb0', deep: '#2fc394', pale: '#a5f0d5' },
    draw(c, w, h, t, p) {
      const n = 40, reach = Math.max(170, w * 0.17), pts = [];
      for (let i = 0; i < n; i++) pts.push([
        (((i * 0.7549) % 1) * 1.1 - 0.05) * w + Math.sin(t * 0.5 + i * 2.1) * 34,
        (((i * 0.5698) % 1) * 1.1 - 0.05) * h + Math.cos(t * 0.45 + i * 1.3) * 34]);
      c.lineCap = 'round';
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        if (d > reach) continue;
        c.strokeStyle = p.deep; c.lineWidth = 12 * (1 - d / reach);
        c.beginPath(); c.moveTo(...pts[i]); c.lineTo(...pts[j]); c.stroke();
        const k = (t * 0.6 + i * 0.37) % 1;
        c.fillStyle = p.pale; c.beginPath();
        c.arc(pts[i][0] + (pts[j][0] - pts[i][0]) * k, pts[i][1] + (pts[j][1] - pts[i][1]) * k, 5, 0, TAU); c.fill();
      }
      pts.forEach(([x, y], i) => { c.fillStyle = i % 5 ? p.deep : p.pale; c.beginPath(); c.arc(x, y, 13 + (i % 4) * 8, 0, TAU); c.fill(); });
    }
  },
  { // Digital payments: cards on the move
    p: { bg: '#ff9cc4', deep: '#fb78ae', pale: '#ffc6de' },
    draw(c, w, h, t, p) {
      const cw = Math.max(150, w * 0.155), ch = cw * 0.62, gx = cw * 1.22, gy = ch * 1.34, R = Math.hypot(w, h) * 0.62;
      c.save(); c.translate(w / 2, h / 2); c.rotate(-0.26);
      const rows = Math.ceil(R / gy), cols = Math.ceil(R / gx) + 1;
      for (let r = -rows; r <= rows; r++) {
        const s = ((t * 62 * (r & 1 ? 1 : -1)) % (gx * 3) + gx * 3) % (gx * 3);
        for (let k = -cols - 3; k <= cols; k++) {
          const x = k * gx + s, y = r * gy, light = (((k + r) % 3) + 3) % 3 === 0;
          c.fillStyle = light ? p.pale : p.deep; c.beginPath(); c.roundRect(x, y, cw, ch, cw * 0.07); c.fill();
          c.fillStyle = p.bg; c.fillRect(x, y + ch * 0.17, cw, ch * 0.17); c.fillRect(x + cw * 0.09, y + ch * 0.58, cw * 0.17, ch * 0.22);
        }
      }
      c.restore();
    }
  },
  { // Software: code being written
    p: { bg: '#b8a4ff', deep: '#9c82ff', pale: '#d8ccff' },
    draw(c, w, h, t, p) {
      const lh = Math.max(38, h / 15), u = w / 26, first = Math.floor(t * 1.5), off = (t * 1.5) % 1;
      const rnd = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
      const count = Math.ceil(h / lh) + 1;
      for (let i = 0; i <= count; i++) {
        const row = first + i, y = (i - off) * lh; let x = u * (1 + Math.floor(rnd(row) * 5) * 1.5);
        const limit = i >= count - 1 ? w * off : w;
        for (let k = 0; k < 7; k++) {
          const len = u * (1 + rnd(row * 9 + k) * 4.6);
          if (x > limit || k > 2 + rnd(row + 5) * 5) break;
          c.fillStyle = rnd(row * 3 + k) > 0.78 ? p.pale : p.deep;
          c.beginPath(); c.roundRect(x, y + lh * 0.22, Math.min(len, limit - x), lh * 0.56, 6); c.fill();
          x += len + u * 0.5;
        }
      }
    }
  }
];

const hero = $('hero'), canvas = $('scene'), ctx = canvas.getContext('2d'), me = $('me'), swap = $('swap');
const tabs = [...document.querySelectorAll('.tabs button')];
const DWELL = 4600, WIPE = 850;
let now = 0, was = -1, wipeAt = -1e9, changed = 0, w = 0, h = 0, dpr = 1, focus = { x: 0, y: 0 };
let moving = false, touring = false, onScreen = true, frame = 0, pointer = { x: 0, y: 0 }, lean = { x: 0, y: 0 };
hero.style.setProperty('--dwell', DWELL + 'ms');
tabs.forEach((b, i) => b.style.setProperty('--c', scenes[i].p.bg));

function size() {
  const box = hero.getBoundingClientRect(), pic = me.getBoundingClientRect();
  w = box.width; h = box.height; dpr = Math.min(devicePixelRatio || 1, 1.75);
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  focus = { x: pic.left - box.left + pic.width * 0.59, y: pic.top - box.top + pic.height * 0.215 };
  fit(swap.querySelector('.word:not(.out)'));
  paint(performance.now());
}

function scene(i, t) {
  ctx.fillStyle = scenes[i].p.bg; ctx.fillRect(0, 0, w, h);
  scenes[i].draw(ctx, w, h, t, scenes[i].p, { x: focus.x + lean.x * 22, y: focus.y + lean.y * 22 });
}

function paint(ms) {
  const t = calm ? 2 : ms / 1000, k = Math.max(0, Math.min(1, (ms - wipeAt) / WIPE));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (k < 1 && was >= 0) {
    scene(was, t);
    ctx.save(); ctx.beginPath();
    ctx.arc(focus.x, focus.y, Math.hypot(w, h) * (1 - Math.pow(1 - k, 3)), 0, TAU); ctx.clip();
    scene(now, t); ctx.restore();
  } else scene(now, t);
}

function loop(ms) {
  lean.x += (pointer.x - lean.x) * 0.06; lean.y += (pointer.y - lean.y) * 0.06;
  me.style.transform = `translate(${-lean.x * 12}px, ${lean.y * 5 + 6}px)`;
  if (touring && ms - changed > DWELL) choose((now + 1) % scenes.length, ms);
  paint(ms);
  frame = requestAnimationFrame(loop);
}
// moving: the scene is animated. touring: it also steps through the technologies by itself.
function play(move, tour) {
  moving = move && !calm; touring = tour && moving; changed = performance.now();
  hero.classList.toggle('moving', moving);
  hero.classList.toggle('playing', touring);
  $('pause').setAttribute('aria-label', moving ? 'Pause the animation' : 'Play the animation');
  cancelAnimationFrame(frame);
  if (moving && onScreen) frame = requestAnimationFrame(loop);
}

// Stretch, squeeze or space out the changing word so that it fills the width of the poster.
function fit(word) {
  if (!word) return;
  const room = swap.clientWidth, n = word.textContent.length;
  word.style.scale = ''; word.style.letterSpacing = '';
  let lo = 75, hi = 125;
  for (let i = 0; i < 6; i++) {
    const mid = (lo + hi) / 2; word.style.fontStretch = mid + '%';
    if (word.offsetWidth > room) hi = mid; else lo = mid;
  }
  word.style.fontStretch = lo + '%';
  const spare = room - word.offsetWidth, em = parseFloat(getComputedStyle(swap).fontSize);
  if (spare < 0) word.style.scale = room / word.offsetWidth;
  else word.style.letterSpacing = Math.min(spare / (n - 0.5) / em - 0.03, 0.9) + 'em';
}

function choose(i, ms = performance.now()) {
  tabs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  hero.style.backgroundColor = scenes[i].p.bg;
  changed = ms;
  if (i === now && was >= 0) return;
  was = now; now = i; wipeAt = calm ? -1e9 : ms;

  swap.querySelectorAll('.word').forEach(el => { el.className = 'word out'; setTimeout(() => el.remove(), calm ? 0 : 480); });
  const word = document.createElement('span');
  word.className = 'word in';
  [...tabs[i].dataset.word].forEach((ch, k) => {
    const s = document.createElement('i'); s.textContent = ch; s.style.setProperty('--i', k); word.append(s);
  });
  swap.append(word); fit(word);

  const strip = tabs[i].parentElement; // keep the chosen tab in view on phones
  if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: tabs[i].offsetLeft - 20, behavior: calm ? 'auto' : 'smooth' });
  if (calm) paint(ms);
}

// Choosing a technology stays on it. Play starts the tour again.
tabs.forEach((b, i) => b.addEventListener('click', () => { choose(i); play(true, false); }));
$('pause').addEventListener('click', () => play(!moving, true));
$('pause').hidden = calm;

hero.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') pointer = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 };
});
new IntersectionObserver(([e]) => { // rest while the hero is out of sight
  if (onScreen === e.isIntersecting) return;
  onScreen = e.isIntersecting;
  play(moving, touring);
}).observe(hero);

tabs[0].setAttribute('aria-pressed', 'true');
play(true, true);
new ResizeObserver(size).observe(hero);
document.fonts.ready.then(size);
me.complete ? size() : me.addEventListener('load', size);

/* ---------- The flying car ----------
   Drawn around its own centre; r is about half its length.
   fly: 0 = wheels on the road, 1 = wheels folded out flat as rotors. */
const INK = '#17123a';
function flyingCar(c, x, y, r, { t = 0, fly = 1, tilt = 0, body = '#fff', shade = '#dcd8f0', trim = '#ff5a3c', learner = false } = {}) {
  const wheel = (x0, y0, x1, y1, size, far) => { // the same disc is a wheel or, seen flat, a rotor
    const wx = mix(x0, x1, fly), wy = mix(y0, y1, fly), rx = mix(0.29, 0.5, fly) * size, ry = mix(0.29, 0.1, fly) * size;
    if (fly > 0.02) {
      c.strokeStyle = far ? '#4a4286' : INK; c.lineWidth = 0.1 * size; c.beginPath(); c.moveTo(x0 * 0.72, 0.12); c.lineTo(wx, wy + 0.05); c.stroke();
      if (!far) { // air pushed down
        c.fillStyle = '#fff'; c.globalAlpha = 0.32 * fly;
        for (let k = 0; k < 3; k++) { const q = (t * 1.6 + k / 3) % 1; c.beginPath(); c.ellipse(wx, wy + 0.25 + q * 0.75, rx * (0.8 - q * 0.45), 0.035, 0, 0, TAU); c.fill(); }
        c.globalAlpha = 1;
      }
    }
    c.fillStyle = far ? '#4a4286' : INK;
    c.beginPath(); c.ellipse(wx, wy + 0.13 * fly * size, rx, ry, 0, 0, Math.PI); c.lineTo(wx - rx, wy); c.lineTo(wx + rx, wy); c.closePath(); c.fill();
    c.beginPath(); c.ellipse(wx, wy, rx, ry, 0, 0, TAU); c.fill();
    c.fillStyle = far ? '#6a61a8' : '#fff'; c.beginPath(); c.ellipse(wx, wy, rx * 0.74, ry * 0.7, 0, 0, TAU); c.fill();
    c.strokeStyle = trim; c.lineWidth = mix(0.07, 0.06, fly) * size;
    for (let k = 0; k < 5; k++) { const g = k / 5 * TAU + t * mix(1, 13, fly); c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + Math.cos(g) * rx * 0.7, wy + Math.sin(g) * ry * 0.66); c.stroke(); }
    c.fillStyle = INK; c.beginPath(); c.ellipse(wx, wy, 0.075 * size, mix(0.075, 0.045, fly) * size, 0, 0, TAU); c.fill();
  };
  const shell = () => {
    c.beginPath(); c.moveTo(-1.3, 0.34); c.bezierCurveTo(-1.44, 0.28, -1.46, 0.02, -1.36, -0.1);
    c.bezierCurveTo(-1.2, -0.17, -1.02, -0.18, -0.9, -0.24); c.bezierCurveTo(-0.6, -0.55, -0.2, -0.66, 0.12, -0.63);
    c.bezierCurveTo(0.5, -0.59, 0.72, -0.34, 0.9, -0.2); c.bezierCurveTo(1.25, -0.16, 1.46, -0.04, 1.48, 0.14);
    c.bezierCurveTo(1.49, 0.26, 1.44, 0.34, 1.34, 0.34); c.closePath();
  };
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(r, r); c.lineCap = 'round'; c.lineJoin = 'round';
  if (fly > 0.02) { wheel(-0.7, 0.3, -0.98, -0.52, 0.72, true); wheel(0.8, 0.3, 1.12, -0.5, 0.72, true); }
  c.fillStyle = body; shell(); c.fill();
  c.save(); shell(); c.clip();
  c.fillStyle = shade; c.fillRect(-1.6, 0.13, 3.2, 0.3);
  c.fillStyle = trim; c.beginPath(); c.moveTo(-1.6, -0.02); c.lineTo(1.7, 0.07); c.lineTo(1.7, 0.14); c.lineTo(-1.6, 0.13); c.fill();
  c.fillStyle = INK; c.fillRect(-1.6, 0.27, 3.2, 0.1);
  for (const wx of [-0.82, 0.88]) { c.beginPath(); c.arc(wx, 0.34, 0.36, 0, TAU); c.fill(); } // wheel arches
  c.fillStyle = trim; c.beginPath(); c.roundRect(-1.5, -0.08, 0.17, 0.12, 0.04); c.fill();       // tail light
  c.fillStyle = '#ffd23f'; c.beginPath(); c.ellipse(1.4, 0.0, 0.14, 0.055, 0.35, 0, TAU); c.fill(); // headlight
  c.restore();
  const glass = () => { c.beginPath(); c.moveTo(-0.76, -0.2); c.bezierCurveTo(-0.5, -0.45, -0.18, -0.55, 0.12, -0.53); c.bezierCurveTo(0.42, -0.5, 0.6, -0.32, 0.74, -0.18); c.closePath(); };
  c.fillStyle = INK; glass(); c.fill();
  c.save(); glass(); c.clip();
  c.fillStyle = '#7f78c4'; c.beginPath(); c.moveTo(0.36, -0.6); c.lineTo(0.52, -0.6); c.lineTo(0.3, -0.1); c.lineTo(0.14, -0.1); c.fill();
  c.beginPath(); c.moveTo(0.58, -0.6); c.lineTo(0.64, -0.6); c.lineTo(0.42, -0.1); c.lineTo(0.36, -0.1); c.fill();
  c.fillStyle = body; c.fillRect(-0.12, -0.6, 0.07, 0.5); c.restore();
  c.strokeStyle = INK; c.lineWidth = 0.022; c.beginPath(); c.moveTo(-0.09, -0.18); c.lineTo(-0.13, 0.26); c.stroke();
  c.lineWidth = 0.04; c.beginPath(); c.moveTo(-0.33, -0.07); c.lineTo(-0.21, -0.07); c.stroke();
  if (learner) {
    c.fillStyle = '#fff'; c.fillRect(-0.3, -1.12, 0.46, 0.46); c.strokeStyle = '#e0321c'; c.lineCap = 'butt'; c.lineJoin = 'miter'; c.lineWidth = 0.1;
    c.beginPath(); c.moveTo(-0.15, -1.04); c.lineTo(-0.15, -0.77); c.lineTo(0.06, -0.77); c.stroke(); c.lineCap = 'round'; c.lineJoin = 'round';
  }
  wheel(-0.82, 0.36, -1.42, -0.3, 1, false); wheel(0.88, 0.36, 1.5, -0.28, 1, false);
  c.restore();
}
// What came before, in one flat colour: a car, a helicopter, a plane.
function before(c, x, y, r, kind, fill) {
  c.save(); c.translate(x, y); c.scale(r, r); c.fillStyle = c.strokeStyle = fill; c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  if (kind === 0) {
    c.moveTo(-1.3, 0.35); c.lineTo(-1.3, -0.05); c.lineTo(-0.85, -0.12); c.lineTo(-0.55, -0.55); c.lineTo(0.35, -0.55); c.lineTo(0.75, -0.1); c.quadraticCurveTo(1.3, -0.05, 1.3, 0.35); c.fill();
    for (const wx of [-0.75, 0.75]) { c.beginPath(); c.arc(wx, 0.36, 0.27, 0, TAU); c.fill(); }
  } else if (kind === 1) {
    c.ellipse(0.35, 0.05, 0.72, 0.46, 0, 0, TAU); c.fill(); c.lineWidth = 0.17; c.beginPath(); c.moveTo(-0.2, -0.05); c.lineTo(-1.35, -0.2); c.lineTo(-1.5, -0.5); c.stroke();
    c.lineWidth = 0.1; c.beginPath(); c.moveTo(0.3, -0.3); c.lineTo(0.3, -0.68); c.moveTo(-0.95, -0.7); c.lineTo(1.5, -0.7); c.moveTo(-0.2, 0.7); c.lineTo(0.95, 0.7); c.moveTo(0.1, 0.4); c.lineTo(0.05, 0.7); c.moveTo(0.6, 0.4); c.lineTo(0.65, 0.7); c.stroke();
  } else {
    c.moveTo(1.5, 0.05); c.quadraticCurveTo(1.35, -0.2, 0.9, -0.2); c.lineTo(-0.95, -0.2); c.lineTo(-1.35, -0.7); c.lineTo(-1.55, -0.7); c.lineTo(-1.35, 0.12); c.quadraticCurveTo(-0.9, 0.25, 0.9, 0.25); c.quadraticCurveTo(1.4, 0.22, 1.5, 0.05); c.fill();
    c.beginPath(); c.moveTo(0.35, 0.05); c.lineTo(-0.35, 0.72); c.lineTo(-0.62, 0.72); c.lineTo(-0.2, 0.05); c.fill();
  }
  c.restore();
}

/* ---------- Story ----------
   Each scene is one screen wide. Scrolling moves the row of scenes sideways, while the car flies along. */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
const mix = (a, b, k) => a + (b - a) * k;
const noise = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

// at/tall: where the car hovers (x, y, size) on wide and on tall screens
// draw: q runs from 0 to 1 while the scene is in place; u is the size unit; x, y is the car
const story = [
  { bg: '#ffe04a', deep: '#ffcd1a', pale: '#fff0a0', at: [0.75, 0.36, 1], tall: [0.5, 0.2, 0.95],
    road: (H, tall) => tall ? H * 0.5 : H - 62 - Math.min(120, H * 0.15),
    draw(c, W, H, q, t, u, x, y, tall) { // a city, and a road where nothing moves
      const g = this.road(H, tall), s = u * 0.3;
      c.fillStyle = this.pale; c.beginPath(); c.arc(x, y, u * 1.35, 0, TAU); c.fill();
      c.fillStyle = this.deep;
      for (let n = 0, bx = tall ? 0 : W * 0.42; bx < W; n++) {
        const bw = u * (0.28 + noise(n + 4) * 0.3), bh = u * (0.45 + noise(n + 11) * 1.15); c.fillRect(bx, g - bh, bw - 5, bh);
        c.fillStyle = this.bg; for (let wy = g - bh + u * 0.1; wy < g - u * 0.16; wy += u * 0.17) for (let wx = bx + u * 0.07; wx < bx + bw - u * 0.1; wx += u * 0.12) if (noise(wx + wy) > 0.3) c.fillRect(wx, wy, u * 0.05, u * 0.08);
        c.fillStyle = this.deep; bx += bw;
      }
      c.fillStyle = INK; c.fillRect(0, g, W + 1, tall ? u * 0.42 : H - g);
      c.fillStyle = this.bg; for (let k = 0; k * u * 0.5 < W; k++) c.fillRect(k * u * 0.5, g + u * 0.2, u * 0.26, u * 0.035);
      const tones = ['#ff6d4f', '#4fb0fa', '#2fc394', '#9c82ff', '#fb78ae'], gap = s * 3.05, hole = u * 1.24 * 0.95;
      for (const side of [-1, 1]) for (let k = 0; k < 9; k++) {
        const cx = x + side * (hole + s * 1.45 + k * gap) + Math.sin(t * 0.7 + k * 2) * s * 0.05; if (cx < -s * 2 || cx > W + s * 2) continue;
        const tone = tones[(k + (side > 0 ? 2 : 0)) % 5], cy = g - s * 0.5 + Math.sin(t * 9 + k) * 0.7;
        before(c, cx, cy, s, 0, tone);
        c.fillStyle = INK; for (const wx of [-0.75, 0.75]) { c.beginPath(); c.arc(cx + wx * s, cy + s * 0.36, s * 0.27, 0, TAU); c.fill(); }
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(cx - s * 0.62, cy - s * 0.12); c.lineTo(cx - s * 0.47, cy - s * 0.42); c.lineTo(cx + s * 0.28, cy - s * 0.42); c.lineTo(cx + s * 0.54, cy - s * 0.12); c.fill();
        c.fillStyle = tone; c.fillRect(cx - s * 0.12, cy - s * 0.44, s * 0.09, s * 0.36);
      }
    } },
  { bg: '#7cc8ff', deep: '#4fb0fa', pale: '#ffffff', at: [0.74, 0.46, 0.8], tall: [0.5, 0.29, 0.62],
    draw(c, W, H, q, t, u, x, y, tall) { // the cars, helicopters and planes that came before, and a magnifying glass
      const s = u * (tall ? 0.72 : 0.92), x0 = tall ? 0 : W * 0.5, y1 = tall ? H * 0.55 : H, R = u * 0.62;
      const spot = Math.min(1, q * 1.15) * 3, i = Math.min(2, Math.floor(spot)), k = ease(spot - i);
      const stops = [[-1.35, -0.8], [1.15, -0.95], [-1.1, 0.95], [0, -0.05]];
      const gx = x + mix(stops[i][0], stops[i + 1][0], k) * u, gy = y + mix(stops[i][1], stops[i + 1][1], k) * u;
      const crowd = fill => {
        for (let r = 0, n = 0; r * s < y1; r++) for (let m = 0; x0 + m * s < W + s; m++, n++) {
          const px = x0 + (m + (r % 2) * 0.5) * s, py = (r + 0.4) * s;
          if (Math.hypot(px - x, (py - y) * 0.95) > u * 1.02) before(c, px, py, s * 0.27, (m + r * 2) % 3, fill);
        }
      };
      crowd(this.deep);
      c.save(); c.beginPath(); c.arc(gx, gy, R, 0, TAU); c.clip(); c.fillStyle = '#b5e0ff'; c.fillRect(gx - R, gy - R, R * 2, R * 2); crowd(this.pale); c.restore();
      this.glass = { gx, gy, R };
    },
    over(c, u) { // the rim goes in front of the car
      const { gx, gy, R } = this.glass; c.strokeStyle = INK; c.lineCap = 'round';
      c.lineWidth = u * 0.075; c.beginPath(); c.arc(gx, gy, R, 0, TAU); c.stroke();
      c.lineWidth = u * 0.17; c.beginPath(); c.moveTo(gx + R * 0.78, gy + R * 0.78); c.lineTo(gx + R * 1.4, gy + R * 1.4); c.stroke();
    } },
  { bg: '#b5e04a', deep: '#99c928', pale: '#d6f08a', at: [0.74, 0.47, 0.88], tall: [0.5, 0.31, 0.75],
    draw(c, W, H, q, t, u, x, y) { // claims: boundaries drawn wider and wider around what is new
      [[1.82, 0.42, this.deep], [1.5, 0.2, this.pale], [1.16, 0, '#ffffff']].forEach(([r, from, fill]) => {
        const k = ease(clamp((q - from) / 0.45)); if (!k) return;
        const wob = a => u * r * (0.93 + 0.05 * Math.sin(a * 3 + t * 0.8 + r) + 0.03 * Math.sin(a * 5 - t * 0.6));
        c.beginPath();
        for (let n = 0; n <= 90; n++) { const a = n / 90 * TAU; c.lineTo(x + Math.cos(a) * wob(a) * k, y + Math.sin(a) * wob(a) * k * 0.8); }
        c.closePath(); c.fillStyle = r < 1.3 ? '#ecf8c4' : fill; c.fill();
        c.setLineDash([u * 0.09, u * 0.1]); c.lineDashOffset = -t * u * 0.12; c.strokeStyle = INK; c.lineWidth = u * 0.035; c.stroke(); c.setLineDash([]);
      });
    } },
  { bg: '#ff8a70', deep: '#ff6d4f', pale: '#ffb3a1', at: [0.74, 0.2, 0.5], tall: [0.5, 0.13, 0.42],
    draw(c, W, H, q, t, u, x, y, tall) { // exactly 100 sheets settle into place
      const cols = tall ? 20 : 20, gw = tall ? W * 0.88 : W * 0.455, s = gw / cols, sh = s * 1.36, X = tall ? W * 0.06 : W * 0.505;
      const Y = tall ? H * 0.25 : H * 0.38;
      for (let n = 0; n < 100; n++) {
        const k = ease(clamp(q * 1.9 - noise(n) * 0.75)), a = noise(n + 9) * TAU;
        const gx = X + (n % cols + 0.5) * s, gy = Y + (Math.floor(n / cols) + 0.5) * sh * 1.08;
        const fx = X + noise(n + 3) * gw * 1.05 + Math.sin(t + n) * 14, fy = noise(n + 5) * H * (tall ? 0.5 : 0.95) + Math.cos(t * 0.8 + n) * 14;
        c.save(); c.translate(mix(fx, gx, k), mix(fy, gy, k)); c.rotate(a * (1 - k) + Math.sin(t * 1.5 + n) * 0.03);
        c.fillStyle = '#fff'; c.fillRect(-s * 0.41, -sh * 0.44, s * 0.82, sh * 0.88);
        c.fillStyle = INK; c.fillRect(-s * 0.27, -sh * 0.27, s * 0.34, sh * 0.08);
        c.fillStyle = this.deep; for (let l = 0; l < 3; l++) c.fillRect(-s * 0.27, sh * (-0.06 + l * 0.13), s * (l === 2 ? 0.34 : 0.54), sh * 0.05);
        c.restore();
      }
    } },
  { bg: '#ff9cc4', deep: '#fb78ae', pale: '#ffc6de', at: [0.74, 0.45, 0.8], tall: [0.5, 0.29, 0.66],
    draw(c, W, H, q, t, u, x, y) { // questions, answered one by one
      const around = [[-1.15, -0.98], [1.0, -1.08], [1.42, 0.12], [0.85, 1.12], [-0.35, 1.32], [-1.32, 0.5]];
      around.forEach(([dx, dy], n) => {
        const k = clamp((q - 0.08 - n * 0.13) / 0.12), pop = 1 + 0.25 * Math.sin(k * Math.PI), R = u * 0.36 * pop;
        const bx = x + dx * u + Math.sin(t * 1.3 + n * 2) * u * 0.05 * (1 - k), by = y + dy * u * 0.95 + Math.cos(t * 1.1 + n) * u * 0.06;
        c.fillStyle = k > 0.5 ? '#fff' : INK;
        c.beginPath(); c.arc(bx, by, R, 0, TAU); c.fill();
        const a = Math.atan2(y - by, x - bx); // tail points at the car
        c.beginPath(); c.moveTo(bx + Math.cos(a - 0.45) * R * 0.9, by + Math.sin(a - 0.45) * R * 0.9); c.lineTo(bx + Math.cos(a) * R * 1.45, by + Math.sin(a) * R * 1.45); c.lineTo(bx + Math.cos(a + 0.45) * R * 0.9, by + Math.sin(a + 0.45) * R * 0.9); c.fill();
        if (k > 0.5) { c.strokeStyle = INK; c.lineWidth = R * 0.22; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(bx - R * 0.4, by + R * 0.02); c.lineTo(bx - R * 0.1, by + R * 0.32); c.lineTo(bx + R * 0.42, by - R * 0.32); c.stroke(); }
        else { c.fillStyle = '#fff'; c.font = `800 ${R * 1.35}px "Anek Latin", Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', bx, by + R * 0.1); }
      });
    } },
  { bg: '#5fddb0', deep: '#2fc394', pale: '#a5f0d5', at: [0.78, 0.33, 0.72], tall: [0.62, 0.17, 0.52],
    draw(c, W, H, q, t, u, x, y) { // a family in formation
      c.fillStyle = this.deep;
      for (let n = 0; n < 9; n++) { const len = u * (0.8 + noise(n) * 1.3), cx = W + len - ((t * u * (0.5 + noise(n + 2) * 0.6) + noise(n + 7) * W * 2) % (W + len * 2)); c.beginPath(); c.roundRect(cx, (n + 0.3) / 9 * H, len, u * 0.13, u * 0.07); c.fill(); }
      const tones = ['#ffb627', '#7cc8ff', '#ff9cc4', '#b5e04a', '#b8a4ff', '#ff8a70'];
      [[-0.95, 0.62], [0.55, 0.88], [-1.75, 1.3], [-0.3, 1.5], [1.0, 1.85], [-1.15, 2.1]].forEach(([dx, dy], n) => {
        const k = ease(clamp((q - n * 0.1) / 0.35));
        flyingCar(c, x + dx * u * 0.95 - (1 - k) * W * 0.9, y + dy * u * 0.8 + Math.sin(t * 2 + n * 1.4) * u * 0.05, u * 0.235, { t: t + n, trim: INK, body: tones[n], shade: '#fff', tilt: 0.07 });
      });
    } },
  { bg: '#b8a4ff', deep: '#9c82ff', pale: '#d8ccff', at: [0.76, 0.32, 0.8], tall: [0.6, 0.18, 0.62],
    draw(c, W, H, q, t, u, x, y) { // beginners take off, steadier and steadier
      c.fillStyle = this.deep;
      [[0.1, 1.05], [0.42, 0.8], [0.78, 1]].forEach(([k, s], n) => { const cx = ((k * W + t * 12 * s) % (W + u * 2)) - u; c.beginPath(); c.arc(cx, H * (0.2 + n * 0.17), u * 0.24 * s, 0, TAU); c.arc(cx + u * 0.3 * s, H * (0.2 + n * 0.17) - u * 0.08, u * 0.33 * s, 0, TAU); c.arc(cx + u * 0.64 * s, H * (0.2 + n * 0.17), u * 0.23 * s, 0, TAU); c.fill(); });
      for (let n = 0; n < 4; n++) {
        const k = ease(clamp((q - n * 0.12) / 0.55)), shake = 1 - k * 0.85;
        const bx = x - u * (1.35 - n * 0.78), by = mix(y + u * 2.1, y + u * (1.42 - (n % 2) * 0.16), k);
        flyingCar(c, bx + Math.sin(t * 5 + n * 2) * u * 0.07 * shake, by + Math.cos(t * 4 + n) * u * 0.05, u * 0.2, { t: t + n * 0.3, tilt: Math.sin(t * 6 + n * 3) * 0.32 * shake, body: '#ffe04a', shade: '#ffcd1a', learner: true });
      }
    } }
];

const tale = $('work'), stage = $('stage'), track = $('track'), world = $('world'), wc = world.getContext('2d');
const steps = [...$('steps').children], N = story.length, STAY = 0.64;
tale.classList.add('live');
steps.forEach((b, i) => {
  b.style.setProperty('--c', story[i].bg);
  b.addEventListener('click', () => {
    const run = tale.offsetHeight - stage.offsetHeight, top = tale.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + run * (i + (i ? 0.5 : 0.3)) / (N - 1 + STAY), behavior: calm ? 'auto' : 'smooth' });
  });
});
let W = 0, H = 0, ratio = 1, seen = false, glide = null, storyFrame = 0;
function sizeStory() {
  W = stage.clientWidth; H = stage.clientHeight; ratio = Math.min(devicePixelRatio || 1, 1.75);
  world.width = Math.round(W * ratio); world.height = Math.round(H * ratio); glide = null; tell(performance.now(), true);
}
function tell(ms, once) {
  const run = tale.offsetHeight - stage.offsetHeight;
  const want = clamp(-tale.getBoundingClientRect().top / run) * (N - 1 + STAY);
  glide = glide === null || calm ? want : mix(glide, want, 0.16);
  const i = Math.min(N - 1, Math.floor(glide)), part = glide - i;
  let go = ease(clamp((part - STAY) / (1 - STAY))); if (i === N - 1) go = 0; if (calm) go = Math.round(go);
  const pos = i + go, t = calm ? 1 : ms / 1000, tall = W < 821, at = tall ? 'tall' : 'at';
  const base = tall ? Math.min(W * 0.36, H * 0.205) : Math.min(W * 0.2, H * 0.3);
  track.style.transform = `translateX(${-pos * 100 / N}%)`;

  const c = wc; c.setTransform(ratio, 0, 0, ratio, 0, 0);
  const next = Math.min(N - 1, i + 1), A = story[i][at], B = story[next][at];
  const lift = Math.sin(go * Math.PI);
  const x = mix(A[0], B[0], go) * W, y = mix(A[1], B[1], go) * H + (Math.sin(t * 1.7) * 0.05 - lift * 0.12) * base;
  for (const n of new Set([i, next])) {
    const left = (n - pos) * W; if (Math.abs(left) >= W) continue;
    const s = story[n], q = calm ? 1 : n < i ? 1 : n === i ? clamp(part / (STAY * 0.9)) : 0, P = s[at];
    c.save(); c.beginPath(); c.rect(left, 0, W, H); c.clip(); c.translate(left, 0);
    c.fillStyle = s.bg; c.fillRect(0, 0, W + 1, H);
    s.draw(c, W, H, q, t, base, P[0] * W, P[1] * H, tall); c.restore();
  }
  const fly = i === 0 && !calm ? ease(clamp((part - 0.14) / 0.4)) : 1, r = base * 0.66 * mix(A[2], B[2], go);
  const ground = story[0].road(H, tall) - r * 0.63; // it starts on the road, then lifts off
  flyingCar(c, x, mix(ground, y, ease(clamp(fly * 1.5 - 0.5))), r, { t, fly: ease(clamp(fly * 2)), tilt: (lift * 0.2 + Math.sin(t * 1.3) * 0.03) * fly });
  for (const n of new Set([i, next])) if (story[n].over && story[n].glass && Math.abs(n - pos) < 1) { c.save(); c.translate((n - pos) * W, 0); story[n].over(c, base); c.restore(); }

  steps.forEach((b, n) => {
    b.style.setProperty('--done', n < i ? 1 : n === i ? clamp(part / (i === N - 1 ? STAY : 1)) : 0);
    if (n === Math.round(pos)) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
  });
  if (!once && seen && !calm) storyFrame = requestAnimationFrame(tell);
}
new IntersectionObserver(([e]) => {
  seen = e.isIntersecting; cancelAnimationFrame(storyFrame); glide = null;
  if (seen && !calm) storyFrame = requestAnimationFrame(tell);
}).observe(tale);
if (calm) addEventListener('scroll', () => { if (seen) tell(0, true); }, { passive: true });
new ResizeObserver(sizeStory).observe(stage);

/* ---------- Experience: each name is set to the full width, and its letters react to the pointer ---------- */
const names = [...document.querySelectorAll('.fit')];
names.forEach(el => {
  const text = el.textContent; el.textContent = '';
  const read = document.createElement('span'), show = document.createElement('span');
  read.className = 'sr'; read.textContent = text; show.setAttribute('aria-hidden', 'true');
  [...text].forEach((ch, n) => { const s = document.createElement('i'); s.textContent = ch; s.style.setProperty('--r', (n % 2 ? 7 : -7) + 'deg'); show.append(s); });
  el.append(read, show);
  const letters = [...show.children], card = el.parentElement;
  if (calm) return;
  card.addEventListener('pointermove', e => letters.forEach(s => {
    const b = s.getBoundingClientRect(); s.style.setProperty('--k', clamp(1 - Math.abs(b.left + b.width / 2 - e.clientX) / (el.offsetWidth * 0.16)).toFixed(2));
  }));
  card.addEventListener('pointerleave', () => letters.forEach(s => s.style.setProperty('--k', 0)));
});
function setNames() {
  names.forEach(el => {
    const css = getComputedStyle(el.parentElement), room = el.parentElement.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
    el.style.fontSize = '100px'; el.style.fontSize = 100 * room / el.lastChild.getBoundingClientRect().width * 0.995 + 'px';
  });
}
document.fonts.ready.then(setNames); addEventListener('resize', setNames);

/* ---------- Goodbye: the car leans towards the pointer ---------- */
const bye = $('farewell'), bc = bye.getContext('2d');
let byeSeen = false, aim = 0, byeTilt = 0;
function farewell(ms) {
  const bw = bye.clientWidth, bh = bye.clientHeight, d = Math.min(devicePixelRatio || 1, 1.75), t = calm ? 1 : ms / 1000;
  if (bye.width !== Math.round(bw * d) || bye.height !== Math.round(bh * d)) { bye.width = Math.round(bw * d); bye.height = Math.round(bh * d); }
  byeTilt += (aim - byeTilt) * 0.08;
  bc.setTransform(d, 0, 0, d, 0, 0); bc.clearRect(0, 0, bw, bh);
  flyingCar(bc, bw * 0.62, (innerWidth < 821 ? 62 : 128) + Math.sin(t * 1.8) * 7, Math.min(bw * 0.165, 104), { t, tilt: byeTilt });
  if (byeSeen && !calm) requestAnimationFrame(farewell);
}
new IntersectionObserver(([e]) => { const was = byeSeen; byeSeen = e.isIntersecting; if (byeSeen && !was) requestAnimationFrame(farewell); }).observe(bye);
$('contact').addEventListener('pointermove', e => { aim = (e.clientX / innerWidth - 0.6) * 0.4; });

/* ---------- Contact ---------- */
const copy = $('copy');
if (navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('itsmohamedghouse@gmail.com'); copy.textContent = 'Email copied'; }
    catch { copy.textContent = 'Could not copy. Select the address instead.'; }
    setTimeout(() => { copy.textContent = 'Copy email'; }, 2500);
  });
}
$('year').textContent = new Date().getFullYear();
