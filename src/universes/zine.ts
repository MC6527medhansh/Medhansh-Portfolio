import gsap from 'gsap';
import './zine.css';
import { GEOTAB, SPREADS, type Spread } from '../data/geotab';
import { TICK, backButton, grainTile, onEnter, reduceMotion, seeded } from './common';

// Earth-Zine: Geotab, as a photocopied punk zine.
// Black toner, one fluorescent pink overprint that never lines up, cut paper and tape.
// The page is "printed" by a copier light on entry; each spread is slapped down as you reach it.

type Node = [x: number, y: number, label: string];
const DIAGRAMS: Record<Spread['id'], { nodes: Node[]; edges: [number, number, string?][]; crossed?: number }> = {
  health: {
    nodes: [[180, 36, 'Customer data'], [180, 124, 'Build 7 tables'], [180, 212, 'Score the month'], [180, 300, 'Publish in one transaction'], [180, 392, 'Production']],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
  sales: {
    nodes: [[180, 32, 'New Salesforce leads'], [180, 100, 'Rank with SQL'], [180, 170, 'Research agent'],
      [40, 268, 'Company'], [110, 300, 'Events'], [180, 268, 'Fleet'], [250, 300, 'Contacts'], [320, 268, 'Rivals'],
      [180, 400, 'Brief before work']],
    edges: [[0, 1], [1, 2], [2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [3, 8], [4, 8], [5, 8], [6, 8], [7, 8]],
  },
  revbot: {
    nodes: [[180, 36, 'AI drafts a change'], [180, 120, 'Exact preview'], [180, 204, 'You approve'], [180, 288, 'Hash still matches?'], [90, 396, 'Write'], [275, 396, 'Blocked']],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4, 'yes'], [3, 5, 'changed']],
  },
  churn: {
    nodes: [[180, 40, '4 notebooks by hand'], [180, 148, 'Scheduled pipeline'], [180, 256, 'Existing model runs'], [180, 364, 'Predictions loaded']],
    edges: [[0, 1], [1, 2], [2, 3]],
    crossed: 0,
  },
};

// a hand-drawn line: a slight bow and a wobble, never ruler-straight
function rough(r: () => number, x1: number, y1: number, x2: number, y2: number) {
  const mx = (x1 + x2) / 2 + (r() - 0.5) * 6, my = (y1 + y2) / 2 + (r() - 0.5) * 6;
  const j = () => (r() - 0.5) * 2.5;
  return `M${(x1 + j()).toFixed(1)} ${(y1 + j()).toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${(x2 + j()).toFixed(1)} ${(y2 + j()).toFixed(1)}`;
}

function diagram(id: Spread['id']) {
  const d = DIAGRAMS[id], r = seeded(id.length * 97 + 13);
  const small = id === 'sales';
  const fs = small ? 12 : 15;
  const box = (n: Node) => { const w = n[2].length * fs * 0.62 + 22, h = small ? 30 : 38; return { x: n[0] - w / 2, y: n[1] - h / 2, w, h }; };
  let ink = '', paper = '', text = '';
  for (const [a, b, label] of d.edges) {
    const A = box(d.nodes[a]), B = box(d.nodes[b]);
    const x1 = d.nodes[a][0], y1 = A.y + A.h, x2 = d.nodes[b][0], y2 = B.y - 4;
    ink += `<path class="z-ink" d="${rough(r, x1, y1, x2, y2)}" marker-end="url(#z-arrow)"/>`;
    if (label) text += `<text class="z-edge" x="${(x1 + x2) / 2 + (x2 > x1 ? 10 : -10)}" y="${(y1 + y2) / 2}" text-anchor="${x2 > x1 ? 'start' : 'end'}">${label}</text>`;
  }
  d.nodes.forEach((n) => {
    const b = box(n), rot = ((r() - 0.5) * 4).toFixed(1);
    paper += `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" transform="rotate(${rot} ${n[0]} ${n[1]})"/>`;
    const c = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]];
    for (let k = 0; k < 4; k++) { const p = c[k], q = c[(k + 1) % 4]; ink += `<path class="z-ink" d="${rough(r, p[0], p[1], q[0], q[1])}"/>`; }
    text += `<text x="${n[0]}" y="${n[1] + fs * 0.36}" font-size="${fs}" text-anchor="middle">${n[2]}</text>`;
  });
  if (d.crossed !== undefined) {
    const b = box(d.nodes[d.crossed]);
    ink += `<path class="z-ink z-pink" d="${rough(r, b.x - 8, b.y - 6, b.x + b.w + 8, b.y + b.h + 6)}"/><path class="z-ink z-pink" d="${rough(r, b.x + b.w + 8, b.y - 6, b.x - 8, b.y + b.h + 6)}"/>`;
  }
  return `<svg class="z-diagram" viewBox="0 0 360 430" role="img" aria-label="Diagram: ${d.nodes.map((n) => n[2]).join(', then ')}">
    <defs><marker id="z-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z"/></marker></defs>
    <g class="z-paper">${paper}</g><g class="z-lines">${ink}</g><g class="z-text">${text}</g></svg>`;
}

const LETTERS = 'GEOTAB'.split('');
// numbers get a stroke of yellow highlighter
const mark = (p: string) => p.replace(/(\d[\d,.]*(?:\+|%|K\+?)?)/g, '<mark>$1</mark>');

