import { astar } from './astar';
import { bfs } from './bfs';
import { dfs } from './dfs';
import { dijkstra } from './dijkstra';
import { greedy } from './greedy';
import type { Algorithm, AlgorithmId, SearchProblem, SearchResult } from './types';

export * from './types';
export interface AlgorithmInfo { id: AlgorithmId; name: string; run: Algorithm; optimal: string; time: string; space: string; note: string }
export const ALGORITHMS: AlgorithmInfo[] = [
  { id: 'bfs', name: 'Breadth-First Search', run: bfs, optimal: 'Fewest steps (ignores weights)', time: 'O(V + E)', space: 'O(V)', note: 'Queue; expands in rings around the start.' },
  { id: 'dfs', name: 'Depth-First Search', run: dfs, optimal: 'No guarantee', time: 'O(V + E)', space: 'O(V)', note: 'Stack; dives deep first, so paths can be long and winding.' },
  { id: 'dijkstra', name: "Dijkstra's Algorithm", run: dijkstra, optimal: 'Minimum total cost', time: 'O((V + E) log V)', space: 'O(V)', note: 'Priority queue by cost so far g(n); handles weights.' },
  { id: 'astar', name: 'A* Search', run: astar, optimal: 'Minimum total cost (admissible h)', time: 'O((V + E) log V) worst case', space: 'O(V)', note: 'f(n) = g(n) + h(n) with Manhattan distance; usually explores far less than Dijkstra.' },
  { id: 'greedy', name: 'Greedy Best-First', run: greedy, optimal: 'No guarantee', time: 'O((V + E) log V)', space: 'O(V)', note: 'Priority by h(n) only; fast but can be misled by obstacles and weights.' },
];

export function pathCost(p: SearchProblem, path: number[]): number {
  return path.slice(1).reduce((s, i) => s + p.cells[i], 0);
}
/** Runs one algorithm. timeMs covers only the search computation (performance.now), not animation. */
export function runAlgorithm(id: AlgorithmId, p: SearchProblem): SearchResult {
  const info = ALGORITHMS.find((a) => a.id === id)!;
  const t0 = performance.now();
  const core = info.run(p);
  const timeMs = performance.now() - t0;
  return { ...core, algorithm: id, cost: core.found ? pathCost(p, core.path) : 0, timeMs };
}
