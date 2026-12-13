import { WALL, type SearchProblem } from '../algorithms';

export const ROWS = 25, COLS = 40, WEIGHT = 5;
export type PresetId = 'empty' | 'corridor' | 'obstacles' | 'terrain';
export const PRESETS: { id: PresetId; label: string }[] = [
  { id: 'empty', label: 'Empty grid' }, { id: 'corridor', label: 'Narrow corridor' },
  { id: 'obstacles', label: 'Random obstacles' }, { id: 'terrain', label: 'Weighted terrain' },
];
export function seeded(seed: number) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const blank = (rows = ROWS, cols = COLS) => new Array<number>(rows * cols).fill(1);

export function buildPreset(id: PresetId, start: number, goal: number, seed = Date.now()): number[] {
  const cells = blank(), rand = seeded(seed);
  if (id === 'corridor') {
    for (let c = 8; c < COLS; c += 8) for (let r = 0; r < ROWS; r++) cells[r * COLS + c] = WALL;
    for (let c = 8, k = 0; c < COLS; c += 8, k++) cells[(k % 2 === 0 ? ROWS - 2 : 1) * COLS + c] = 1;
  } else if (id === 'obstacles') {
    cells.forEach((_, i) => { if (rand() < 0.27) cells[i] = WALL; });
  } else if (id === 'terrain') {
    cells.forEach((_, i) => { const x = rand(); if (x < 0.12) cells[i] = WALL; else if (x < 0.45) cells[i] = 2 + Math.floor(rand() * 8); });
  }
  cells[start] = 1; cells[goal] = 1;
  return cells;
}
export const toProblem = (cells: number[], start: number, goal: number): SearchProblem => ({ rows: ROWS, cols: COLS, cells, start, goal });
