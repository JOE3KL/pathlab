import { useEffect, useMemo, useState } from 'react';
import { ALGORITHMS, runAlgorithm, type AlgorithmId, type SearchResult } from './algorithms';
import { Analytics, Comparison } from './components/Analytics';
import { GridCanvas } from './components/GridCanvas';
import { Guide } from './components/Guide';
import { useGrid, type Tool } from './hooks/useGrid';
import { usePlayback, type Speed } from './hooks/usePlayback';
import { PRESETS, toProblem } from './utils/grid';

const TOOLS: { id: Tool; label: string }[] = [{ id: 'wall', label: 'Wall' }, { id: 'weight', label: 'Weight ×5' }, { id: 'erase', label: 'Erase' }];
const SPEEDS: Speed[] = ['slow', 'normal', 'fast', 'instant'];
type Tab = 'metrics' | 'compare' | 'guide';

export default function App() {
  const g = useGrid();
  const [algo, setAlgo] = useState<AlgorithmId>('astar');
  const [speed, setSpeed] = useState<Speed>('normal');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [compare, setCompare] = useState<SearchResult[] | null>(null);
  const [tab, setTab] = useState<Tab>('metrics');
  const pb = usePlayback(result, speed);
  const problem = useMemo(() => toProblem(g.cells, g.start, g.goal), [g.cells, g.start, g.goal]);

  useEffect(() => { setResult(null); setCompare(null); }, [problem]); // editing the map invalidates old results

  const run = () => { setResult(runAlgorithm(algo, problem)); setTab('metrics'); };
  const runAll = () => { setCompare(ALGORITHMS.map((a) => runAlgorithm(a.id, problem))); setTab('compare'); };

  const marks = useMemo(() => {
    const m = new Uint8Array(g.cells.length);
    result?.events.slice(0, pb.step).forEach((e) => { m[e.idx] = e.kind === 'visit' ? 2 : m[e.idx] || 1; });
    return m;
  }, [result, pb.step, g.cells.length]);
  const path = useMemo(() => new Set(result && pb.finished ? result.path : []), [result, pb.finished]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['SELECT', 'CANVAS', 'BUTTON', 'INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;
      if (e.code === 'Space') { e.preventDefault(); if (!result) run(); else pb.setPlaying(!pb.playing); }
      if (e.key === 'ArrowRight' && result) pb.stepForward();
      if (e.key.toLowerCase() === 'r') pb.reset();
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  });

  const status = !result ? 'Ready' : result.found ? (pb.finished ? 'Path found' : 'Searching…') : pb.finished ? 'No path exists' : 'Searching…';
  return (
    <div className="shell">
      <header>
        <h1>PathLab</h1><p>Draw a map, pick an algorithm, watch how it searches.</p>
      </header>
      <section className="bar" aria-label="Controls">
        <label>Algorithm
          <select value={algo} onChange={(e) => { setAlgo(e.target.value as AlgorithmId); setResult(null); }}>
            {ALGORITHMS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>
        <div className="seg" role="group" aria-label="Brush">{TOOLS.map((t) => <button key={t.id} aria-pressed={g.tool === t.id} onClick={() => g.setTool(t.id)}>{t.label}</button>)}</div>
        <div className="seg" role="group" aria-label="Speed">{SPEEDS.map((s) => <button key={s} aria-pressed={speed === s} onClick={() => setSpeed(s)}>{s}</button>)}</div>
        <label>Map
          <select value="" onChange={(e) => e.target.value && g.loadPreset(e.target.value as never)}>
            <option value="">Load preset…</option>{PRESETS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </label>
        <button className="ghost" onClick={g.clearWalls}>Clear walls and weights</button>
      </section>
      <section className="bar run" aria-label="Playback">
        {!result ? <button className="primary" onClick={run}>Run {ALGORITHMS.find((a) => a.id === algo)!.name}</button>
          : <button className="primary" onClick={() => pb.setPlaying(!pb.playing)} disabled={pb.finished}>{pb.playing ? 'Pause' : 'Resume'}</button>}
        <button onClick={pb.stepForward} disabled={!result || pb.finished}>Step</button>
        <button onClick={pb.reset} disabled={!result}>Restart</button>
        <button onClick={runAll}>Compare all</button>
        <span className="status" role="status">{status}{result && ` · ${pb.step}/${pb.total} events`}</span>
      </section>
      <main>
        <div className="stage">
          <GridCanvas rows={g.rows} cols={g.cols} cells={g.cells} start={g.start} goal={g.goal} marks={marks} path={path} onDown={g.down} onEnter={g.enter} onUp={g.up} />
          <ul className="legend">
            <li><i style={{ background: 'var(--start)' }} />Start (drag)</li><li><i style={{ background: 'var(--goal)' }} />Goal (drag)</li>
            <li><i style={{ background: 'var(--wall)' }} />Wall</li><li><i style={{ background: 'var(--weight)' }} />Weighted cell</li>
            <li><i style={{ background: 'var(--frontier)' }} />Frontier</li><li><i style={{ background: 'var(--visit)' }} />Visited</li><li><i style={{ background: 'var(--path)' }} />Path</li>
          </ul>
          <p className="note">Click or drag to paint with the selected brush; clicking a painted cell erases it. Space runs or pauses, → steps, R restarts.</p>
        </div>
        <aside>
          <div className="tabs" role="tablist">{(['metrics', 'compare', 'guide'] as Tab[]).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t === 'metrics' ? 'Metrics' : t === 'compare' ? 'Compare' : 'Algorithms'}</button>)}</div>
          {tab === 'metrics' && <Analytics result={result} step={pb.step} total={pb.total} />}
          {tab === 'compare' && <Comparison rows={compare} />}
          {tab === 'guide' && <Guide />}
        </aside>
      </main>
    </div>
  );
}
