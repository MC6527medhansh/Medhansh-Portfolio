import gsap from 'gsap';
import { RingGraph } from './graph';
import { DOORS } from '../data/doors';

// Everything is drawn "on twos": 12 updates a second, like hand-drawn animation.
const TICK = 1000 / 12;
const SEEN_KEY = 'mc-collider-seen';
const TAU = Math.PI * 2;

// one letter per universe: Earth-UBC (2099), Earth-Zine (punk collage), Earth-Noir, Earth-Brooklyn (comic print)
const STYLES = ['s-2099', 's-punk', 's-noir', 's-brooklyn'];
const NAME = ['MEDHANSH', 'CHOUBEY'];
const NAME_STYLE = [[0, 1, 2, 3, 0, 1, 2, 3], [2, 3, 0, 1, 2, 3, 0]];

const LINES = {
  intro: "Hold on. It's warming up.",
  drag: 'Drag it to spin. It charges faster. Impatience is rewarded here.',
  hub: "I'm Medhansh. I study Statistics at UBC and build things people actually use. Pick a door. They all go somewhere.",
};

type Phase = 'charge' | 'overload' | 'hub';

// Debris thrown off the ring: one kind of particle per universe, plus statistics symbols.
type Kind = 'shard' | 'scrap' | 'drop' | 'tick' | 'glyph' | 'dot';
interface Bit { x: number; y: number; vx: number; vy: number; rot: number; vr: number; life: number; max: number; kind: Kind; s: number; c: string; ch: string }
const GLYPHS = ['σ', 'μ', 'β', 'λ', 'Σ', 'π', 'ρ', 'θ', '∂', 'ε', 'χ²', 'p', 'R²', 'x̄'];
const SCRAP_CH = 'MEDHANSHCOUBY'.split('');
const SCRAP_COL = [['#ff2a3d', '#000'], ['#1f43ff', '#f2efe6'], ['#f2efe6', '#000'], ['#ffe14a', '#000']];

interface Layout {
  w: number; h: number; cx: number; cy: number; R: number; portrait: boolean;
  door: { x: number; y: number; w: number; h: number }[];
}

export interface ColliderControls { pause(): void; resume(): void; }

