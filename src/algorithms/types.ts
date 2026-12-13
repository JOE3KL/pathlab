/** Cells are stored flat: index = row * cols + col. Value -1 is a wall; otherwise it is the cost of entering the cell. */
export interface SearchProblem { rows: number; cols: number; cells: number[]; start: number; goal: number }
export type EventKind = 'frontier' | 'visit';
export interface SearchEvent { kind: EventKind; idx: number }
export interface CoreResult { found: boolean; path: number[]; visitedCount: number; maxFrontier: number; events: SearchEvent[] }
export interface SearchResult extends CoreResult { algorithm: AlgorithmId; cost: number; timeMs: number }
export type AlgorithmId = 'bfs' | 'dfs' | 'dijkstra' | 'astar' | 'greedy';
export type Algorithm = (p: SearchProblem) => CoreResult;
export const WALL = -1;
