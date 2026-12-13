/** Binary min-heap ordered by (priority, tie). Used as the priority queue for Dijkstra, A* and Greedy. */
export class MinHeap {
  private a: { n: number; k: number; t: number }[] = [];
  get size() { return this.a.length; }
  private less(i: number, j: number) {
    const x = this.a[i], y = this.a[j];
    return x.k < y.k || (x.k === y.k && x.t < y.t);
  }
  push(n: number, k: number, t = 0) {
    this.a.push({ n, k, t });
    let i = this.a.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (!this.less(i, p)) break; [this.a[i], this.a[p]] = [this.a[p], this.a[i]]; i = p; }
  }
  pop(): number {
    const top = this.a[0], last = this.a.pop()!;
    if (this.a.length) {
      this.a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < this.a.length && this.less(l, m)) m = l;
        if (r < this.a.length && this.less(r, m)) m = r;
        if (m === i) break;
        [this.a[i], this.a[m]] = [this.a[m], this.a[i]]; i = m;
      }
    }
    return top.n;
  }
}
