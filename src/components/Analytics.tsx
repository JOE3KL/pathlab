import { ALGORITHMS, type SearchResult } from '../algorithms';

const name = (id: string) => ALGORITHMS.find((a) => a.id === id)!.name;
const fmt = (r: SearchResult) => ({
  Algorithm: name(r.algorithm), 'Path found': r.found ? 'yes' : 'no', 'Visited nodes': r.visitedCount,
  'Path length (steps)': r.found ? r.path.length - 1 : '–', 'Path cost': r.found ? r.cost : '–',
  'Max frontier': r.maxFrontier, 'Compute time (ms)': r.timeMs.toFixed(3),
});

export function Analytics({ result, step, total }: { result: SearchResult | null; step: number; total: number }) {
  if (!result) return <p className="empty">Run an algorithm to see its metrics. Draw on the grid first if you want a harder problem.</p>;
  return (
    <>
      <dl className="metrics">{Object.entries(fmt(result)).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="note">Compute time measures only the search, using <code>performance.now()</code>. Animation progress ({step}/{total} events) is shown separately and is not part of it.</p>
    </>
  );
}

export function Comparison({ rows }: { rows: SearchResult[] | null }) {
  if (!rows) return <p className="empty">Compare runs all five algorithms on the current map with the same start, goal and weights.</p>;
  const bestCost = Math.min(...rows.filter((r) => r.found).map((r) => r.cost));
  const csv = () => {
    const head = ['algorithm', 'found', 'visited', 'path_steps', 'cost', 'max_frontier', 'time_ms'];
    const body = rows.map((r) => [r.algorithm, r.found, r.visitedCount, r.found ? r.path.length - 1 : '', r.found ? r.cost : '', r.maxFrontier, r.timeMs.toFixed(4)].join(','));
    const url = URL.createObjectURL(new Blob([[head.join(','), ...body].join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'pathlab-comparison.csv'; a.click();
    // Let the browser begin the download before releasing its temporary URL.
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <>
      <div className="table-wrap"><table>
        <thead><tr><th>Algorithm</th><th>Found</th><th>Cost</th><th>Steps</th><th>Visited</th><th>Max frontier</th><th>Time (ms)</th></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.algorithm} className={r.found && r.cost === bestCost ? 'best' : ''}>
            <td>{name(r.algorithm)}</td><td>{r.found ? 'yes' : 'no'}</td><td>{r.found ? r.cost : '–'}</td>
            <td>{r.found ? r.path.length - 1 : '–'}</td><td>{r.visitedCount}</td><td>{r.maxFrontier}</td><td>{r.timeMs.toFixed(3)}</td>
          </tr>))}</tbody>
      </table></div>
      <p className="note">Highlighted rows reached the lowest path cost. DFS and Greedy are not guaranteed to. Timings depend on your browser, machine and this implementation, so compare them loosely; visited-node counts are the more portable signal.</p>
      <button className="ghost" onClick={csv}>Export CSV</button>
    </>
  );
}
