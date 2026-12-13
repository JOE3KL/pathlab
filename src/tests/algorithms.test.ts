import { describe, expect, it } from 'vitest';
import { ALGORITHMS, WALL, runAlgorithm, type AlgorithmId, type SearchProblem } from '../algorithms';

const make = (rows: string[], weights: Record<string, number> = {}): SearchProblem => {
  const cols = rows[0].length, cells: number[] = []; let start = 0, goal = 0;
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    const i = r * cols + c;
    if (ch === 'S') start = i; if (ch === 'G') goal = i;
    cells.push(ch === '#' ? WALL : weights[ch] ?? 1);
  }));
  return { rows: rows.length, cols, cells, start, goal };
};
const ids = ALGORITHMS.map((a) => a.id);
const valid = (p: SearchProblem, path: number[]) => path.every((n, i) => p.cells[n] !== WALL && (i === 0 || Math.abs(Math.floor(n / p.cols) - Math.floor(path[i - 1] / p.cols)) + Math.abs((n % p.cols) - (path[i - 1] % p.cols)) === 1));

/** Independent oracle: Bellman-Ford style relaxation, no shared code with the algorithms. */
function oracle(p: SearchProblem): number {
  const d = new Array(p.cells.length).fill(Infinity); d[p.start] = 0;
  for (let k = 0; k < p.cells.length; k++) {
    let changed = false;
    for (let i = 0; i < d.length; i++) if (d[i] < Infinity) {
      const r = Math.floor(i / p.cols), c = i % p.cols;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr, nc = c + dc; if (nr < 0 || nc < 0 || nr >= p.rows || nc >= p.cols) continue;
        const n = nr * p.cols + nc; if (p.cells[n] === WALL) continue;
        if (d[i] + p.cells[n] < d[n]) { d[n] = d[i] + p.cells[n]; changed = true; }
      }
    }
    if (!changed) break;
  }
  return d[p.goal];
}
function rng(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; }; }
function randomProblem(seed: number): SearchProblem {
  const rand = rng(seed), rows = 3 + Math.floor(rand() * 8), cols = 3 + Math.floor(rand() * 8);
  const cells = Array.from({ length: rows * cols }, () => (rand() < 0.25 ? WALL : 1 + Math.floor(rand() * 5)));
  const start = Math.floor(rand() * cells.length), goal = Math.floor(rand() * cells.length);
  cells[start] = 1; cells[goal] = 1;
  return { rows, cols, cells, start, goal };
}

describe('all algorithms', () => {
  it.each(ids)('%s: empty grid, direct path', (id) => {
    const r = runAlgorithm(id, make(['S...G']));
    expect(r.found).toBe(true); expect(r.path.length).toBe(5);
  });
  it.each(ids)('%s: start equals goal', (id) => {
    const p = make(['...', '.S.', '...']); p.goal = p.start;
    const r = runAlgorithm(id, p);
    expect(r.found).toBe(true); expect(r.path).toEqual([p.start]); expect(r.cost).toBe(0);
  });
  it.each(ids)('%s: blocked path is reported as not found', (id) => {
    const r = runAlgorithm(id, make(['S#G', '.#.', '.#.']));
    expect(r.found).toBe(false); expect(r.path).toEqual([]);
  });
  it.each(ids)('%s: wall on start or goal', (id) => {
    const p = make(['S.G']); p.cells[p.goal] = WALL;
    expect(runAlgorithm(id, p).found).toBe(false);
  });
  it.each(ids)('%s: returns a valid contiguous path around obstacles', (id) => {
    const p = make(['S.#....', '..#.##.', '..#..#.', '....#.G']);
    const r = runAlgorithm(id, p);
    expect(r.found).toBe(true); expect(valid(p, r.path)).toBe(true);
    expect(r.path[0]).toBe(p.start); expect(r.path.at(-1)).toBe(p.goal);
  });
  it.each(ids)('%s: single-column and single-row grids', (id) => {
    expect(runAlgorithm(id, make(['S', '.', '.', 'G'])).path.length).toBe(4);
    expect(runAlgorithm(id, make(['SG'])).path.length).toBe(2);
  });
  it('reports separate computation time and counters', () => {
    const r = runAlgorithm('bfs', make(['S...G']));
    expect(r.timeMs).toBeGreaterThanOrEqual(0); expect(r.visitedCount).toBe(5); expect(r.maxFrontier).toBeGreaterThan(0);
  });
});

describe('optimality', () => {
  it('BFS finds the fewest steps on unweighted grids', () => {
    for (let s = 1; s <= 150; s++) {
      const p = randomProblem(s); p.cells = p.cells.map((c) => (c === WALL ? WALL : 1));
      const o = oracle(p), r = runAlgorithm('bfs', p);
      expect(r.found).toBe(o < Infinity);
      if (r.found) expect(r.path.length - 1).toBe(o);
    }
  });
  it.each(['dijkstra', 'astar'] as AlgorithmId[])('%s matches the oracle on random weighted grids', (id) => {
    for (let s = 1; s <= 300; s++) {
      const p = randomProblem(s), o = oracle(p), r = runAlgorithm(id, p);
      expect(r.found).toBe(o < Infinity);
      if (r.found) { expect(r.cost).toBe(o); expect(valid(p, r.path)).toBe(true); }
    }
  });
  it('Dijkstra prefers a longer but cheaper route over weighted cells', () => {
    const p = make(['S9G', '...'], { '9': 9 });
    expect(runAlgorithm('dijkstra', p).cost).toBe(4);
    expect(runAlgorithm('bfs', p).cost).toBe(10);
  });
  it('A* explores no more nodes than Dijkstra in an open grid', () => {
    const p = make(Array.from({ length: 15 }, (_, i) => (i === 7 ? 'S' + '.'.repeat(13) + 'G' : '.'.repeat(15))));
    expect(runAlgorithm('astar', p).visitedCount).toBeLessThanOrEqual(runAlgorithm('dijkstra', p).visitedCount);
  });
  it('DFS and Greedy can return non-optimal paths (no guarantee)', () => {
    const p = make(['.....', '.S.G.', '.....']);
    const best = runAlgorithm('bfs', p).path.length;
    expect(runAlgorithm('dfs', p).path.length).toBeGreaterThan(best);
  });
  it('Greedy can be fooled by weights', () => {
    const p = make(['S99G', '....'], { '9': 9 });
    expect(runAlgorithm('greedy', p).cost).toBeGreaterThan(runAlgorithm('dijkstra', p).cost);
  });
});
