import { buildPath, manhattan, neighbors, trivialCase } from './common';
import { MinHeap } from './heap';
import type { Algorithm, SearchEvent } from './types';

/**
 * A*: priority f(n) = g(n) + h(n), h = Manhattan distance.
 * Optimal here because every cell costs >= 1 and moves are 4-directional, so h never overestimates (admissible),
 * and Manhattan distance is also consistent, so a closed node never needs reopening.
 */
export const astar: Algorithm = (p) => {
  const t = trivialCase(p); if (t) return t;
  const size = p.rows * p.cols, g = new Float64Array(size).fill(Infinity), parent = new Int32Array(size).fill(-1);
  const done = new Uint8Array(size), heap = new MinHeap(), events: SearchEvent[] = []; let visited = 0, maxF = 1, tick = 0;
  g[p.start] = 0; heap.push(p.start, manhattan(p, p.start, p.goal), tick++);
  while (heap.size) {
    const cur = heap.pop();
    if (done[cur]) continue;
    done[cur] = 1; visited++; events.push({ kind: 'visit', idx: cur });
    if (cur === p.goal) return { found: true, path: buildPath(parent, p.start, p.goal), visitedCount: visited, maxFrontier: maxF, events };
    for (const n of neighbors(p, cur)) {
      const ng = g[cur] + p.cells[n];
      if (ng < g[n]) { g[n] = ng; parent[n] = cur; heap.push(n, ng + manhattan(p, n, p.goal), tick++); events.push({ kind: 'frontier', idx: n }); }
    }
    maxF = Math.max(maxF, heap.size);
  }
  return { found: false, path: [], visitedCount: visited, maxFrontier: maxF, events };
};
