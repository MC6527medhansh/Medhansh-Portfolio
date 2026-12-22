// A ring-shaped graph that runs a toy version of message passing:
// each step, a node becomes a mix of its own value and its neighbours' average.

export interface Particle { a: number; b: number; t: number; speed: number; }

export class RingGraph {
  readonly n: number;
  readonly v: Float32Array;
  readonly edges: [number, number][] = [];
  private readonly nb: number[][];
  particles: Particle[] = [];

  constructor(n = 30, hops = [1, 6, 13]) {
    this.n = n;
    this.v = new Float32Array(n).fill(0.1);
    this.nb = Array.from({ length: n }, () => []);
    for (let i = 0; i < n; i++) {
      for (const k of hops) {
        const j = (i + k) % n;
        this.edges.push([i, j]);
        this.nb[i].push(j);
        this.nb[j].push(i);
      }
    }
  }

  /** One round of message passing. `focus` lights up nodes near a hovered door. */
  step(energy: number, focus: number | null) {
    const { n, v, nb } = this;
    const next = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let sum = 0;
      for (const j of nb[i]) sum += v[j];
      next[i] = Math.max(0, 0.35 * v[i] + 0.5 * (sum / nb[i].length) - 0.06);
    }
    const sparks = 1 + Math.floor(energy * 3);
    for (let k = 0; k < sparks; k++) {
      const i = Math.floor(Math.random() * n);
      next[i] = Math.min(1, next[i] + 0.55 + energy * 0.4);
    }
    if (focus !== null) {
      for (let d = -2; d <= 2; d++) {
        const i = (((focus + d) % n) + n) % n;
        next[i] = Math.min(1, next[i] + 0.35);
      }
    }
    v.set(next);

    const newParticles = 2 + Math.floor(energy * 16) + (focus !== null ? 4 : 0);
    for (let k = 0; k < newParticles && this.particles.length < 220; k++) {
      const [a, b] = this.edges[Math.floor(Math.random() * this.edges.length)];
      this.particles.push({ a, b, t: 0, speed: 0.12 + Math.random() * 0.18 + energy * 0.3 });
    }
    this.particles = this.particles.filter((p) => (p.t += p.speed) < 1);
  }
}
