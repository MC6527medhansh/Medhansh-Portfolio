// Earth-Brooklyn backdrop: a night city painted live, following the print rules of Miles's universe.
// Light is dots that shrink as they fall off. Shadow is hatching that goes thick to thin.
// No soft glow and no smooth gradients. Far things are out of focus by mis-registration,
// not blur. Windows float a little off their walls. Everything moves on twos, no motion blur.
import { seeded, TICK } from './common';

const INK = '#07051a';
const SKY = ['#04061c', '#0a1440', '#0d2f5e', '#105f6a', '#1f8a78']; // top to horizon: the greenish Brooklyn night
const NEON = ['#ff2fa0', '#22e5ff', '#ffe14a', '#ff3b30'];
const SIGNS = ['DELI', 'OPEN 24H', 'BODEGA', 'PIZZA', 'LAUNDROMAT', 'CHECKS CASHED', 'TATTOO', 'NAILS', 'HARDWARE'];
const TAGS = ['MC6527', 'GNN', 'UBC', 'STATS', 'p<.05', 'σ'];

type Win = { x: number; y: number; w: number; h: number; c: string };

function layer(w: number, h: number) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  return [c, c.getContext('2d')!] as const;
}

// light: a disc of dots, big in the middle, shrinking to nothing at the edge
function dotGlow(g: CanvasRenderingContext2D, x: number, y: number, R: number, col: string, step = 6) {
  g.fillStyle = col;
  for (let dy = -R; dy <= R; dy += step) for (let dx = -R; dx <= R; dx += step) {
    const d = Math.hypot(dx, dy) / R; if (d >= 1) continue;
    const r = (1 - d) * step * 0.48; if (r < 0.5) continue;
    g.beginPath(); g.arc(x + dx + ((dy / step) % 2 ? step / 2 : 0), y + dy, r, 0, 7); g.fill();
  }
}
// light falling in a cone: dots shrink with distance from the lamp
function dotCone(g: CanvasRenderingContext2D, x: number, y: number, len: number, spread: number, col: string, step = 7) {
  g.fillStyle = col;
  for (let t = 0; t < len; t += step) {
    const half = (t / len) * spread + 4, r = (1 - t / len) * step * 0.5;
    for (let dx = -half; dx <= half; dx += step) { if (r < 0.5) continue; g.beginPath(); g.arc(x + dx + ((t / step) % 2 ? step / 2 : 0), y + t, r * (1 - Math.abs(dx) / (half + 1) * 0.6), 0, 7); g.fill(); }
  }
}
// a shadow stroke: thick at the root, thin at the tip
function taper(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, w: number) {
  const a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2, ox = Math.cos(a) * w / 2, oy = Math.sin(a) * w / 2;
  g.beginPath(); g.moveTo(x1 + ox, y1 + oy); g.lineTo(x2, y2); g.lineTo(x1 - ox, y1 - oy); g.closePath(); g.fill();
}
function hatchRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, gap: number, rnd: () => number) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = INK;
  for (let k = -h; k < w; k += gap + rnd() * 3) taper(g, x + k + h, y, x + k + h * 0.35, y + h * (0.55 + rnd() * 0.4), 2.6 + rnd() * 1.6);
  g.restore();
}
function tint(src: HTMLCanvasElement, col: string) {
  const [c, g] = layer(src.width, src.height);
  g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
  return c;
}

