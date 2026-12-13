import { buildPath, neighbors, trivialCase } from './common';
import { MinHeap } from './heap';
import type { Algorithm, SearchEvent } from './types';

/** Dijkstra: priority queue keyed by g(n), the cost from the start. Optimal for non-negative weights. */
export const dijkstra: Algorithm = (p) => {
  const t = trivialCase(p); if (t) return t;
  const size = p.rows * p.cols, dist = new Float64Array(size).fill(Infinity), parent = new Int32Array(size).fill(-1);
  const done = new Uint8Array(size), heap = new MinHeap(), events: SearchEvent[] = []; let visited = 0, maxF = 1, tick = 0;
  dist[p.start] = 0; heap.push(p.start, 0, tick++);
  while (heap.size) {
    const cur = heap.pop();
    if (done[cur]) continue; // stale entry (lazy deletion)
    done[cur] = 1; visited++; events.push({ kind: 'visit', idx: cur });
    if (cur === p.goal) return { found: true, path: buildPath(parent, p.start, p.goal), visitedCount: visited, maxFrontier: maxF, events };
    for (const n of neighbors(p, cur)) {
      const nd = dist[cur] + p.cells[n];
      if (nd < dist[n]) { dist[n] = nd; parent[n] = cur; heap.push(n, nd, tick++); events.push({ kind: 'frontier', idx: n }); }
    }
    maxF = Math.max(maxF, heap.size);
  }
  return { found: false, path: [], visitedCount: visited, maxFrontier: maxF, events };
};