export function mountZine(root: HTMLElement, onBack: () => void) {
  const reduce = reduceMotion();
  const r = seeded(4);
  const page = document.createElement('section');
  page.className = 'zine';
  page.setAttribute('aria-labelledby', 'z-title');
  page.style.setProperty('--grain', grainTile(160, 0.22, true));
  page.innerHTML = `
    <div class="z-content">
      <header class="z-hero">
        <p class="z-earth">Earth-Zine</p>
        <h2 class="z-title" id="z-title" aria-label="Geotab">${LETTERS.map((l, i) => `<span class="z-l v${i}" aria-hidden="true">${l}</span>`).join('')}</h2>
        <p class="z-tape">${GEOTAB.role}. ${GEOTAB.where}, ${GEOTAB.when}.</p>
        <p class="z-scrawl">4 things I built here. Health Score first.</p>
        <div class="z-scan" aria-hidden="true"></div>
        <div class="z-scrap blue s1" aria-hidden="true"></div>
      </header>
      ${SPREADS.map((s) => `
      <article class="z-spread z-${s.id}" aria-labelledby="z-${s.id}">
        <div class="z-scrap ${['red', 'blue', 'red', 'blue'][SPREADS.indexOf(s)]}" aria-hidden="true"></div>
        <div class="z-words">
          <h3 class="z-h" id="z-${s.id}">${s.title}</h3>
          <p class="z-note">${s.note}</p>
          <div class="z-body">${s.body.map((p) => `<p style="--r:${((r() - 0.5) * 1.6).toFixed(2)}deg">${mark(p)}</p>`).join('')}</div>
        </div>
        <div class="z-side">
          ${diagram(s.id)}
          <ul class="z-stats">${s.stats.map((t) => `<li style="--r:${((r() - 0.5) * 16).toFixed(1)}deg"><b>${t.n}</b><span>${t.label}</span></li>`).join('')}</ul>
        </div>
      </article>`).join('')}
      <div class="z-foot"></div>
    </div>`;
  root.appendChild(page);
  backButton(page, 'z-back', onBack);

  const letters = [...page.querySelectorAll<HTMLElement>('.z-l')];
  const base = letters.map(() => (r() - 0.5) * 10);
  const setLetters = (jitter: number) => letters.forEach((l, i) => (l.style.transform = `rotate(${(base[i] + (Math.random() - 0.5) * jitter).toFixed(2)}deg) translateY(${i % 2 ? 4 : -4}px)`));
  setLetters(0);

  // the cut letters boil: a new tiny wobble every second frame (6 times a second)
  // Different parts of the page move at different frame rates, like a collage animated by hand:
  // letters on twos (6 fps), marker notes on threes (4 fps), stamps on fours (3 fps).
  const notes = [...page.querySelectorAll<HTMLElement>('.z-note, .z-scrawl')];
  const stamps = [...page.querySelectorAll<HTMLElement>('.z-stats li')];
  let f = 0;
  const timer = reduce ? 0 : window.setInterval(() => {
    if (document.hidden) return;
    f++;
    if (f % 2 === 0) setLetters(2.4);
    if (f % 3 === 0) notes.forEach((n) => (n.style.translate = `${((Math.random() - 0.5) * 3).toFixed(1)}px ${((Math.random() - 0.5) * 3).toFixed(1)}px`));
    if (f % 4 === 0) stamps.forEach((n) => (n.style.rotate = `${((Math.random() - 0.5) * 3).toFixed(1)}deg`));
  }, TICK);

  // prepare the line drawings so they can be drawn in when their spread arrives
  const prep = (svg: Element) => svg.querySelectorAll<SVGPathElement>('.z-ink').forEach((p) => { const L = p.getTotalLength(); p.style.strokeDasharray = `${L}`; p.style.strokeDashoffset = reduce ? '0' : `${L}`; });
  page.querySelectorAll('.z-diagram').forEach(prep);

  if (!reduce) {
    const hero = page.querySelector('.z-hero') as HTMLElement;
    // the copier light passes over the page and leaves it printed
    gsap.fromTo(hero, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'steps(11)' });
    gsap.fromTo(page.querySelector('.z-scan'), { top: '-20%' }, { top: '110%', duration: 0.9, ease: 'steps(11)' });
    gsap.from(letters, { scale: 1.6, opacity: 0, duration: 0.25, ease: 'steps(3)', stagger: 0.08, delay: 0.9 });
    page.querySelectorAll<HTMLElement>('.z-spread').forEach((s) => (s.style.visibility = 'hidden'));
  }

  const stop = onEnter(page, [...page.querySelectorAll('.z-spread')], (el) => {
    if (reduce) return;
    const s = el as HTMLElement;
    s.style.visibility = 'visible';
    const tl = gsap.timeline();
    tl.from(s.querySelector('.z-h'), { scale: 1.35, rotation: -6, opacity: 0, duration: 0.25, ease: 'steps(3)' })
      .from(s.querySelector('.z-note'), { opacity: 0, duration: 0.17, ease: 'steps(2)' })
      .from(s.querySelectorAll('.z-body p'), { x: -30, opacity: 0, duration: 0.17, ease: 'steps(2)', stagger: 0.12 }, '<')
      .to(s.querySelectorAll('.z-ink'), { strokeDashoffset: 0, duration: 0.5, ease: 'steps(6)', stagger: 0.04 }, 0.2)
      .from(s.querySelectorAll('.z-stats li'), { scale: 1.8, opacity: 0, duration: 0.17, ease: 'steps(2)', stagger: 0.15 }, '>-0.2');
  }, 0.2);

  return () => {
    clearInterval(timer);
    stop();
    gsap.killTweensOf(page.querySelectorAll('*'));
    page.remove();
  };
}
