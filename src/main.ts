import './style.css';
import { mountCollider } from './collider/collider';
import { DOORS } from './data/doors';
import { showUniverse } from './universe';

const app = document.getElementById('app');

if (app) {
  // Each open door has its own address, e.g. /#/zine, so links and the back button work.
  const doorFromHash = () => DOORS.find((d) => !d.locked && location.hash === `#/${d.id}`);

  const collider = mountCollider(app, { skipIntro: !!doorFromHash() });
  let close: (() => void) | null = null;

  const route = () => {
    close?.();
    close = null;
    const door = doorFromHash();
    if (door) {
      collider.pause();
      close = showUniverse(app, door, () => { location.hash = ''; });
      document.title = `${door.name} | Medhansh Choubey`;
    } else {
      collider.resume();
      document.title = 'Medhansh Choubey';
    }
  };

  addEventListener('hashchange', route);
  route();
}