export function paintCity(canvas: HTMLCanvasElement, reduce: boolean) {
  const g = canvas.getContext('2d')!;
  let W = 0, H = 0, sky: HTMLCanvasElement, far: HTMLCanvasElement, farR: HTMLCanvasElement, farB: HTMLCanvasElement, mid: HTMLCanvasElement, near: HTMLCanvasElement;
  let wins: Win[] = [], signs: { x: number; y: number; t: string; c: string; fs: number }[] = [];
  let rain: number[][] = [], trainX = -1e4, nextTrain = 30, frame = 0, scrollP = 0, trackY = 0;
  const PAD = 200; // extra height so layers can slide with scroll

  function build() {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight; canvas.width = W * d; canvas.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    const rnd = seeded(1610), small = W < 700;
    const horizon = H * 0.6;

    // sky: flat bands, joined by dot screens instead of gradients
    let s; [sky, s] = layer(W, H);
    const bh = horizon / SKY.length;
    SKY.forEach((c, i) => { s.fillStyle = c; s.fillRect(0, i * bh, W, bh + 1); });
    s.fillStyle = SKY.at(-1)!; s.fillRect(0, horizon, W, H - horizon);
    for (let i = 1; i < SKY.length; i++) {
      s.fillStyle = SKY[i]; const y0 = i * bh - 46;
      for (let y = y0, row = 0; y < i * bh; y += 6, row++) { const r = ((y - y0) / 46) * 3.2; for (let x = row % 2 ? 3 : 0; x < W; x += 6) { s.beginPath(); s.arc(x, y, r, 0, 7); s.fill(); } }
    }
    s.fillStyle = '#cfe9ff'; for (let i = 0; i < 70; i++) { s.beginPath(); s.arc(rnd() * W, rnd() * horizon * 0.6, rnd() * 1.4 + 0.3, 0, 7); s.fill(); }
    dotGlow(s, W * 0.78, H * 0.16, small ? 70 : 110, '#f3f9d8', 7); // a halftone moon

    // far skyline, out of focus: drawn once, then printed in three slightly missed passes
    let f; [far, f] = layer(W, H + PAD);
    for (let x = -20; x < W + 20;) {
      const bw = 26 + rnd() * 70, bhh = 90 + rnd() * H * 0.36, top = horizon + PAD * 0.3 - bhh;
      f.fillStyle = '#2a3f86'; f.fillRect(x, top, bw, H + PAD - top);
      if (rnd() < 0.25) { f.fillRect(x + bw / 2 - 2, top - 40 - rnd() * 40, 4, 40 + 40); }
      if (rnd() < 0.2) { f.beginPath(); f.moveTo(x, top); f.lineTo(x + bw / 2, top - 30); f.lineTo(x + bw, top); f.fill(); }
      f.fillStyle = '#8fe8ff';
      for (let wy = top + 8; wy < horizon + PAD * 0.3; wy += 11) for (let wx = x + 5; wx < x + bw - 6; wx += 9) if (rnd() < 0.28) f.fillRect(wx + 2, wy - 2, 4, 5);
      x += bw + rnd() * 6;
    }
    farR = tint(far, '#ff2fa0'); farB = tint(far, '#22e5ff');

    // mid city: inked, hatched shadow sides, water towers, fire escapes, signs, lit windows with dot glow
    let m; [mid, m] = layer(W, H + PAD); wins = []; signs = [];
    const base = H * 0.8 + PAD * 0.5;
    for (let x = -30; x < W + 30;) {
      const bw = 70 + rnd() * (small ? 80 : 150), bhh = 140 + rnd() * H * 0.42, top = base - bhh;
      m.fillStyle = rnd() < 0.5 ? '#14123f' : '#1b1650'; m.fillRect(x, top, bw, H + PAD - top);
      hatchRect(m, x + bw * 0.68, top, bw * 0.32, H + PAD - top, 7, rnd);
      m.strokeStyle = INK; m.lineWidth = 3; m.strokeRect(x, top, bw, H + PAD - top);
      m.fillStyle = INK; m.fillRect(x - 4, top - 6, bw + 8, 7); // cornice
      // windows: floating a few px off the wall, some lit
      for (let wy = top + 16; wy < base - 10; wy += 22) for (let wx = x + 10; wx < x + bw * 0.66 - 12; wx += 18) {
        const lit = rnd() < 0.32, c = lit ? (rnd() < 0.6 ? '#ffe7a0' : NEON[Math.floor(rnd() * 3)]) : '#0b0a2a';
        m.fillStyle = INK; m.fillRect(wx, wy, 10, 13);
        if (lit) { dotGlow(m, wx + 7, wy + 4, 13, c, 4); wins.push({ x: wx + 3, y: wy - 3, w: 9, h: 12, c }); }
        m.fillStyle = c; m.fillRect(wx + 3, wy - 3, 9, 12);
      }
      // fire escape zigzag on the front
      if (rnd() < 0.55 && bw > 90) {
        const fx = x + 8 + rnd() * (bw * 0.4); m.strokeStyle = INK; m.lineWidth = 2;
        for (let fy = top + 30; fy < base - 30; fy += 44) {
          m.strokeRect(fx, fy, 46, 6); m.beginPath(); m.moveTo(fx + 4, fy + 6); m.lineTo(fx + 40, fy + 44); m.stroke();
          for (let r = fx; r <= fx + 46; r += 6) { m.beginPath(); m.moveTo(r, fy); m.lineTo(r, fy - 10); m.stroke(); }
        }
      }
      // water tower on the roof
      if (rnd() < 0.5) {
        const tx = x + bw * (0.2 + rnd() * 0.4), ty = top - 52;
        m.fillStyle = '#2b1d4f'; m.fillRect(tx, ty, 34, 34); hatchRect(m, tx + 20, ty, 14, 34, 4, rnd);
        m.fillStyle = INK; m.beginPath(); m.moveTo(tx - 4, ty); m.lineTo(tx + 17, ty - 18); m.lineTo(tx + 38, ty); m.fill();
        m.strokeStyle = INK; m.lineWidth = 2.5; m.strokeRect(tx, ty, 34, 34);
        for (const lx of [tx + 3, tx + 31]) { m.beginPath(); m.moveTo(lx, ty + 34); m.lineTo(lx + (lx < tx + 10 ? -4 : 4), top - 6); m.stroke(); }
        m.beginPath(); m.moveTo(tx + 3, ty + 40); m.lineTo(tx + 31, top - 8); m.moveTo(tx + 31, ty + 40); m.lineTo(tx + 3, top - 8); m.stroke();
      }
      // neon sign low on the building
      if (rnd() < 0.5) {
        const t = SIGNS[Math.floor(rnd() * SIGNS.length)], c = NEON[Math.floor(rnd() * NEON.length)], fs = small ? 13 : 16;
        signs.push({ x: x + 10, y: base - 40 - rnd() * 60, t, c, fs });
      }
      x += bw + 2 + rnd() * 10;
    }

    // near: elevated subway track, street lamps, the graffiti wall
    let n; [near, n] = layer(W, H + PAD);
    trackY = H * 0.7 + PAD * 0.7;
    n.fillStyle = INK; n.fillRect(0, trackY, W, 16); n.fillRect(0, trackY + 40, W, 8);
    n.strokeStyle = INK; n.lineWidth = 3;
    for (let x = 0; x < W; x += 34) { n.beginPath(); n.moveTo(x, trackY + 16); n.lineTo(x + 34, trackY + 40); n.moveTo(x + 34, trackY + 16); n.lineTo(x, trackY + 40); n.stroke(); }
    for (let x = 60; x < W; x += small ? 180 : 260) { n.fillRect(x, trackY + 48, 14, H + PAD); n.fillRect(x - 8, trackY + 44, 30, 8); }
    const wallY = H * 0.88 + PAD * 0.85;
    n.fillStyle = '#3a1830'; n.fillRect(0, wallY, W, H + PAD - wallY);
    n.strokeStyle = 'rgba(7,5,26,.75)'; n.lineWidth = 1.5;
    for (let y = wallY + 10, r = 0; y < H + PAD; y += 12, r++) { n.beginPath(); n.moveTo(0, y); n.lineTo(W, y); n.stroke(); for (let x = (r % 2) * 18; x < W; x += 36) { n.beginPath(); n.moveTo(x, y - 12); n.lineTo(x, y); n.stroke(); } }
    // graffiti tags: thick outline, fill, drips
    n.textBaseline = 'alphabetic';
    for (let i = 0, x = 20; x < W - 60; i++) {
      const t = TAGS[i % TAGS.length], fs = (small ? 34 : 54) + rnd() * 18, c = NEON[i % NEON.length];
      n.save(); n.translate(x, wallY + fs * 0.95 + rnd() * 10); n.rotate(-0.08 + rnd() * 0.12);
      n.font = `${fs}px 'Permanent Marker', cursive`; n.lineJoin = 'round';
      n.lineWidth = 9; n.strokeStyle = INK; n.strokeText(t, 0, 0); n.fillStyle = c; n.fillText(t, 0, 0);
      const tw = n.measureText(t).width; n.fillStyle = c;
      for (let k = 0; k < 4; k++) { const dx = rnd() * tw, dl = 10 + rnd() * 30; n.fillRect(dx, 2, 3, dl); n.beginPath(); n.arc(dx + 1.5, 2 + dl, 3, 0, 7); n.fill(); }
      n.restore(); x += tw + 40 + rnd() * 40;
    }
    for (let x = 120; x < W; x += small ? 220 : 340) { // street lamps throwing dot light
      n.fillStyle = INK; n.fillRect(x, wallY - 150, 6, 160); n.fillRect(x, wallY - 150, 40, 6);
      dotCone(n, x + 36, wallY - 142, 150, 60, 'rgba(255,231,160,.85)');
      dotGlow(n, x + 36, wallY - 144, 16, '#fff4c8', 4);
    }

    rain = Array.from({ length: small ? 90 : 200 }, () => [rnd() * W, rnd() * H, 14 + rnd() * 26, rnd() < 0.25 ? 1 : 0]);
  }

  function drawSigns(y0: number) {
    for (const s of signs) {
      if (frame % 47 === 0 && s.t.length % 3 === frame % 3) continue; // one sign blinks out now and then
      g.font = `700 ${s.fs}px 'Chakra Petch', sans-serif`;
      const w = g.measureText(s.t).width + 16, y = s.y + y0;
      g.fillStyle = INK; g.fillRect(s.x, y - s.fs - 6, w, s.fs + 12);
      g.strokeStyle = s.c; g.lineWidth = 2; g.strokeRect(s.x + 3, y - s.fs - 3, w - 6, s.fs + 6);
      g.fillStyle = s.c; g.fillText(s.t, s.x + 8, y);
    }
  }

  function draw() {
    frame++;
    const p = scrollP, o = (k: number) => -PAD * 0.3 - p * k; // each layer slides at its own rate
    g.drawImage(sky, 0, 0);
    const fy = o(40);
    g.globalAlpha = 0.55; g.drawImage(farR, -5, fy - 2); g.drawImage(farB, 5, fy + 2); g.globalAlpha = 1; g.drawImage(far, 0, fy);
    const my = o(90); g.drawImage(mid, 0, my);
    // a few windows switch on and off
    for (let i = 0; i < 3; i++) { const w = wins[(frame * 7 + i * 131) % (wins.length || 1)]; if (w && frame % 6 < 3) { g.fillStyle = '#0b0a2a'; g.fillRect(w.x, w.y + my, w.w, w.h); } }
    drawSigns(my);
    const ny = o(150);
    // the train: sharp repeated copies behind it instead of motion blur
    if (trainX > -1e3) {
      const ty = trackY + ny - 34;
      for (const [off, a] of [[-90, 0.18], [-45, 0.35], [0, 1]] as const) {
        g.globalAlpha = a;
        for (let c = 0; c < 6; c++) {
          const cx = trainX + off - c * 150; if (cx > W + 160 || cx < -160) continue;
          g.fillStyle = '#c9ced8'; g.fillRect(cx, ty, 144, 34); g.fillStyle = INK; g.fillRect(cx, ty + 27, 144, 7);
          g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(cx, ty, 144, 34);
          g.fillStyle = '#ffe7a0'; for (let wx = cx + 10; wx < cx + 134; wx += 22) g.fillRect(wx, ty + 7, 14, 12);
        }
        g.globalAlpha = 1;
      }
      for (let k = 0; k < 7; k++) { g.fillStyle = '#fff4c8'; const r = 7 - k; g.beginPath(); g.arc(trainX + 152 + k * 14, trackY + ny - 16, Math.max(r, 0.6), 0, 7); g.fill(); }
      trainX += 70;
      if (trainX - 900 > W) { trainX = -1e4; nextTrain = frame + 60 + ((frame * 13) % 60); }
    } else if (frame >= nextTrain) trainX = -160;
    g.drawImage(near, 0, ny);
    // rain: straight lines, on twos, a near layer longer and brighter
    for (const r of rain) {
      g.strokeStyle = r[3] ? 'rgba(220,245,255,.55)' : 'rgba(170,220,255,.3)'; g.lineWidth = r[3] ? 1.6 : 1;
      g.beginPath(); g.moveTo(r[0], r[1]); g.lineTo(r[0] - 2, r[1] + r[2]); g.stroke();
      r[1] += r[3] ? 64 : 40; r[0] -= 2; if (r[1] > H) { r[1] = -r[2]; r[0] = Math.random() * W; }
    }
  }

  build();
  draw();
  const onResize = () => { build(); draw(); };
  addEventListener('resize', onResize);
  let id = 0;
  if (!reduce) id = window.setInterval(() => { if (!document.hidden) draw(); }, TICK);
  return {
    scroll(p: number) { scrollP = p; if (reduce) draw(); },
    stop() { clearInterval(id); removeEventListener('resize', onResize); },
  };
}
