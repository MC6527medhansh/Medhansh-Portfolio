import gsap from 'gsap';
import './miles.css';
import { PROJECTS, type Project, type Box } from '../data/projects';
import { backButton, onEnter, reduceMotion } from './common';
import { paintCity } from './city';

// Earth-Brooklyn: the projects as comic pages over a night city painted in the print rules of
// Miles's universe. Captions carry the explanation; the drawing is the panel art.

function ends(a: Box, b: Box) {
  const dx = b.x - a.x, dy = b.y - a.y;
  if (Math.abs(dy) > Math.abs(dx) * 0.4) { const s = Math.sign(dy) || 1; return [a.x, a.y + (s * a.h) / 2, b.x, b.y - (s * b.h) / 2]; }
  const s = Math.sign(dx) || 1; return [a.x + (s * a.w) / 2, a.y, b.x - (s * b.w) / 2, b.y];
}

function panelArt(p: Project) {
  const by = Object.fromEntries(p.boxes.map((b) => [b.id, b]));
  const [W, H] = p.view;
  let o = '';
  for (const b of p.boxes.filter((x) => x.frame))
    o += `<g data-step="${b.step}"><rect class="mm-frame" x="${b.x - b.w / 2}" y="${b.y - b.h / 2}" width="${b.w}" height="${b.h}"/><text class="mm-tag" x="${b.x - b.w / 2 + 14}" y="${b.y + b.h / 2 - 14}">${b.label}</text></g>`;
  for (const w of p.wires) {
    const [x1, y1, x2, y2] = ends(by[w.from], by[w.to]), d = `M${x1} ${y1} L${x2} ${y2}`;
    o += `<g data-step="${w.step}"><path class="mm-wire" d="${d}" marker-end="url(#mm-arrow)"/><path class="mm-flow mm-flow-r" d="${d}"/><path class="mm-flow" d="${d}"/>`;
    if (w.label) o += `<text class="mm-wl" x="${(x1 + x2) / 2 + 10}" y="${(y1 + y2) / 2 + 5}">${w.label}</text>`;
    o += '</g>';
  }
  const seen = new Set<number>();
  for (const b of p.boxes.filter((x) => !x.frame)) {
    const x = b.x - b.w / 2, y = b.y - b.h / 2;
    o += `<g data-step="${b.step}" class="mm-node">
      <rect class="mm-shade" x="${x + 9}" y="${y + 9}" width="${b.w}" height="${b.h}"/>
      <rect class="mm-box" x="${x}" y="${y}" width="${b.w}" height="${b.h}"/>
      <path class="mm-hatch" d="M${x + b.w - 26} ${y + 3} l20 ${b.h - 6} M${x + b.w - 16} ${y + 3} l12 ${Math.min(b.h - 6, 32)}"/>
      <text class="mm-l" x="${b.x}" y="${b.sub ? b.y - 3 : b.y + 6}">${b.label}</text>
      ${b.sub ? `<text class="mm-s" x="${b.x}" y="${b.y + 17}">${b.sub}</text>` : ''}`;
    if (!seen.has(b.step)) { seen.add(b.step); o += `<g class="mm-num"><circle cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y + 6}">${b.step}</text></g>`; }
    o += '</g>';
  }
  return `<svg class="mm-svg" viewBox="-24 -20 ${W + 48} ${H + 40}" role="img" aria-label="How ${p.name} works: ${p.boxes.map((b) => b.label).join(', ')}">
    <defs><pattern id="mm-dots-${p.id}" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="2.6" fill="${p.color}"/></pattern>
    <marker id="mm-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#07051a"/></marker></defs>
    <rect x="-24" y="-20" width="${W + 48}" height="${H + 40}" fill="url(#mm-dots-${p.id})" opacity=".35"/>
    ${o}</svg>`;
}

// sound-effect lettering: every letter knocked a little off, but words never break in the middle
function sfx(text: string, k0: number) {
  let k = 0;
  return text.split(' ').map((w) => `<span class="mm-w">${w.split('').map((c) => { k++; return `<span style="--r:${((k * k0) % 9) - 4}deg;--y:${((k * 53) % 7) - 3}px">${c}</span>`; }).join('')}</span>`).join(' ');
}

function page(p: Project, i: number) {
  const letters = sfx(p.name.toUpperCase(), 37);
  return `
  <article class="mm-page" id="mm-${p.id}" style="--key:${p.color}" aria-labelledby="mm-h-${p.id}">
    <div class="mm-glitch" aria-hidden="true">${[0, 1, 2].map(() => `<i>${p.name.toUpperCase()}</i>`).join('')}</div>
    <header class="mm-splash">
      <p class="mm-cap mm-when">${p.when}${p.team ? `. ${p.team}` : ''}. Page ${i + 1} of ${PROJECTS.length}.</p>
      <h3 class="mm-sfx" id="mm-h-${p.id}" aria-label="${p.name}">${letters}</h3>
      <p class="mm-cap mm-line">${p.line}</p>
    </header>
    <div class="mm-grid">
      <figure class="mm-panel mm-art">${panelArt(p)}<figcaption class="mm-cap mm-hint">Point at a caption to light up its part of the drawing.</figcaption></figure>
      <div class="mm-panel mm-stats">${(p.stats || []).map(([n, l], k) => `<p class="mm-stat" style="--t:${k % 2 ? 3 : -4}deg"><b>${n}</b><span>${l}</span></p>`).join('')}</div>
      <ol class="mm-steps">${p.steps.map((s, k) => `
        <li class="mm-panel mm-step" tabindex="0" data-step="${k + 1}">
          <span class="mm-n" aria-hidden="true">${k + 1}</span>
          <p class="mm-cap"><b>${s.title}</b>${s.text}</p>
          ${s.plain ? `<p class="mm-plain"><em>In plain words:</em> ${s.plain}</p>` : ''}
        </li>`).join('')}
      </ol>
      <div class="mm-panel mm-credits">
        <dl><dt>When</dt><dd>${p.when}</dd>${p.team ? `<dt>Team</dt><dd>${p.team}</dd>` : ''}<dt>Built with</dt><dd>${p.stack.join(', ')}</dd></dl>
        <a href="${p.link}" target="_blank" rel="noopener">${p.linkLabel}</a>
      </div>
    </div>
  </article>`;
}

