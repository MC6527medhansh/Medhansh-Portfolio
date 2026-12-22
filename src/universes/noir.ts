import gsap from 'gsap';
import './noir.css';
import { CASES, type Case } from '../data/research';
import { TICK, backButton, grainTile, onEnter, reduceMotion, seeded } from './common';

// Earth-Noir: research, as case files on a desk in a dark room.
// Rain on the window (canvas, 12 fps), light through blinds sweeping across, a flashlight on the pointer.
// Key numbers sit under redaction bars that lift when a file is opened.

const SKETCH_CAPTION: Record<Case['id'], string> = {
  chli: 'Sketch: a knowledge graph, drugs and diseases joined by what is known',
  cambridge: 'Sketch: metabolites and the reactions that join them',
  iit: 'Sketch: a crystal read as a graph of atoms and bonds',
};

const redact = (s: string) => {
  let k = 0;
  return s.replace(/\[\[(.+?)\]\]/g, (_, n) => `<span class="n-red" style="--d:${(k++ * 0.12).toFixed(2)}s">${n}</span>`);
};

// grainy black-and-white "photos" of each case's graph, drawn once
function photo(id: Case['id'], c: HTMLCanvasElement) {
  const W = 600, H = 440;
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const r = seeded(id.length * 31 + 7);
  g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, W, H);
  const light = g.createRadialGradient(W * 0.45, H * 0.4, 20, W * 0.5, H * 0.5, W * 0.7);
  light.addColorStop(0, 'rgba(255,255,255,.16)'); light.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = light; g.fillRect(0, 0, W, H);
  g.lineCap = 'round';
  const dot = (x: number, y: number, rad: number, a: number) => { g.fillStyle = `rgba(235,235,235,${a})`; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); };
  const ln = (x1: number, y1: number, x2: number, y2: number, a: number, w = 1) => { g.strokeStyle = `rgba(220,220,220,${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };

  if (id === 'chli') {
    const hubs = Array.from({ length: 7 }, () => [60 + r() * (W - 120), 50 + r() * (H - 100)]);
    const pts: number[][] = [];
    hubs.forEach((h) => { for (let i = 0; i < 22; i++) { const a = r() * 7, d = 18 + r() * 75; pts.push([h[0] + Math.cos(a) * d, h[1] + Math.sin(a) * d, hubs.indexOf(h)]); } });
    pts.forEach((p) => { const h = hubs[p[2]]; ln(p[0], p[1], h[0], h[1], 0.18); if (r() < 0.12) { const q = pts[Math.floor(r() * pts.length)]; ln(p[0], p[1], q[0], q[1], 0.12); } });
    for (let i = 0; i < hubs.length - 1; i++) ln(hubs[i][0], hubs[i][1], hubs[i + 1][0], hubs[i + 1][1], 0.35, 1.5);
    pts.forEach((p) => dot(p[0], p[1], 1.6 + r() * 1.6, 0.7));
    hubs.forEach((h) => dot(h[0], h[1], 6, 0.95));
    // chalk circle around one hub: the disease under investigation
    const t = hubs[2];
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.5;
    g.beginPath(); for (let a = 0; a < 7.2; a += 0.2) { const rr = 30 + Math.sin(a * 3) * 3 + a; const x = t[0] + Math.cos(a) * rr, y = t[1] + Math.sin(a) * rr * 0.8; if (a === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke();
  } else if (id === 'cambridge') {
    const top = Array.from({ length: 13 }, (_, i) => [50 + i * ((W - 100) / 12), 120 + (r() - 0.5) * 30]);
    const bot = Array.from({ length: 9 }, (_, i) => [80 + i * ((W - 160) / 8), 330 + (r() - 0.5) * 30]);
    bot.forEach((b) => { const n = 2 + Math.floor(r() * 3); for (let k = 0; k < n; k++) { const t = top[Math.floor(r() * top.length)]; ln(b[0], b[1], t[0], t[1], 0.3); } });
    top.forEach((t) => dot(t[0], t[1], 8, 0.9));
    bot.forEach((b, i) => { g.fillStyle = i === 5 ? '#111' : 'rgba(235,235,235,.9)'; g.strokeStyle = 'rgba(235,235,235,.9)'; g.lineWidth = 2; g.fillRect(b[0] - 9, b[1] - 9, 18, 18); g.strokeRect(b[0] - 9, b[1] - 9, 18, 18); });
    const b = bot[5]; // a blocked reaction, crossed out in chalk
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3;
    ln(b[0] - 22, b[1] - 22, b[0] + 22, b[1] + 22, 0.9, 3); ln(b[0] + 22, b[1] - 22, b[0] - 22, b[1] + 22, 0.9, 3);
  } else {
    // a small cubic lattice in perspective
    const P = (x: number, y: number, z: number) => { const s = 1 / (1 + z * 0.22); return [W / 2 + (x - 1.5) * 105 * s + z * 18, H / 2 + (y - 1.2) * 105 * s - z * 12, s]; };
    const atoms: number[][] = [];
    for (let z = 3; z >= 0; z--) for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) atoms.push([x, y, z]);
    atoms.forEach(([x, y, z]) => {
      const a = P(x, y, z);
      if (x < 3) { const b = P(x + 1, y, z); ln(a[0], a[1], b[0], b[1], 0.35 * a[2]); }
      if (y < 2) { const b = P(x, y + 1, z); ln(a[0], a[1], b[0], b[1], 0.35 * a[2]); }
      if (z < 3) { const b = P(x, y, z + 1); ln(a[0], a[1], b[0], b[1], 0.25 * a[2]); }
    });
    atoms.forEach(([x, y, z]) => { const a = P(x, y, z); dot(a[0], a[1], ((x + y + z) % 2 ? 6 : 10) * a[2], 0.55 + 0.4 * a[2]); });
  }
  // grain and vignette, like an old print
  const id2 = g.getImageData(0, 0, W, H), d = id2.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 38; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(id2, 0, 0);
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.62);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.7)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
}

export function mountNoir(root: HTMLElement, onBack: () => void) {
  const reduce = reduceMotion();
  const page = document.createElement('section');
  page.className = 'noir';
  page.setAttribute('aria-labelledby', 'n-title');
  page.style.setProperty('--grain', grainTile(140, 0.16, false));
  page.innerHTML = `
    <canvas class="n-rain" aria-hidden="true"></canvas>
    <div class="n-flash" aria-hidden="true"></div>
    <div class="n-content">
      <header class="n-hero">
        <canvas class="n-city" aria-hidden="true"></canvas>
        <p class="n-earth">Earth-Noir</p>
        <h2 class="n-title" id="n-title">Research</h2>
        <p class="n-sub">Three labs. Every case was a graph.</p>
        <nav class="n-index" aria-label="Case files">${CASES.map((c) => `<button type="button" data-go="n-case-${c.id}"><span>${c.when}</span>${c.lab}</button>`).join('')}</nav>
      </header>
      <section class="n-thread" aria-labelledby="n-thread-h">
        <h3 id="n-thread-h">The common thread</h3>
        <svg class="n-board" viewBox="0 0 900 260" aria-hidden="true">
          <path d="M150 130 C 300 40, 600 40, 750 130 M150 130 C 300 220, 450 220, 450 130 M450 130 C 450 60, 650 60, 750 130"/>
          <g><circle cx="150" cy="130" r="66"/><text x="150" y="126">Drugs and</text><text x="150" y="146">diseases</text></g>
          <g><circle cx="450" cy="130" r="66"/><text x="450" y="126">Reactions and</text><text x="450" y="146">metabolites</text></g>
          <g><circle cx="750" cy="130" r="66"/><text x="750" y="126">Atoms and</text><text x="750" y="146">bonds</text></g>
        </svg>
        <p>Three different sciences, one shape. Each problem became nodes joined by edges, and a graph neural network learned from the connections.</p>
      </section>
      ${CASES.map((c) => `
      <article class="n-case" id="n-case-${c.id}" aria-labelledby="n-${c.id}">
        <figure class="n-photo"><canvas data-id="${c.id}" role="img" aria-label="${SKETCH_CAPTION[c.id]}"></canvas><figcaption>${SKETCH_CAPTION[c.id]}</figcaption></figure>
        <div class="n-file">
          <p class="n-tab">Case file</p>
          <h3 id="n-${c.id}">${c.lab}</h3>
          <p class="n-meta">${c.role}. ${c.where}. ${c.when}.${c.extra ? `<br>${c.extra}.` : ''}</p>
          ${c.body.map((p) => `<p>${redact(p)}</p>`).join('')}
          <h4>Evidence</h4>
          <ul class="n-evidence">${c.evidence.map((e) => `<li>${e}</li>`).join('')}</ul>
          <p class="n-tools">Tools on the table: ${c.tools.join(', ')}</p>
          <span class="n-stamp" aria-hidden="true">Closed</span>
        </div>
      </article>`).join('')}
      <div class="n-foot"></div>
    </div>
    <div class="n-blinds" aria-hidden="true"></div>
    <div class="n-torch" aria-hidden="true"></div>`;
  root.appendChild(page);
  backButton(page, 'n-back', onBack);
  page.querySelectorAll<HTMLCanvasElement>('.n-photo canvas').forEach((c) => photo(c.dataset.id as Case['id'], c));

  /* ---------- rain and lightning ---------- */
  const cv = page.querySelector('.n-rain') as HTMLCanvasElement;
  const g = cv.getContext('2d')!;
  const flash = page.querySelector('.n-flash') as HTMLElement;
  let w = 0, h = 0;
  let drops: { x: number; y: number; l: number; v: number }[] = [];
  const layout = () => {
    w = innerWidth; h = innerHeight; const dpr = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    drops = Array.from({ length: w < 700 ? 110 : 240 }, (_, i) => { const near = i % 4 === 0; return { x: Math.random() * w, y: Math.random() * h, l: near ? 40 + Math.random() * 40 : 14 + Math.random() * 24, v: near ? 60 + Math.random() * 30 : 28 + Math.random() * 24 }; });
  };
  const draw = () => {
    g.clearRect(0, 0, w, h);
    for (const near of [false, true]) {
      g.strokeStyle = near ? 'rgba(235,238,242,.55)' : 'rgba(210,215,220,.32)'; g.lineWidth = near ? 1.6 : 1;
      g.beginPath();
      for (const d of drops) if ((d.l >= 40) === near) { g.moveTo(d.x, d.y); g.lineTo(d.x - d.l * 0.18, d.y + d.l); }
      g.stroke();
    }
  };
  layout(); draw();
  let next = performance.now() + 6000;
  const timer = reduce ? 0 : window.setInterval(() => {
    if (document.hidden) return;
    for (const d of drops) { d.y += d.v; d.x -= d.v * 0.18; if (d.y > h) { d.y = -d.l; d.x = Math.random() * (w + 100); } }
    draw();
    const now = performance.now();
    if (now > next) { // lightning: two hard white frames, on twos
      next = now + 9000 + Math.random() * 7000;
      gsap.fromTo(flash, { opacity: 0.55 }, { keyframes: [{ opacity: 0.1 }, { opacity: 0.4 }, { opacity: 0 }], duration: 0.34, ease: 'steps(4)' });
    }
  }, TICK);
  let rq = false;
  const onResize = () => { if (rq) return; rq = true; requestAnimationFrame(() => { rq = false; layout(); draw(); drawCity(); }); };
  addEventListener('resize', onResize);

  /* ---------- the city behind the rain, drawn once ---------- */
  const city = page.querySelector('.n-city') as HTMLCanvasElement;
  const drawCity = () => {
    const W = innerWidth, H = Math.round(innerHeight * 0.5), dpr = Math.min(devicePixelRatio || 1, 1.5);
    city.width = Math.round(W * dpr); city.height = Math.round(H * dpr);
    const c = city.getContext('2d')!; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const r = seeded(9);
    for (const [shade, hMax, wMin] of [['#151515', 0.95, 40], ['#070707', 0.7, 55]] as [string, number, number][]) {
      let x = -20;
      while (x < W) {
        const bw = wMin + r() * 90, bh = H * (0.25 + r() * hMax * 0.7);
        c.fillStyle = shade; c.fillRect(x, H - bh, bw, bh);
        if (r() < 0.3) c.fillRect(x + bw * 0.4, H - bh - 30, 4, 30); // an antenna
        for (let wy = H - bh + 12; wy < H - 10; wy += 16) for (let wx = x + 8; wx < x + bw - 10; wx += 14) {
          if (r() < 0.09) { c.fillStyle = `rgba(230,222,200,${0.25 + r() * 0.5})`; c.fillRect(wx, wy, 6, 8); c.fillStyle = shade; }
        }
        x += bw + 2;
      }
    }
  };
  drawCity();

  page.querySelectorAll<HTMLButtonElement>('.n-index button').forEach((b) => b.addEventListener('click', () => {
    page.querySelector(`#${b.dataset.go}`)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ---------- flashlight ---------- */
  const torch = (e: PointerEvent) => { page.style.setProperty('--x', `${e.clientX}px`); page.style.setProperty('--y', `${e.clientY}px`); };
  page.addEventListener('pointermove', torch);

  /* ---------- entrance and files ---------- */
  if (!reduce) {
    gsap.fromTo(page, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'steps(6)' });
    gsap.from(page.querySelectorAll('.n-earth, .n-title, .n-sub'), { opacity: 0, y: 20, duration: 0.33, ease: 'steps(4)', stagger: 0.25, delay: 0.3 });
  }
  const stop = onEnter(page, [...page.querySelectorAll('.n-case')], (el) => {
    el.classList.add('open');
    if (reduce) return;
    gsap.from(el.querySelector('.n-photo'), { x: -80, rotation: -10, opacity: 0, duration: 0.33, ease: 'steps(4)' });
    gsap.from(el.querySelector('.n-file'), { y: 60, opacity: 0, duration: 0.33, ease: 'steps(4)', delay: 0.1 });
  }, 0.3);

  return () => {
    clearInterval(timer);
    removeEventListener('resize', onResize);
    stop();
    gsap.killTweensOf(page.querySelectorAll('*'));
    gsap.killTweensOf(page);
    page.remove();
  };
}
