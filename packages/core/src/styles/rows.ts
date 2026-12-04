/** Splitting a lyric line into stacked rows, shared by the poster styles. */

/** How many rows (slabs, stamp lines) a line of `words` words is stacked into. */
export function rowCount(words: number): number {
  if (words <= 1) return 1;
  if (words <= 3) return 2;
  if (words <= 6) return 3;
  return 4;
}

/**
 * Splits words (given by length) into `rows` runs in order, keeping the runs' character counts as
 * even as possible. Returns the word indexes of each run.
 */
export function partitionRows(lengths: number[], rows: number): number[][] {
  const n = lengths.length;
  if (n === 0) return [];
  const r = Math.max(1, Math.min(rows, n));
  const pre = [0];
  for (const l of lengths) pre.push(pre[pre.length - 1]! + l + 1);
  const mean = pre[n]! / r;
  const cost = (a: number, b: number) => (pre[b]! - pre[a]! - mean) ** 2;
  // best[k][i]: cheapest split of the first i words into k runs; cut[k][i]: where the last run starts.
  const best = Array.from({ length: r + 1 }, () => new Array<number>(n + 1).fill(Infinity));
  const cut = Array.from({ length: r + 1 }, () => new Array<number>(n + 1).fill(0));
  best[0]![0] = 0;
  for (let k = 1; k <= r; k++) {
    for (let i = k; i <= n; i++) {
      for (let j = k - 1; j < i; j++) {
        const c = best[k - 1]![j]! + cost(j, i);
        if (c < best[k]![i]!) {
          best[k]![i] = c;
          cut[k]![i] = j;
        }
      }
    }
  }
  const out: number[][] = [];
  let i = n;
  for (let k = r; k >= 1; k--) {
    const j = cut[k]![i]!;
    out.unshift(Array.from({ length: i - j }, (_, x) => j + x));
    i = j;
  }
  return out;
}
