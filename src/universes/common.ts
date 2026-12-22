// Small helpers shared by the universe pages.

export const TICK = 1000 / 12; // the whole site moves "on twos": 12 frames a second

export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// On phones a fixed button sits over the text, so it slides away while you scroll down
// and comes back the moment you scroll up. The listener goes away with the page.
export function autoHide(scroller: HTMLElement, el: HTMLElement) {
  let last = 0;
  scroller.addEventListener('scroll', () => {
    const y = scroller.scrollTop;
    if (Math.abs(y - last) < 6) return;
    el.classList.toggle('is-tucked', y > last && y > 80 && innerWidth < 900);
    last = y;
  }, { passive: true });
}

export function backButton(page: HTMLElement, cls: string, onBack: () => void, scroller: HTMLElement = page) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.textContent = 'Back to the ring';
  b.addEventListener('click', onBack);
  page.appendChild(b);
  b.focus({ preventScroll: true });
  autoHide(scroller, b);
  return b;
}

// Runs cb once for each element the first time it scrolls into view inside root.
export function onEnter(root: HTMLElement, els: Element[], cb: (el: Element) => void, threshold = 0.25) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); cb(e.target); }
  }, { root, threshold });
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

// A seeded random source, so drawings look the same on every visit.
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296);
}

// Film grain, drawn once into a small tile and used as a CSS background.
export function grainTile(size: number, alpha: number, dark: boolean) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const id = g.createImageData(size, size);
  for (let i = 0; i < id.data.length; i += 4) {
    const v = dark ? 0 : 255;
    id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
    id.data[i + 3] = Math.random() < 0.5 ? Math.random() * alpha * 255 : 0;
  }
  g.putImageData(id, 0, 0);
  return `url(${c.toDataURL()})`;
}
