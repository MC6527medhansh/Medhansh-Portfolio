import './style.css';
import { mountCollider } from './collider/collider';
import { DOORS } from './data/doors';
import { showUniverse } from './universe';
import { fall } from './fall';

const app = document.getElementById('app');

if (app) {
  // Each open door has its own address, e.g. /#/zine, so links and the back button work.
  const doorFromHash = () => DOORS.find((d) => !d.locked && location.hash === `#/${d.id}`);

  const collider = mountCollider(app, { skipIntro: !!doorFromHash() });
  let close: (() => void) | null = null;
  let first = true; // a link opened straight into a universe skips the fall
  let token = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const open = (door: (typeof DOORS)[number]) => {
    collider.pause();
    const u = showUniverse(app, door, () => { location.hash = ''; });
    close = u.close;
    document.title = `${door.name} | Medhansh Choubey`;
    return u.ready;
  };

  const route = () => {
    close?.();
    close = null;
    const door = doorFromHash();
    const mine = ++token;
    if (door && (first || reduce)) {
      open(door);
    } else if (door) {
      // drop into the universe: cover the screen, build the page underneath, then clear
      const f = fall(app, door.id);
      close = f.cancel;
      f.covered.then(() => {
        if (mine !== token) return;
        const ready = open(door);
        const stop = close;
        close = () => { f.cancel(); stop?.(); };
        ready.then(() => requestAnimationFrame(() => f.release()));
      });
    } else {
      collider.resume();
      document.title = 'Medhansh Choubey';
    }
  };

  addEventListener('hashchange', route);
  route();
  first = false;
}