export function mountCollider(root: HTMLElement, opts: { skipIntro?: boolean } = {}): ColliderControls {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stage = document.createElement('div');
  stage.className = 'collider';
  stage.innerHTML = `
    <div class="dots"></div>
    <canvas aria-hidden="true"></canvas>
    <p class="cap narr" aria-live="polite"></p>
    <div class="bar" aria-hidden="true"><span>Collider charge</span><i></i></div>
    <div class="warn" aria-hidden="true">Message passing overload</div>
    <p class="name" aria-hidden="true"></p>
    <div class="flash"></div>
    <button class="skip" type="button">Skip intro</button>
    <button class="what" type="button" aria-expanded="false" aria-controls="what-ring">What is this ring?</button>
    <div class="what-box" id="what-ring" hidden>
      <p><b>It's a graph neural network, drawn so you can watch it think.</b></p>
      <p>Each dot is a node. On every beat, each one checks what its neighbours are saying and updates itself. That's called message passing. Translation: gossip, but with matrix multiplication.</p>
      <p>Drag it and it charges faster. Push it far enough and it overloads, tears open and leaves five doors. Real models don't do that. Mine included.</p>
      <p>Each door is a different part of my work, drawn in its own universe.</p>
    </div>`;
  root.appendChild(stage);
  root.classList.add('mounted');

  const $ = <T extends HTMLElement>(s: string) => stage.querySelector(s) as T;
  const canvas = $<HTMLCanvasElement>('canvas');
  const ctx = canvas.getContext('2d')!;
  const narr = $<HTMLParagraphElement>('.narr');
  const bar = $<HTMLDivElement>('.bar');
  const fill = bar.querySelector('i') as HTMLElement;
  const warn = $<HTMLDivElement>('.warn');
  const nameEl = $<HTMLParagraphElement>('.name');
  const flash = $<HTMLDivElement>('.flash');
  const skip = $<HTMLButtonElement>('.skip');
  const what = $<HTMLButtonElement>('.what');
  const whatBox = $<HTMLDivElement>('.what-box');
  what.addEventListener('click', () => {
    const open = whatBox.hidden;
    whatBox.hidden = !open; what.setAttribute('aria-expanded', String(open));
    if (open && !reduce) gsap.fromTo(whatBox, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: 'steps(3)' });
  });
  whatBox.addEventListener('keydown', (e) => { if (e.key === 'Escape') { whatBox.hidden = true; what.setAttribute('aria-expanded', 'false'); what.focus(); } });
  what.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !whatBox.hidden) { whatBox.hidden = true; what.setAttribute('aria-expanded', 'false'); } });

  // name, one letter per universe style
  NAME.forEach((word, r) => {
    const row = document.createElement('span');
    row.className = 'row';
    [...word].forEach((ch, i) => {
      const L = document.createElement('span');
      L.className = `L ${STYLES[NAME_STYLE[r][i]]}`;
      L.textContent = ch;
      row.appendChild(L);
    });
    nameEl.appendChild(row);
  });
  const letters = [...nameEl.querySelectorAll<HTMLElement>('.L')];

  // doors and their labels
  const doors = DOORS.map((d, k) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `door ${d.style}`;
    btn.setAttribute('aria-label', `${d.name}. ${d.what}${d.locked ? ' Locked for now.' : ''}`);
    btn.innerHTML = '<span class="in"></span>';
    const label = document.createElement('span');
    label.className = 'label';
    label.innerHTML = `${d.name}${d.locked ? '<small>Opens January 2027</small>' : ''}`;
    stage.append(btn, label);
    btn.addEventListener('pointerenter', () => setFocus(k));
    btn.addEventListener('pointerleave', () => setFocus(null));
    btn.addEventListener('focus', () => setFocus(k));
    btn.addEventListener('blur', () => setFocus(null));
    btn.addEventListener('click', () => pick(k));
    return { btn, label };
  });

  // state
  const g = new RingGraph();
  let phase: Phase = 'charge';
  let charge = 0;
  let dragCharge = 0;
  let energy = 0.1;
  let rot = 0;
  let spin = 0.03;
  let focus: number | null = null;
  let dpr = 1;
  let L: Layout;
  const px = new Float32Array(g.n);
  const py = new Float32Array(g.n);
  let timers: gsap.core.Tween[] = [];
  let bits: Bit[] = [];
  const MAX_BITS = innerWidth < 700 ? 220 : 420;

  function emit(x: number, y: number, n: number, speed: number) {
    for (let i = 0; i < n && bits.length < MAX_BITS; i++) {
      const kinds: Kind[] = ['shard', 'scrap', 'drop', 'tick', 'glyph', 'dot', 'shard', 'dot'];
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      const a = Math.atan2(y, x) + (Math.random() - 0.5) * 1.6;
      const v = speed * (0.4 + Math.random());
      const max = 10 + Math.floor(Math.random() * 16);
      const sc = SCRAP_COL[Math.floor(Math.random() * SCRAP_COL.length)];
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 0.8, life: max, max, kind,
        s: 0.6 + Math.random() * 0.9,
        c: kind === 'shard' ? (Math.random() < 0.7 ? '#ff5a1f' : '#ffd23c') : kind === 'tick' ? '#ffe14a' : kind === 'dot' ? ['#00c2ff', '#ff2d6f', '#ffe600'][Math.floor(Math.random() * 3)] : sc.join(','),
        ch: kind === 'glyph' ? GLYPHS[Math.floor(Math.random() * GLYPHS.length)] : SCRAP_CH[Math.floor(Math.random() * SCRAP_CH.length)] });
    }
  }

  function stepBits() {
    for (const b of bits) { b.x += b.vx; b.y += b.vy; b.vx *= 0.93; b.vy = b.vy * 0.93 + (b.kind === 'drop' ? 1.6 : 0.25); b.rot += b.vr; b.life--; }
    bits = bits.filter((b) => b.life > 0);
  }

  function drawBits(k: number) {
    for (const b of bits) {
      const al = Math.min(1, b.life / (b.max * 0.4));
      const s = b.s * k;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.globalAlpha = al;
      if (b.kind === 'shard') { // a broken strand of 2099 web
        ctx.strokeStyle = b.c; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(-22 * s, 0); ctx.lineTo(8 * s, -3 * s); ctx.lineTo(22 * s, 2 * s); ctx.stroke();
      } else if (b.kind === 'scrap') { // a cut-out letter from the zine
        const [bg, fg] = b.c.split(','); ctx.fillStyle = bg; ctx.fillRect(-15 * s, -18 * s, 30 * s, 36 * s);
        ctx.fillStyle = fg; ctx.font = `${30 * s}px Anton, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.ch, 0, 2 * s);
      } else if (b.kind === 'drop') { // noir rain
        ctx.rotate(-b.rot + 0.15); ctx.strokeStyle = 'rgba(235,235,235,.9)'; ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.moveTo(0, -14 * s); ctx.lineTo(0, 14 * s); ctx.stroke();
      } else if (b.kind === 'tick') { // a lit Brooklyn window, printed a little off register
        ctx.fillStyle = '#ff2fa0'; ctx.fillRect(-8 * s, -10 * s, 14 * s, 18 * s); ctx.fillStyle = '#22e5ff'; ctx.fillRect(-4 * s, -8 * s, 14 * s, 18 * s);
        ctx.fillStyle = b.c; ctx.fillRect(-6 * s, -9 * s, 14 * s, 18 * s); ctx.lineWidth = 2.5 * s; ctx.strokeStyle = '#07051a'; ctx.strokeRect(-6 * s, -9 * s, 14 * s, 18 * s);
      } else if (b.kind === 'glyph') { // a statistics symbol
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3 * s; ctx.font = `italic ${34 * s}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.strokeText(b.ch, 0, 0); ctx.fillText(b.ch, 0, 0);
      } else { // a halftone dot
        ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(0, 0, 7 * s, 0, TAU); ctx.fill(); ctx.lineWidth = 2 * s; ctx.strokeStyle = '#000'; ctx.stroke();
      }
      ctx.restore();
    }
  }
  let toastTimer: gsap.core.Tween | null = null;

  /* ---------- layout ---------- */

  function layout() {
    const w = innerWidth;
    const h = innerHeight;
    const portrait = h > w * 1.15;
    const short = !portrait && h < 520; // phones on their side: name left, ring right
    // the screen is budgeted top to bottom so nothing lands on anything else:
    // a row for the buttons, the name, the ring with its doors (they stick out R * 1.31), then room for the caption
    const TOP = 58, REACH = 1.31, LABEL = 30, CAP = 150;
    const pLetter = Math.min((w * 0.88) / 8 / 0.97, 64, h * 0.07);
    const pName = pLetter * 2.5;
    const R = portrait ? Math.max(60, Math.min(w * 0.4, (h - TOP - pName - 14 - LABEL - CAP - 16) / (2 * REACH)))
      : short ? Math.max(50, Math.min((h - TOP - LABEL - 6) / (2 * REACH), w * 0.2))
      : Math.min(h * 0.34, w * 0.27, (h - TOP - LABEL - 10) / (2 * REACH));
    const cx = short ? w * 0.68 : w / 2;
    const cy = portrait ? TOP + pName + 14 + R * REACH : short ? TOP + R * REACH : Math.max(h * 0.52, TOP + R * REACH);

    dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const door = DOORS.map((_, k) => {
      const a = -Math.PI / 2 + (k * TAU) / DOORS.length;
      return { x: cx + Math.cos(a) * R * 0.98, y: cy + Math.sin(a) * R * 0.98, w: R * 0.42, h: R * 0.66 };
    });
    L = { w, h, cx, cy, R, portrait, door };

    doors.forEach(({ btn }, k) => {
      const d = door[k];
      Object.assign(btn.style, {
        left: `${d.x - d.w / 2}px`, top: `${d.y - d.h / 2}px`,
        width: `${d.w}px`, height: `${d.h}px`, fontSize: `${R * 0.05}px`,
      });
    });
    placeLabels();

    // name: inside the ring on wide screens, above it on tall ones
    const letter = portrait ? pLetter
      : short ? Math.min((w * 0.4) / 8 / 0.97, h * 0.12)
      : Math.min((R * 1.45) / 8 / 0.97, R * 0.24);
    stage.style.setProperty('--letter', `${letter}px`);
    nameEl.style.left = `${short ? w * 0.25 : cx}px`;
    nameEl.style.top = `${portrait ? TOP + pName / 2 : short ? TOP + letter * 1.3 : cy}px`;

    // the charge bar: bottom centre, except sideways phones, where it sits under the name
    const bw = portrait ? w * 0.7 : short ? w * 0.38 : Math.min(w * 0.4, 520);
    Object.assign(bar.style, { width: `${bw}px`, left: `${short ? w * 0.06 : (w - bw) / 2}px`, bottom: `${portrait || short ? 16 : h * 0.06}px` });

    if (portrait) {
      const below = cy + R * REACH + LABEL + 4; // under the lowest door label
      Object.assign(narr.style, { left: '50%', top: `${below}px`, bottom: 'auto', maxWidth: '88vw' });
      gsap.set(narr, { xPercent: -50 });
    } else if (short) {
      Object.assign(narr.style, { left: `${w * 0.04}px`, top: `${TOP + letter * 2.8}px`, bottom: 'auto', maxWidth: `${w * 0.42}px` });
      gsap.set(narr, { xPercent: 0 });
    } else {
      const room = Math.max(200, cx - R * 1.2 - 48);
      Object.assign(narr.style, { left: '4vw', top: '8vh', bottom: 'auto', maxWidth: `${Math.min(room, 420)}px` });
      gsap.set(narr, { xPercent: 0 });
    }
  }

  function placeLabels() {
    if (!L) return;
    doors.forEach(({ label }, k) => {
      const d = L.door[k];
      const half = label.offsetWidth / 2;
      const x = Math.min(Math.max(d.x, half + 8), L.w - half - 8);
      label.style.left = `${x}px`;
      label.style.top = `${d.y + d.h / 2 + 4}px`;
      label.dataset.x = String(x);
    });
    // labels that land on the same line and touch get pushed apart, then kept on screen
    const ls = doors.map(({ label }) => ({ el: label, x: +label.dataset.x!, y: parseFloat(label.style.top), w: label.offsetWidth, h: label.offsetHeight }));
    for (let a = 0; a < ls.length; a++) for (let b = a + 1; b < ls.length; b++) {
      const A = ls[a], B = ls[b];
      if (Math.abs(A.y - B.y) > Math.max(A.h, B.h)) continue;
      const gap = (A.w + B.w) / 2 + 8 - Math.abs(A.x - B.x);
      if (gap <= 0) continue;
      const [lft, rgt] = A.x < B.x ? [A, B] : [B, A];
      lft.x -= gap / 2; rgt.x += gap / 2;
      lft.x = Math.max(lft.x, lft.w / 2 + 6); rgt.x = Math.min(rgt.x, L.w - rgt.w / 2 - 6);
      if (rgt.x - lft.x < (lft.w + rgt.w) / 2 + 4) rgt.y = lft.y + lft.h + 4; // still no room: stack them
    }
    ls.forEach((l) => { l.el.style.left = `${l.x}px`; l.el.style.top = `${l.y}px`; });
  }


  let resizeQueued = false;
  addEventListener('resize', () => {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => { resizeQueued = false; layout(); draw(); });
  });

  /* ---------- drag to spin ---------- */

  let dragging = false;
  let lastAngle = 0;
  const angleAt = (e: PointerEvent) => Math.atan2(e.clientY - L.cy, e.clientX - L.cx);
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastAngle = angleAt(e);
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const a = angleAt(e);
    let d = a - lastAngle;
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    lastAngle = a;
    rot += d;
    spin = Math.max(-0.4, Math.min(0.4, d));
    dragCharge += Math.min(Math.abs(d) * 0.07, 0.03);
  });
  const endDrag = () => { dragging = false; canvas.classList.remove('dragging'); };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  /* ---------- simulation and drawing ---------- */

  function focusNode() {
    if (focus === null) return null;
    const a = -Math.PI / 2 + (focus * TAU) / DOORS.length;
    const i = Math.round((a - rot) / (TAU / g.n));
    return ((i % g.n) + g.n) % g.n;
  }

  function tick() {
    if (phase === 'charge') {
      charge = Math.min(1, charge + 1 / (12 * 11) + dragCharge);
      dragCharge = 0;
      energy = 0.1 + charge * 0.8;
      fill.style.width = `${charge * 100}%`;
      if (charge >= 1) overload();
    } else if (phase === 'overload') {
      energy = 1;
    } else {
      energy = focus !== null ? 0.5 : 0.34;
    }
    if (!reduce && L) {
      const k = L.R / 300;
      if (phase === 'charge' && Math.random() < charge * 1.4) { // the ring starts shedding bits as it charges
        const i = Math.floor(Math.random() * g.n); emit(px[i], py[i], 1 + Math.floor(charge * 4), (6 + charge * 14) * k);
      }
      const f = focusNode();
      if (phase === 'hub' && f !== null && Math.random() < 0.6) emit(px[f], py[f], 2, 8 * k);
      stepBits();
    }
    if (!dragging) spin += (0.03 + energy * 0.09 - spin) * 0.08; // spins up as it charges
    rot += dragging ? 0 : spin * (reduce ? 0.4 : 1);
    g.step(energy, focusNode());
  }

  function edges(color: string, dx: number, width: number) {
    ctx.beginPath();
    for (const [a, b] of g.edges) {
      ctx.moveTo(px[a] + dx, py[a]);
      ctx.lineTo(px[b] + dx, py[b]);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function draw() {
    const { w, h, cx, cy, R } = L;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const shake = reduce ? 0 : phase === 'overload' ? R * 0.045 : phase === 'charge' ? charge * charge * R * 0.02 : 0;
    ctx.translate(cx + (Math.random() - 0.5) * shake, cy + (Math.random() - 0.5) * shake);

    const k = R / 300;
    const wobble = reduce ? 0 : energy * R * 0.012;
    for (let i = 0; i < g.n; i++) {
      const a = rot + (i * TAU) / g.n;
      const r = R + (Math.random() - 0.5) * wobble;
      px[i] = Math.cos(a) * r;
      py[i] = Math.sin(a) * r;
    }

    // colour plates slightly out of register, like cheap comic printing
    const split = (reduce ? 1.5 : 1.5 + energy * 6) * k;
    const lw = Math.max(0.6, k * 0.9);
    edges('rgba(0,194,255,.6)', -split, lw);
    edges('rgba(255,45,111,.6)', split, lw);
    edges(`rgba(255,255,255,${0.3 + energy * 0.3})`, 0, lw * 0.8);

    ctx.fillStyle = '#ffe600';
    const s = 1.5 + 2.5 * k;
    for (const p of g.particles) {
      const x = px[p.a] + (px[p.b] - px[p.a]) * p.t;
      const y = py[p.a] + (py[p.b] - py[p.a]) * p.t;
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }

    for (let i = 0; i < g.n; i++) {
      const v = g.v[i];
      const r = (5 + v * 12) * k;
      const color = v > 0.75 ? '#ffe600' : v > 0.4 ? '#ff2d6f' : '#00c2ff';
      ctx.beginPath(); ctx.arc(px[i] - split, py[i], r, 0, TAU); ctx.fillStyle = 'rgba(0,194,255,.7)'; ctx.fill();
      ctx.beginPath(); ctx.arc(px[i] + split, py[i], r, 0, TAU); ctx.fillStyle = 'rgba(255,45,111,.7)'; ctx.fill();
      ctx.beginPath(); ctx.arc(px[i], py[i], r, 0, TAU); ctx.fillStyle = color; ctx.fill();
      ctx.lineWidth = Math.max(1.5, 2.5 * k); ctx.strokeStyle = '#000'; ctx.stroke();
    }
    drawBits(k);
  }

  let raf = 0;
  let last = 0;
  let acc = 0;
  function frame(t: number) {
    raf = requestAnimationFrame(frame);
    if (!last) last = t;
    acc += Math.min(t - last, 250);
    last = t;
    if (acc < TICK) return;
    acc %= TICK;
    tick();
    draw();
  }
  // stop all work while the tab is hidden
  // stop all work while the tab is hidden or a universe is open
  let paused = false;
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const go = () => { if (!raf && !paused && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : go()));

  /* ---------- story beats ---------- */

  function say(text: string) {
    narr.textContent = text;
    if (reduce) { gsap.set(narr, { opacity: 1, scale: 1 }); return; }
    gsap.fromTo(narr, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'steps(3)' });
  }

  function clearTimers() {
    timers.forEach((t) => t.kill());
    timers = [];
    toastTimer?.kill();
  }

  function startCharge() {
    clearTimers();
    phase = 'charge';
    charge = 0;
    fill.style.width = '0%';
    gsap.set([nameEl, ...doors.map((d) => d.label)], { opacity: 0 });
    doors.forEach(({ btn, label }) => { btn.style.display = 'none'; label.style.display = 'none'; });
    gsap.set(bar, { opacity: 1 });
    gsap.set(narr, { opacity: 0 });
    skip.textContent = 'Skip intro';
    timers.push(gsap.delayedCall(0.6, () => say(LINES.intro)));
    timers.push(gsap.delayedCall(4.6, () => say(LINES.drag)));
  }

  function overload() {
    if (phase !== 'charge') return;
    phase = 'overload';
    clearTimers();
    gsap.to(narr, { opacity: 0, duration: 0.1 });
    gsap.timeline()
      .set(warn, { opacity: 1 })
      .to(warn, { opacity: 0, duration: 0.17, ease: 'steps(1)', repeat: 6, yoyo: true })
      .set(warn, { opacity: 0 })
      .to(flash, { opacity: 1, duration: 0.08, ease: 'steps(1)' }, '-=0.2')
      .add(() => { burst(); showHub(true); })
      .to(flash, { opacity: 0, duration: 0.35, ease: 'steps(4)' });
  }

  // every node blows outward at once, in waves
  function burst() {
    if (reduce) return;
    const k = L.R / 300;
    bits = [];
    // not in timers: showHub clears those, and the waves must outlive it
    for (let wave = 0; wave < 3; wave++) {
      gsap.delayedCall(wave * 0.17, () => { if (phase === 'hub') for (let i = 0; i < g.n; i++) emit(px[i], py[i], wave ? 4 : 7, (wave ? 18 : 30) * k); });
    }
  }

  function showHub(animated: boolean) {
    clearTimers();
    phase = 'hub';
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* private mode */ }
    gsap.set(bar, { opacity: 0 });
    gsap.set(warn, { opacity: 0 });
    skip.textContent = 'Replay intro';
    doors.forEach(({ btn, label }) => { btn.style.display = 'block'; label.style.display = 'block'; });
    placeLabels();
    gsap.set(nameEl, { opacity: 1 });
    const move = animated && !reduce;
    const btns = doors.map((d) => d.btn);
    const labels = doors.map((d) => d.label);
    if (move) {
      gsap.fromTo(btns, { scaleY: 0, scaleX: 0.2 }, { scaleY: 1, scaleX: 1, duration: 0.33, ease: 'steps(4)', stagger: 0.08 });
      gsap.fromTo(labels, { opacity: 0 }, { opacity: 1, duration: 0.1, delay: 0.5, stagger: 0.08 });
      gsap.fromTo(letters,
        { opacity: 0, x: () => gsap.utils.random(-L.w / 2, L.w / 2), y: () => gsap.utils.random(-L.h / 2, L.h / 2), rotation: () => gsap.utils.random(-90, 90) },
        { opacity: 1, x: 0, y: 0, rotation: () => gsap.utils.random(-7, 7), duration: 0.5, ease: 'steps(6)', stagger: { each: 0.05, from: 'random' }, delay: 0.3 });
      timers.push(gsap.delayedCall(1.4, () => say(LINES.hub)));
    } else {
      gsap.set(btns, { scale: 1 });
      gsap.set(labels, { opacity: 1 });
      gsap.set(letters, { opacity: 1, x: 0, y: 0, rotation: () => gsap.utils.random(-7, 7) });
      say(LINES.hub);
    }
  }

  function setFocus(k: number | null) {
    focus = k;
    doors.forEach(({ btn }, i) => btn.classList.toggle('hot', i === k));
  }

  function pick(k: number) {
    const d = DOORS[k];
    const btn = doors[k].btn;
    setFocus(k);
    if (d.locked) {
      if (!reduce) gsap.fromTo(btn, { x: -6 }, { x: 6, duration: 0.05, ease: 'steps(1)', repeat: 5, yoyo: true, clearProps: 'x' });
      say(`${d.what} This door opens then.`);
      toastTimer?.kill();
      toastTimer = gsap.delayedCall(5, () => { setFocus(null); say(LINES.hub); });
      return;
    }
    location.hash = `#/${d.id}`; // the router opens the universe
    setFocus(null);
  }

  skip.addEventListener('click', () => {
    if (phase === 'hub') { startCharge(); return; }
    gsap.killTweensOf([warn, flash]);
    gsap.set(flash, { opacity: 0 });
    showHub(false);
  });

  /* ---------- start ---------- */

  layout();
  let seen = false;
  // only skip the intro when coming back within the same tab
  try { seen = sessionStorage.getItem(SEEN_KEY) === '1'; } catch { /* private mode */ }
  if (opts.skipIntro) showHub(false);
  else if (seen || reduce) showHub(!reduce);
  else startCharge();
  draw();
  go();

  return {
    pause() { paused = true; stop(); stage.hidden = true; },
    resume() { paused = false; stage.hidden = false; layout(); placeLabels(); draw(); go(); },
  };
}
