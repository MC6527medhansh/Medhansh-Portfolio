export interface Door {
  id: string;
  style: string; // CSS class for the door's universe texture
  name: string;
  what: string; // shown when the door is picked
  locked?: boolean;
}

// Order is the order around the ring, clockwise from the top.
export const DOORS: Door[] = [
  { id: 'ubc', style: 'd-2099', name: 'Earth-UBC', what: 'Who I am, minus the resume voice.' },
  { id: 'zine', style: 'd-zine', name: 'Earth-Zine: Geotab', what: 'Eight months at Geotab. Real data, real users, real pipelines.' },
  { id: 'noir', style: 'd-noir', name: 'Earth-Noir: Research', what: 'Three labs, three case files. Some of it redacted, which is half the fun.' },
  { id: 'projects', style: 'd-brooklyn', name: 'Earth-Brooklyn: Projects', what: 'Four side projects, explained so they actually make sense.' },
  { id: 'rbc', style: 'd-locked', name: 'Incoming: RBC', what: 'Incoming Data Scientist Intern at RBC, January 2027.', locked: true },
];
