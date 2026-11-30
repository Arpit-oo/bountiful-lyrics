import type { LoudSegment } from "./loudness";

/** Starts of loud jumps in the audio, where a sung syllable most likely lands. */
export function onsets(segments: LoudSegment[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < segments.length; i++) {
    if (segments[i]!.loudness - segments[i - 1]!.loudness >= 4) out.push(segments[i]!.startMs);
  }
  return out;
}

/**
 * Guessed word times are spread evenly through a line. Nudging each one onto the nearest vocal
 * onset (within reach, keeping order) makes the boxes pop with the voice instead of a metronome.
 */
export function snapToOnsets<T extends { startMs: number }>(words: T[], marks: number[], reach = 200): T[] {
  let floor = -Infinity;
  return words.map((w, i) => {
    let best = w.startMs;
    if (i > 0) {
      let gap = reach + 1;
      for (const m of marks) {
        const d = Math.abs(m - w.startMs);
        if (d < gap && m > floor) {
          gap = d;
          best = m;
        }
      }
    }
    floor = best;
    return { ...w, startMs: best };
  });
}
