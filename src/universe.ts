import gsap from 'gsap';
import type { Door } from './data/doors';

// A universe page at its own address (#/ubc, #/zine ...).
// Built universes load on demand, so the first visit only downloads the ring.
// The rest are stubs until they are built.
type Mount = (root: HTMLElement, onBack: () => void) => () => void;
const LOADERS: Record<string, () => Promise<Mount>> = {
  ubc: () => import('./universes/ubc').then((m) => m.mountUbc),
  zine: () => import('./universes/zine').then((m) => m.mountZine),
  noir: () => import('./universes/noir').then((m) => m.mountNoir),
  projects: () => import('./universes/miles').then((m) => m.mountMiles),
};

// Returns the close function and a promise that settles once the page is on screen.
export function showUniverse(root: HTMLElement, door: Door, onBack: () => void) {
  const load = LOADERS[door.id];
  if (!load) return { close: showStub(root, door, onBack), ready: Promise.resolve() };
  let cleanup: (() => void) | null = null;
  let closed = false;
  const ready = load().then((mount) => { if (!closed) cleanup = mount(root, onBack); }).catch(() => {});
  return { close: () => { closed = true; cleanup?.(); }, ready };
}

function showStub(root: HTMLElement, door: Door, onBack: () => void) {
  const page = document.createElement('section');
  page.className = `universe u-${door.id}`;
  page.setAttribute('aria-labelledby', 'u-title');
  page.innerHTML = `
    <div class="u-tex ${door.style}"><span class="in"></span></div>
    <div class="u-body">
      <h2 id="u-title">${door.name}</h2>
      <p>${door.what}</p>
      <p class="u-note">This universe is still being built.</p>
      <button type="button" class="u-back">Back to the ring</button>
    </div>`;
  root.appendChild(page);
  const back = page.querySelector('.u-back') as HTMLButtonElement;
  back.addEventListener('click', onBack);
  back.focus({ preventScroll: true });

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.fromTo(page, { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: 0.42, ease: 'steps(5)' });
  }
  return () => page.remove();
}
