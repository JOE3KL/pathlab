import { WALL, type CoreResult, type SearchProblem } from './types';

/** 4-connected neighbours in fixed order: up, right, down, left. Walls are excluded. */
export function neighbors(p: SearchProblem, idx: number): number[] {
  const r = Math.floor(idx / p.cols), c = idx % p.cols, out: number[] = [];
  if (r > 0) out.push(idx - p.cols);
  if (c < p.cols - 1) out.push(idx + 1);
  if (r < p.rows - 1) out.push(idx + p.cols);
  if (c > 0) out.push(idx - 1);
  return out.filter((n) => p.cells[n] !== WALL);
}
export function manhattan(p: SearchProblem, a: number, b: number): number {
  return Math.abs(Math.floor(a / p.cols) - Math.floor(b / p.cols)) + Math.abs((a % p.cols) - (b % p.cols));
}
export function buildPath(parent: Int32Array, start: number, goal: number): number[] {
  const path: number[] = [];
  for (let n = goal; n !== -1; n = parent[n]) { path.push(n); if (n === start) break; }
  return path.reverse();
}
export const emptyResult = (): CoreResult => ({ found: false, path: [], visitedCount: 0, maxFrontier: 0, events: [] });
/** Handles invalid input and the trivial start === goal case. Returns null when the search must run. */
export function trivialCase(p: SearchProblem): CoreResult | null {
  if (p.cells[p.start] === WALL || p.cells[p.goal] === WALL) return emptyResult();
  if (p.start === p.goal) {
    return { found: true, path: [p.start], visitedCount: 1, maxFrontier: 1, events: [{ kind: 'visit', idx: p.start }] };
  }
  return null;
}
