import { useEffect, useRef, useState } from 'react';
import { WALL } from '../algorithms';

const CELL = 22;
interface Props {
  rows: number; cols: number; cells: number[]; start: number; goal: number;
  marks: Uint8Array; path: Set<number>;
  onDown: (i: number) => void; onEnter: (i: number) => void; onUp: () => void;
}
const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

export function GridCanvas({ rows, cols, cells, start, goal, marks, path, onDown, onEnter, onUp }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const last = useRef(-1);
  const [cursor, setCursor] = useState(0);
  const [focused, setFocused] = useState(false);
  const keyboardDrag = useRef(false);
  const w = cols * CELL, h = rows * CELL;

  useEffect(() => {
    const ctx = ref.current!.getContext('2d')!;
    const col = { open: css('--cell-open'), line: css('--line'), wall: css('--wall'), visit: css('--visit'), front: css('--frontier'), path: css('--path'), start: css('--start'), goal: css('--goal'), weight: css('--weight') };
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < cells.length; i++) {
      const x = (i % cols) * CELL, y = Math.floor(i / cols) * CELL;
      let fill = col.open;
      if (cells[i] === WALL) fill = col.wall;
      else if (marks[i] === 2) fill = col.visit;
      else if (marks[i] === 1) fill = col.front;
      if (path.has(i)) fill = col.path;
      ctx.fillStyle = fill; ctx.fillRect(x, y, CELL, CELL);
      if (cells[i] > 1 && !path.has(i)) { // weight shown as an amber inset whose size grows with cost
        const s = 4 + Math.min(cells[i], 9);
        ctx.fillStyle = col.weight; ctx.globalAlpha = 0.85; ctx.fillRect(x + (CELL - s) / 2, y + (CELL - s) / 2, s, s); ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = col.line; ctx.strokeRect(x + 0.5, y + 0.5, CELL, CELL);
    }
    for (const [i, color, label] of [[start, col.start, 'S'], [goal, col.goal, 'G']] as const) {
      const x = (i % cols) * CELL, y = Math.floor(i / cols) * CELL;
      ctx.fillStyle = color; ctx.fillRect(x + 1, y + 1, CELL - 1, CELL - 1);
      ctx.fillStyle = '#06101f'; ctx.font = '700 13px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, x + CELL / 2, y + CELL / 2 + 1);
    }
    if (focused) {
      const x = (cursor % cols) * CELL, y = Math.floor(cursor / cols) * CELL;
      ctx.strokeStyle = css('--accent'); ctx.lineWidth = 2; ctx.strokeRect(x + 2, y + 2, CELL - 4, CELL - 4);
    }
  }, [cells, cols, cursor, focused, goal, h, marks, path, start, w]);

  const at = (e: React.PointerEvent) => {
    const rect = ref.current!.getBoundingClientRect();
    const c = Math.floor(((e.clientX - rect.left) / rect.width) * cols), r = Math.floor(((e.clientY - rect.top) / rect.height) * rows);
    return c < 0 || r < 0 || c >= cols || r >= rows ? -1 : r * cols + c;
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    const delta = e.key === 'ArrowUp' ? -cols : e.key === 'ArrowDown' ? cols : e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (delta) {
      e.preventDefault();
      const next = Math.max(0, Math.min(rows * cols - 1, cursor + delta));
      // Prevent left/right movement from wrapping into the adjacent row.
      const bounded = e.key === 'ArrowLeft' && cursor % cols === 0 ? cursor
        : e.key === 'ArrowRight' && cursor % cols === cols - 1 ? cursor : next;
      if (bounded !== cursor) {
        setCursor(bounded);
        if (keyboardDrag.current) onEnter(bounded);
      }
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && !keyboardDrag.current) {
      e.preventDefault();
      keyboardDrag.current = true;
      onDown(cursor);
    }
  };
  const onKeyUp = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      keyboardDrag.current = false;
      onUp();
    }
  };
  return (
    <div>
    <canvas ref={ref} width={w} height={h} className="grid-canvas" role="application" tabIndex={0}
      aria-label={`Interactive pathfinding grid, ${rows} rows by ${cols} columns. Use arrow keys to move, then hold Enter or Space to drag the selected tool. Current cell: row ${Math.floor(cursor / cols) + 1}, column ${cursor % cols + 1}.`}
      onFocus={() => { setCursor(start); setFocused(true); }} onKeyDown={onKeyDown} onKeyUp={onKeyUp} onBlur={() => { setFocused(false); if (keyboardDrag.current) { keyboardDrag.current = false; onUp(); } }}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const i = at(e); last.current = i; if (i >= 0) onDown(i); }}
      onPointerMove={(e) => { const i = at(e); if (i >= 0 && i !== last.current) { last.current = i; onEnter(i); } }}
      onPointerUp={() => { last.current = -1; onUp(); }} onPointerCancel={onUp} />
      <span className="sr-only" aria-live="polite">Grid cursor: row {Math.floor(cursor / cols) + 1}, column {cursor % cols + 1}.</span>
    </div>
  );
}
