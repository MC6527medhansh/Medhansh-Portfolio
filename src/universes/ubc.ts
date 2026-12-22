import gsap from 'gsap';
import './ubc.css';
import { autoHide } from './common';

// Earth-UBC: who I am, told as a changelog, drawn in a 2099 palette.
// A canvas of red-orange web sits behind the page: two blurred layers drawn once,
// and a near layer of live strands that boil (wobble) at 12 fps and bend away from the pointer.

const TICK = 1000 / 12;

interface Strand { ax: number; ay: number; bx: number; by: number; sag: number; ox: Float32Array; oy: Float32Array; vx: Float32Array; vy: Float32Array; }

export function mountUbc(root: HTMLElement, onBack: () => void) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = document.createElement('section');
  page.className = 'ubc';
  page.setAttribute('aria-labelledby', 'ubc-name');
  page.innerHTML = `
    <canvas aria-hidden="true"></canvas>
    <div class="tone" aria-hidden="true"></div>
    <button type="button" class="back">Back to the ring</button>
    <div class="content">
      <header class="hero">
        <p class="earth">EARTH-UBC</p>
        <h2 class="u-name" id="ubc-name">${['MEDHANSH', 'CHOUBEY'].map((w) => `<span class="w"><span class="fill">${w}</span><span class="hatch" aria-hidden="true">${w}</span></span>`).join('')}</h2>
        <p class="u-cap">Statistics at UBC. Builds things people actually use.</p>
        <p class="cue" aria-hidden="true">SCROLL</p>
      </header>
      <section class="panel about" aria-labelledby="ubc-about">
        <h3 id="ubc-about">Hi, I'm Medhansh</h3>
        <div class="prose">
          <p>I study Statistics at UBC. Dean's Honor List, which I'll mention exactly once.</p>
          <p>I've done research in three labs, shipped pipelines at Geotab that people use every day and built side projects nobody asked for. They got built anyway.</p>
          <p>In January I start at RBC as a Data Scientist Intern. Bigger bank, bigger data. Seems fair.</p>
          <p class="aside">This page is my changelog. Newest at the top, like any honest release history.</p>
        </div>
      </section>
      <section class="log" aria-labelledby="ubc-log">
        <h3 class="log-h" id="ubc-log">Changelog</h3>
        <article class="panel rel next">
          <p class="ver">v2027.01<small>Upcoming</small></p>
          <div><h4>RBC</h4><p class="when">January 2027. Data Scientist Intern. Incoming.</p><ul><li><i class="t-next">Next</i>Joining RBC as a Data Scientist Intern.</li><li><i class="t-note">Note</i>Bigger bank, bigger data. Seems fair.</li></ul></div>
        </article>
        <article class="panel rel ">
          <p class="ver">v2026.05</p>
          <div><h4>Geotab</h4><p class="when">May to December 2026. Data Science Intern, Revenue Operations.</p><ul><li><i class="t-added">Added</i>The Customer Health Score. My main project. It is in production and real people use it.</li><li><i class="t-added">Added</i>Pipelines and tools the revenue team runs on every day.</li><li><i class="t-note">Note</i>Production, it turns out, has opinions.</li></ul><a href="#/zine">Read the zine</a></div>
        </article>
        <article class="panel rel ">
          <p class="ver">v2025.09</p>
          <div><h4>Centre for Heart Lung Innovation</h4><p class="when">September 2025 to April 2026. ML Research Assistant.</p><ul><li><i class="t-added">Added</i>Ranking existing drugs as candidates for rare diseases.</li><li><i class="t-fixed">Fixed</i>Two first attempts that never trained. Written up in the case file, with dignity.</li></ul><a href="#/noir">Open the case in Earth-Noir</a></div>
        </article>
        <article class="panel rel ">
          <p class="ver">v2025.07</p>
          <div><h4>University of Cambridge</h4><p class="when">July to December 2025. ML Research Assistant.</p><ul><li><i class="t-added">Added</i>Models of metabolism: reactions, metabolites and how they fit together.</li><li><i class="t-note">Note</i>Biology, but make it linear algebra.</li></ul><a href="#/noir">Open the case in Earth-Noir</a></div>
        </article>
        <article class="panel rel ">
          <p class="ver">v2025.03</p>
          <div><h4>ezCal</h4><p class="when">March 2025. Hackathon build.</p><ul><li><i class="t-added">Added</i>A Chrome extension that turns schedule screenshots into calendar events.</li><li><i class="t-award">Award</i>Best Use of a Google Product at the UBC GDSC x Launchpad Hackathon. Gemini did the reading, so that one checks out.</li></ul><a href="#/projects">See it in Earth-Brooklyn</a></div>
        </article>
        <article class="panel rel ">
          <p class="ver">v2024.09</p>
          <div><h4>UBC Sailbot and SUS</h4><p class="when">September 2024 to April 2025. Pathfinding software. Corporate relations.</p><ul><li><i class="t-added">Added</i>The function that picks a sailboat's heading from GPS and waypoints. Tested against wind, drift and other ships, in simulation first. Sensibly.</li><li><i class="t-added">Added</i>$2000 in partnerships for Science Undergraduate Society events, like Sci-Fair, UBC's largest networking event with 400+ attendees.</li></ul></div>
        </article>
        <article class="panel rel ">
          <p class="ver">v2024.07</p>
          <div><h4>IIT Delhi</h4><p class="when">July to October 2024. ML Research Intern.</p><ul><li><i class="t-added">Added</i>A model that predicts crystal properties from atoms and lattice parameters.</li><li><i class="t-note">Note</i>Tuned seven settings with Optuna. Patience, also tuned.</li></ul><a href="#/noir">Open the case in Earth-Noir</a></div>
        </article>
      </section>
      <section class="panel sys" aria-labelledby="ubc-sys">
        <h3 id="ubc-sys">System info</h3>
        <div class="school">
          <dl class="spec">
            <div><dt>Running on</dt><dd>University of British Columbia, Vancouver</dd></div>
            <div><dt>Build</dt><dd>B.Sc. in Statistics</dd></div>
            <div><dt>Status</dt><dd>Dean's Honor List. That was the one mention.</dd></div>
          </dl>
          <div class="big" aria-label="Graduating May 2028">2028<small>STABLE RELEASE, MAY</small></div>
        </div>
      </section>
      <section class="panel tools" aria-labelledby="ubc-tools">
        <h3 id="ubc-tools">Dependencies</h3>
        <p class="aside">Everything this build needs to run. Pinned, mostly.</p>
        <dl class="kit">
          <div><dt>Languages</dt><dd>Python, SQL, R, C++, Java, TypeScript, JavaScript, Bash</dd></div>
          <div><dt>Models</dt><dd>PyTorch, PyTorch Geometric, PyMC3, scikit-learn, LangGraph</dd></div>
          <div><dt>Data and pipelines</dt><dd>BigQuery, Apache Airflow, Cloud Composer, PostgreSQL, Redis, Pandas, NumPy</dd></div>
          <div><dt>Apps and services</dt><dd>FastAPI, Flask, Streamlit, React, Next.js, Docker</dd></div>
        </dl>
      </section>
      <section class="panel" aria-labelledby="ubc-reach">
        <h3 id="ubc-reach">Report a bug</h3>
        <p class="aside">Or a role, a project or a good question. I read all three.</p>
        <div class="links">
          <a class="link" href="mailto:mchoubey@student.ubc.ca"><b>Email</b><span>mchoubey@student.ubc.ca</span></a>
          <a class="link" href="https://www.linkedin.com/in/medhanshchoubey/" target="_blank" rel="noopener"><b>LinkedIn</b><span>linkedin.com/in/medhanshchoubey</span></a>
          <a class="link" href="https://github.com/MC6527medhansh" target="_blank" rel="noopener"><b>GitHub</b><span>github.com/MC6527medhansh</span></a>
        </div>
      </section>
      <div class="foot"></div>
    </div>`;
  root.appendChild(page);

  const back = page.querySelector('.back') as HTMLButtonElement;
  back.addEventListener('click', onBack);
  back.focus({ preventScroll: true });
  autoHide(page, back);

  const canvas = page.querySelector('canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const hatches = [...page.querySelectorAll<HTMLElement>('.hatch')];
  let w = 0, h = 0, dpr = 1;
  let far: HTMLCanvasElement | null = null;
  let mid: HTMLCanvasElement | null = null;
  let strands: Strand[] = [];
  const POINTS = 26;

  /* ---------- web layers ---------- */

  // a long strand through a point, at an angle, reaching past the screen edges
  const line = (x: number, y: number, a: number, len: number) => [x - Math.cos(a) * len, y - Math.sin(a) * len, x + Math.cos(a) * len, y + Math.sin(a) * len];

  function bakeLayer(count: number, blur: number, alpha: number, width: number, seed: number) {
    const c = document.createElement('canvas');
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr * 1.4); // taller, so it can drift with scroll
    const g = c.getContext('2d')!;
    g.scale(dpr, dpr);
    let s = seed;
    const r = () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296);
    g.filter = blur ? `blur(${blur}px)` : 'none';
    g.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const [x1, y1, x2, y2] = line(r() * w, r() * h * 1.4, r() * Math.PI, Math.max(w, h) * 1.2);
      g.strokeStyle = `rgba(255,${60 + r() * 70},${20 + r() * 20},${alpha})`;
      g.lineWidth = width * (0.6 + r() * 0.8);
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    }
    return c;
  }

  function makeStrands() {
    strands = [];
    let s = 7;
    const r = () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296);
    const n = w < 700 ? 13 : 20;
    for (let i = 0; i < n; i++) {
      const [ax, ay, bx, by] = line(r() * w, r() * h, (i / n) * Math.PI + r() * 0.3, Math.max(w, h) * 0.9);
      strands.push({ ax, ay, bx, by, sag: (r() - 0.3) * 40, ox: new Float32Array(POINTS), oy: new Float32Array(POINTS), vx: new Float32Array(POINTS), vy: new Float32Array(POINTS) });
    }
  }

  function layout() {
    w = innerWidth; h = innerHeight; dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    far = bakeLayer(w < 700 ? 22 : 36, 5, 0.5, 3.5, 11);
    mid = bakeLayer(w < 700 ? 16 : 26, 1.4, 0.8, 2.4, 23);
    makeStrands();
  }

  /* ---------- pointer: the near strands bend away from it ---------- */

  let px = -9999, py = -9999;
  const move = (e: PointerEvent) => { px = e.clientX; py = e.clientY; };
  const leave = () => { px = -9999; py = -9999; };
  page.addEventListener('pointermove', move);
  page.addEventListener('pointerdown', move);
  page.addEventListener('pointerleave', leave);

  let reveal = reduce ? 1 : 0; // strands shoot across the screen on entry

  function step() {
    const R = Math.min(w, h) * 0.22;
    for (const st of strands) {
      for (let i = 1; i < POINTS - 1; i++) {
        const t = i / (POINTS - 1);
        const bx = st.ax + (st.bx - st.ax) * t, by = st.ay + (st.by - st.ay) * t + Math.sin(Math.PI * t) * st.sag;
        let tx = 0, ty = 0;
        const dx = bx - px, dy = by - py, d = Math.hypot(dx, dy);
        if (d < R && d > 0.1) { const f = (R - d) * 0.7; tx = (dx / d) * f; ty = (dy / d) * f; }
        // springy: overshoot a little, then settle
        st.vx[i] = st.vx[i] * 0.55 + (tx - st.ox[i]) * 0.35;
        st.vy[i] = st.vy[i] * 0.55 + (ty - st.oy[i]) * 0.35;
        st.ox[i] += st.vx[i]; st.oy[i] += st.vy[i];
      }
    }
    if (reveal < 1) reveal = Math.min(1, reveal + 1 / 9);
  }

  function strandPath(st: Strand, jitter: number, upto: number) {
    ctx.beginPath();
    const last = Math.max(1, Math.round((POINTS - 1) * upto));
    for (let i = 0; i <= last; i++) {
      const t = i / (POINTS - 1);
      const x = st.ax + (st.bx - st.ax) * t + st.ox[i] + (Math.random() - 0.5) * jitter;
      const y = st.ay + (st.by - st.ay) * t + Math.sin(Math.PI * t) * st.sag + st.oy[i] + (Math.random() - 0.5) * jitter;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const sc = page.scrollTop;
    // far and middle layers drift slower than the page: depth
    if (far) ctx.drawImage(far, 0, -((sc * 0.08) % (h * 0.4)) * dpr);
    if (mid) ctx.drawImage(mid, 0, -((sc * 0.2) % (h * 0.4)) * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const boil = reduce ? 0 : 1;
    for (const st of strands) {
      // glow: a wide faint stroke under a thin hot one (cheaper than real blur)
      strandPath(st, 0, reveal); ctx.strokeStyle = 'rgba(255,40,0,.22)'; ctx.lineWidth = 16; ctx.stroke();
      strandPath(st, 0, reveal); ctx.strokeStyle = 'rgba(255,70,0,.35)'; ctx.lineWidth = 6; ctx.stroke();
      strandPath(st, 1.2 * boil, reveal); ctx.strokeStyle = '#ff5a1a'; ctx.lineWidth = 3; ctx.stroke();
      strandPath(st, 0.6 * boil, reveal); ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 1; ctx.stroke();
      // loose sketch lines that never sit still
      strandPath(st, 4 * boil, reveal); ctx.strokeStyle = 'rgba(255,190,90,.55)'; ctx.lineWidth = 0.8; ctx.stroke();
      strandPath(st, 3 * boil, reveal); ctx.strokeStyle = 'rgba(255,120,40,.45)'; ctx.lineWidth = 0.7; ctx.stroke();
    }
  }

  let f = 0;
  function tick() {
    if (document.hidden) return;
    step(); draw();
    if (!reduce) { f++; const o = (f % 3) * 2.5; hatches.forEach((el) => (el.style.backgroundPosition = `${o}px ${o * 0.6}px`)); }
  }

  layout();
  draw();
  const timer = window.setInterval(tick, TICK);
  let rq = false;
  const onResize = () => { if (rq) return; rq = true; requestAnimationFrame(() => { rq = false; layout(); draw(); }); };
  addEventListener('resize', onResize);

  /* ---------- entrance and panels ---------- */

  if (!reduce) {
    gsap.fromTo(page, { backgroundColor: '#ff3d1f' }, { backgroundColor: 'rgba(0,0,0,0)', duration: 0.33, ease: 'steps(4)', clearProps: 'backgroundColor' });
    gsap.fromTo(page.querySelectorAll('.u-name .w'), { x: (i) => (i ? 160 : -160), opacity: 0, skewX: -12 },
      { x: 0, opacity: 1, skewX: 0, duration: 0.42, ease: 'steps(5)', stagger: 0.12, delay: 0.15 });
    gsap.fromTo(page.querySelectorAll('.earth, .u-cap, .cue'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.25, ease: 'steps(3)', stagger: 0.1, delay: 0.55 });
  }

  const panels = [...page.querySelectorAll<HTMLElement>('.panel')];
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      if (reduce) continue;
      const left = panels.indexOf(e.target as HTMLElement) % 2 === 0;
      gsap.fromTo(e.target, { x: left ? -120 : 120, opacity: 0, scale: 0.92 }, { x: 0, opacity: 1, scale: 1, duration: 0.33, ease: 'steps(4)' });
      gsap.fromTo(e.target.querySelectorAll('h3, h4, p, .big, .link, li, .kit div, .spec div, a'), { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'steps(2)', stagger: 0.06, delay: 0.25 });
    }
  }, { root: page, threshold: 0.12 });
  panels.forEach((p) => { if (!reduce) p.style.opacity = '0'; io.observe(p); });

  return () => {
    clearInterval(timer);
    removeEventListener('resize', onResize);
    io.disconnect();
    gsap.killTweensOf(page.querySelectorAll('*'));
    page.remove();
  };
}
