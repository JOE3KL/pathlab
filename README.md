# PathLab

An interactive laboratory for graph-search and pathfinding algorithms. Draw a map, choose an algorithm, and watch it search. Every result comes from a real implementation run on your grid; nothing is simulated or hardcoded.

## Features (all implemented)
- 25 × 40 grid: draw/erase walls, paint weighted cells (cost 5), drag the start and goal, clear the map, load four presets (empty, narrow corridor, random obstacles, weighted terrain).
- Five algorithms: BFS, DFS, Dijkstra, A* (Manhattan heuristic), Greedy Best-First.
- Playback: run, pause/resume, step, restart, four speeds (slow, normal, fast, instant). Keyboard: arrows move around the grid; hold Enter or Space to draw or drag. Space, →, and R control playback outside controls.
- Metrics: found, visited nodes, path length, path cost, max frontier, compute time. Compute time covers only the search (`performance.now()`), not the animation.
- Compare mode: all five algorithms on the same map, with CSV export.
- Algorithm reference table (guarantees, complexity).

## Run
```
npm install
npm run dev       # development server
npm test          # 38 unit tests
npm run build     # typecheck + production build
```

## Architecture
```
src/algorithms/   pure TypeScript, no React: bfs, dfs, dijkstra, astar, greedy, heap, common, index
src/hooks/        useGrid (editing), usePlayback (event replay)
src/components/   GridCanvas, Analytics (+Comparison), Guide
src/utils/        grid presets and helpers
src/tests/        algorithm tests
```
Each algorithm returns the ordered list of frontier/visit events it produced. The UI replays those events, so computation and animation are separate.

## Correctness notes
- Cell value = cost of entering the cell; walls are -1. Movement is 4-directional.
- BFS minimises step count and ignores weights. Dijkstra and A* minimise total cost; A* is optimal because Manhattan distance never overestimates when every cell costs at least 1.
- DFS and Greedy have no optimality guarantee; tests demonstrate non-optimal results.
- Tests cross-check BFS, Dijkstra and A* against an independent Bellman-Ford oracle on hundreds of random grids.

## Known limitations
No dashboard/education/quiz pages, light theme, experiment saving, tutorials or challenges yet. No React component or Playwright tests, ESLint or Prettier config. The UI was typechecked and built but not exercised in a browser during development. Timings vary by machine and browser.

## Live demo
https://joe3kl.github.io/pathlab/ (available after the first successful GitHub Pages deployment).

