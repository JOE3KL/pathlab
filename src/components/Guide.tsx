import { ALGORITHMS } from '../algorithms';

export function Guide() {
  return (
    <div className="table-wrap"><table>
      <thead><tr><th>Algorithm</th><th>Optimal?</th><th>Time</th><th>Space</th><th>Behaviour</th></tr></thead>
      <tbody>{ALGORITHMS.map((a) => <tr key={a.id}><td>{a.name}</td><td>{a.optimal}</td><td>{a.time}</td><td>{a.space}</td><td>{a.note}</td></tr>)}</tbody>
    </table></div>
  );
}
