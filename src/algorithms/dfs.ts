import { buildPath, neighbors, trivialCase } from './common';
import type { Algorithm, SearchEvent } from './types';

/** Iterative Depth-First Search: explicit stack. Finds *a* path, not necessarily the shortest. */
export const dfs: Algorithm = (p) => {
  const t = trivialCase(p); if (t) return t;
  const size = p.rows * p.cols, parent = new Int32Array(size).fill(-1), done = new Uint8Array(size);
  const stack: [number, number][] = [[p.start, -1]], events: SearchEvent[] = []; let visited = 0, maxF = 1;
  while (stack.length) {
    const [cur, from] = stack.pop()!;
    if (done[cur]) continue;
    done[cur] = 1; parent[cur] = from; visited++; events.push({ kind: 'visit', idx: cur });
    if (cur === p.goal) return { found: true, path: buildPath(parent, p.start, p.goal), visitedCount: visited, maxFrontier: maxF, events };
    // Reverse so that "up" is explored first.
    const ns = neighbors(p, cur).filter((n) => !done[n]).reverse();
    for (const n of ns) { stack.push([n, cur]); events.push({ kind: 'frontier', idx: n }); }
    maxF = Math.max(maxF, stack.length);
  }
  return { found: false, path: [], visitedCount: visited, maxFrontier: maxF, events };
};
