import { buildPath, manhattan, neighbors, trivialCase } from './common';
import { MinHeap } from './heap';
import type { Algorithm, SearchEvent } from './types';

/** Greedy Best-First: priority is only h(n). Fast, but ignores cost so far, hence no optimality guarantee. */
export const greedy: Algorithm = (p) => {
  const t = trivialCase(p); if (t) return t;
  const size = p.rows * p.cols, parent = new Int32Array(size).fill(-1), seen = new Uint8Array(size);
  const heap = new MinHeap(), events: SearchEvent[] = []; let visited = 0, maxF = 1, tick = 0;
  seen[p.start] = 1; heap.push(p.start, manhattan(p, p.start, p.goal), tick++);
  while (heap.size) {
    const cur = heap.pop(); visited++; events.push({ kind: 'visit', idx: cur });
    if (cur === p.goal) return { found: true, path: buildPath(parent, p.start, p.goal), visitedCount: visited, maxFrontier: maxF, events };
    for (const n of neighbors(p, cur)) if (!seen[n]) { seen[n] = 1; parent[n] = cur; heap.push(n, manhattan(p, n, p.goal), tick++); events.push({ kind: 'frontier', idx: n }); }
    maxF = Math.max(maxF, heap.size);
  }
  return { found: false, path: [], visitedCount: visited, maxFrontier: maxF, events };
};
