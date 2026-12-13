import { useCallback, useRef, useState } from 'react';
import { WALL } from '../algorithms';
import { COLS, ROWS, WEIGHT, blank, buildPreset, type PresetId } from '../utils/grid';

export type Tool = 'wall' | 'weight' | 'erase';
const idx = (r: number, c: number) => r * COLS + c;

export function useGrid() {
  const [cells, setCells] = useState<number[]>(blank);
  const [start, setStart] = useState(idx(12, 5));
  const [goal, setGoal] = useState(idx(12, COLS - 6));
  const [tool, setTool] = useState<Tool>('wall');
  const drag = useRef<'start' | 'goal' | 'paint' | null>(null);
  const paint = useRef(1);

  const paintCell = useCallback((i: number) => {
    setCells((prev) => (prev[i] === paint.current ? prev : prev.map((v, k) => (k === i ? paint.current : v))));
  }, []);

  const down = useCallback((i: number) => {
    if (i === start) { drag.current = 'start'; return; }
    if (i === goal) { drag.current = 'goal'; return; }
    const cur = cells[i], target = tool === 'wall' ? WALL : tool === 'weight' ? WEIGHT : 1;
    paint.current = cur === target ? 1 : target; // clicking an already-painted cell erases
    drag.current = 'paint'; paintCell(i);
  }, [cells, goal, start, tool, paintCell]);

  const enter = useCallback((i: number) => {
    const d = drag.current;
    if (d === 'paint') { if (i !== start && i !== goal) paintCell(i); return; }
    if (d === 'start' && i !== goal) { setStart(i); setCells((p) => (p[i] === WALL ? p.map((v, k) => (k === i ? 1 : v)) : p)); }
    if (d === 'goal' && i !== start) { setGoal(i); setCells((p) => (p[i] === WALL ? p.map((v, k) => (k === i ? 1 : v)) : p)); }
  }, [goal, start, paintCell]);

  const up = useCallback(() => { drag.current = null; }, []);
  const loadPreset = useCallback((id: PresetId) => setCells(buildPreset(id, start, goal)), [start, goal]);
  const clearWalls = useCallback(() => setCells(blank()), []);
  return { cells, start, goal, tool, setTool, down, enter, up, loadPreset, clearWalls, rows: ROWS, cols: COLS };
}
