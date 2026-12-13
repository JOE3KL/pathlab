import { buildPath, neighbors, trivialCase } from './common';
import type { Algorithm, SearchEvent } from './types';

/** Breadth-First Search: FIFO queue, explores level by level. Optimal in hop count (ignores weights). */
export const bfs: Algorithm = (p) => {
  const t = trivialCase(p); if (t) return t;
  const parent = new Int32Array(p.rows * p.cols).fill(-1), seen = new Uint8Array(p.rows * p.cols);
  const queue: number[] = [p.start], events: SearchEvent[] = []; let head = 0, visited = 0, maxF = 1;
  seen[p.start] = 1;
  while (head < queue.length) {
    const cur = queue[head++]; visited++; events.push({ kind: 'visit', idx: cur });
    if (cur === p.goal) return { found: true, path: buildPath(parent, p.start, p.goal), visitedCount: visited, maxFrontier: maxF, events };
    for (const n of neighbors(p, cur)) if (!seen[n]) { seen[n] = 1; parent[n] = cur; queue.push(n); events.push({ kind: 'frontier', idx: n }); }
    maxF = Math.max(maxF, queue.length - head);
  }
  return { found: false, path: [], visitedCount: visited, maxFrontier: maxF, events };
};
