// The fall: a one-second drop into a universe, drawn on twos in that universe's own style.
// It covers the screen, waits until the page underneath is ready, then clears.
const TICK = 1000 / 12;
const IN = 6; // frames to cover the screen
const OUT = 5; // frames to clear it

type Draw = (g: CanvasRenderingContext2D, w: number, h: number, t: number, out: boolean) => void;

const rnd = (s: number) => () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296);

// a halftone dissolve: the cover breaks into dots that shrink to nothing
function dissolve(g: CanvasRenderingContext2D, w: number, h: number, t: number, col: string) {
  const step = 22, r = step * 0.75 * (1 - t);
  if (r < 0.6) return;
  g.fillStyle = col;
  for (let y = 0, row = 0; y < h + step; y += step, row++) for (let x = row % 2 ? step / 2 : 0; x < w + step; x += step) {
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
}

const STYLES: Record<string, Draw> = {
  // 2099: falling through a violet void, web strands rushing past from the centre
  ubc(g, w, h, t, out) {
    if (out) { dissolve(g, w, h, t, '#22054a'); return; }
    const cx = w / 2, cy = h * 0.55, D = Math.hypot(w, h);
    g.fillStyle = '#22054a'; g.beginPath(); g.arc(cx, cy, D * Math.min(1, t * 1.25), 0, 7); g.fill();
    const r = rnd(2099);
    g.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      const a = r() * Math.PI * 2, speed = 0.6 + r();
      const r1 = D * ((t * speed + r()) % 1) * 0.7, r2 = r1 + D * 0.12 * speed;
      const [x1, y1, x2, y2] = [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, cx + Math.cos(a) * r2, cy + Math.sin(a) * r2];
      g.strokeStyle = 'rgba(255,61,31,.35)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      g.strokeStyle = '#ff7a1a'; g.lineWidth = 3; g.stroke();
      g.strokeStyle = '#ffd23c'; g.lineWidth = 1; g.stroke();
    }
  },
  // punk zine: torn photocopy strips slam in from both sides, then get ripped away
  zine(g, w, h, t, out) {
    const cols = ['#ebe5d3', '#ff2d55', '#1f43ff', '#ffe14a', '#111', '#ebe5d3', '#ff2d55'];
    const n = cols.length, sh = h / n + 2, r = rnd(77);
    cols.forEach((c, i) => {
      const k = out ? t * n * 1.6 - i * 0.6 : t * n * 1.6 - i * 0.7; // each strip on its own beat
      const p = Math.max(0, Math.min(1, k));
      const dir = i % 2 ? 1 : -1;
      const x = out ? dir * p * w * 1.1 : dir * (1 - p) * w * 1.1;
      const y = i * (h / n);
      g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.04);
      g.beginPath(); g.moveTo(-20, 0);
      for (let sx = 0; sx <= w + 40; sx += 18) g.lineTo(sx, (r() - 0.5) * 8); // torn top edge
      for (let sx = w + 40; sx >= -20; sx -= 18) g.lineTo(sx, sh + (r() - 0.5) * 8); // torn bottom edge
      g.closePath(); g.fillStyle = c; g.fill();
      if (c === '#ff2d55' || c === '#1f43ff') { // halftone on the coloured strips
        g.fillStyle = 'rgba(0,0,0,.25)';
        for (let yy = 6; yy < sh; yy += 10) for (let xx = (yy / 10) % 2 ? 5 : 0; xx < w; xx += 10) { g.beginPath(); g.arc(xx, yy, 2.2, 0, 7); g.fill(); }
      }
      g.restore();
    });
  },
  // noir: the blinds slam shut in the rain, lightning, then they open on the case files
  noir(g, w, h, t, out) {
    const slats = 14, sh = h / slats, f = out ? 1 - t : Math.min(1, t * 1.3);
    g.fillStyle = '#0a0a0a';
    for (let i = 0; i < slats; i++) g.fillRect(0, i * sh, w, sh * f + 1);
    if (!out && t > 0.6 && t < 0.85) { g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, 0, w, h); } // lightning
    const r = rnd(1940);
    g.strokeStyle = 'rgba(230,230,230,.5)'; g.lineWidth = 1.4;
    for (let i = 0; i < 120; i++) {
      const x = r() * w, y = ((r() + t * 3) % 1) * h, L = 20 + r() * 40;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + L); g.stroke();
    }
  },
  // Brooklyn: comic panels pop in at random with halftone and a sound effect, then pop out
  projects(g, w, h, t, out) {
    const cols = 3, rows = 4, pw = w / cols, ph = h / rows, r = rnd(1610);
    const keys = ['#ff3b30', '#22d3ee', '#ff2fa0', '#ffd400'];
    const order = Array.from({ length: cols * rows }, (_, i) => i).sort(() => r() - 0.5);
    order.forEach((cell, k) => {
      const shown = out ? k >= t * order.length : k < t * order.length * 1.4;
      if (!shown) return;
      const x = (cell % cols) * pw, y = Math.floor(cell / cols) * ph, c = keys[cell % keys.length];
      g.fillStyle = '#07051a'; g.fillRect(x, y, pw + 1, ph + 1);
      g.fillStyle = c;
      for (let yy = y + 6; yy < y + ph; yy += 9) for (let xx = x + ((yy / 9) % 2 ? 4 : 0); xx < x + pw; xx += 9) { g.beginPath(); g.arc(xx, yy, 2.6, 0, 7); g.fill(); }
      g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(x + 3, y + 3, pw - 6, ph - 6);
      g.strokeStyle = '#07051a'; g.lineWidth = 3; g.strokeRect(x + 6, y + 6, pw - 12, ph - 12);
    });
    if (!out && t > 0.45) { // the sound effect, printed off register
      const fs = Math.min(w / 5.2, 150);
      g.save(); g.translate(w / 2, h / 2); g.rotate(-0.12);
      g.font = `${fs}px 'Dela Gothic One', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.fillStyle = '#ff2fa0'; g.fillText('WHOOSH', -6, 4); g.fillStyle = '#22e5ff'; g.fillText('WHOOSH', 6, -4);
      g.lineWidth = 8; g.strokeStyle = '#07051a'; g.strokeText('WHOOSH', 0, 0); g.fillStyle = '#ffe14a'; g.fillText('WHOOSH', 0, 0);
      g.restore();
    }
  },
};

export function fall(root: HTMLElement, id: string) {
  const draw = STYLES[id];
  let release!: () => void;
  const released = new Promise<void>((r) => (release = r));
  if (!draw) return { covered: Promise.resolve(), release: () => {}, cancel: () => {} };

  const c = document.createElement('canvas');
  c.className = 'fall';
  c.setAttribute('aria-hidden', 'true');
  root.appendChild(c);
  const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 1.5);
  c.width = w * d; c.height = h * d;
  const g = c.getContext('2d')!; g.scale(d, d);

  let frame = 0, timer = 0, gone = false;
  const paint = (t: number, out: boolean) => { g.clearRect(0, 0, w, h); draw(g, w, h, t, out); };
  const covered = new Promise<void>((resolve) => {
    timer = window.setInterval(() => {
      frame++;
      paint(Math.min(1, frame / IN), false);
      if (frame >= IN) { clearInterval(timer); resolve(); }
    }, TICK);
  });
  const cancel = () => { if (gone) return; gone = true; clearInterval(timer); c.remove(); };
  covered.then(() => released).then(() => {
    if (gone) return;
    let k = 0;
    timer = window.setInterval(() => {
      k++;
      paint(k / OUT, true);
      if (k >= OUT) cancel();
    }, TICK);
  });
  return { covered, release, cancel };
}