export function mountMiles(root: HTMLElement, onBack: () => void) {
  const reduce = reduceMotion();
  const sec = document.createElement('section');
  sec.className = 'miles';
  sec.setAttribute('aria-labelledby', 'mm-title');
  const title = sfx('PROJECTS', 41);
  sec.innerHTML = `
    <canvas class="mm-city" aria-hidden="true"></canvas>
    <div class="mm-scroll">
      <header class="mm-hero">
        <p class="mm-cap mm-earth">Earth-Brooklyn. Meanwhile, four things I built.</p>
        <h2 class="mm-sfx mm-big" id="mm-title" aria-label="Projects">${title}</h2>
        <p class="mm-cap mm-intro">Each one is a comic page. Read the captions in order and you have the whole machine: what goes in, what happens to it and what comes out.</p>
        <nav class="mm-index" aria-label="Projects">${PROJECTS.map((p, i) => `<button type="button" data-go="mm-${p.id}" style="--key:${p.color};--t:${[-3, 2, -1, 3][i]}deg"><span>Page ${i + 1}</span>${p.name}</button>`).join('')}</nav>
      </header>
      ${PROJECTS.map(page).join('')}
      <p class="mm-cap mm-end">That is all four. Back to the ring for the other universes.</p>
    </div>`;
  root.appendChild(sec);
  const scroller = sec.querySelector<HTMLElement>('.mm-scroll')!;
  backButton(sec, 'mm-back', onBack, scroller);

  let city: ReturnType<typeof paintCity> | null = null;
  // the canvas writes signs and tags in web fonts, so wait for them first
  Promise.all(["700 16px 'Chakra Petch'", "40px 'Permanent Marker'"].map((f) => document.fonts.load(f))).catch(() => {}).then(() => {
    if (!sec.isConnected) return;
    city = paintCity(sec.querySelector('canvas')!, reduce);
  });
  scroller.addEventListener('scroll', () => city?.scroll(scroller.scrollTop / Math.max(1, scroller.scrollHeight - scroller.clientHeight)), { passive: true });

  sec.querySelectorAll<HTMLButtonElement>('.mm-index button').forEach((b) => b.addEventListener('click', () => {
    sec.querySelector(`#${b.dataset.go}`)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));

  // a caption lights its part of the drawing
  sec.querySelectorAll<HTMLElement>('.mm-page').forEach((pg) => {
    const svg = pg.querySelector('.mm-svg')!;
    const light = (n: string | null) => {
      svg.classList.toggle('lit', !!n);
      svg.querySelectorAll<SVGGElement>('g[data-step]').forEach((g) => g.classList.toggle('on', g.dataset.step === n));
      pg.querySelectorAll<HTMLElement>('.mm-step').forEach((li) => li.classList.toggle('on', li.dataset.step === n));
    };
    pg.querySelectorAll<HTMLElement>('.mm-step').forEach((li) => {
      li.addEventListener('pointerenter', () => light(li.dataset.step!)); li.addEventListener('focus', () => light(li.dataset.step!));
      li.addEventListener('pointerleave', () => light(null)); li.addEventListener('blur', () => light(null));
    });
  });

  // entrances: letters slam in on twos; panels arrive with sharp repeated copies, no blur
  const slam = (els: Element[] | NodeListOf<Element>, d = 0) => gsap.from(els, { scale: 2.2, opacity: 0, duration: 0.17, ease: 'steps(2)', stagger: 0.085, delay: d });
  const multi = (els: Element[] | NodeListOf<Element>, d = 0) => {
    const list = [...els];
    list.forEach((el, k) => gsap.delayedCall(d + k * 0.12, () => { el.classList.add('mm-multi'); gsap.delayedCall(0.17, () => el.classList.remove('mm-multi')); }));
    return gsap.from(list, { x: -70, opacity: 0, duration: 0.25, ease: 'steps(3)', stagger: 0.12, delay: d });
  };
  if (!reduce) {
    slam(sec.querySelectorAll('.mm-big span span'), 0.15);
    multi(sec.querySelectorAll('.mm-hero .mm-cap, .mm-index button'), 0.9);
  }
  const stop = onEnter(scroller, [...sec.querySelectorAll('.mm-page')], (pg) => {
    if (reduce) return;
    pg.classList.add('mm-glitching'); gsap.delayedCall(0.5, () => pg.classList.remove('mm-glitching'));
    slam(pg.querySelectorAll('.mm-sfx span span'), 0.2);
    multi(pg.querySelectorAll('.mm-splash .mm-cap, .mm-panel'), 0.5);
  }, 0.15);

  return () => {
    stop(); city?.stop();
    gsap.killTweensOf(sec.querySelectorAll('*'));
    sec.remove();
  };
}
