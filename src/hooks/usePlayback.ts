import { useCallback, useEffect, useRef, useState } from 'react';
import type { SearchResult } from '../algorithms';

export type Speed = 'slow' | 'normal' | 'fast' | 'instant';
const PER_FRAME: Record<Exclude<Speed, 'instant'>, number> = { slow: 1, normal: 3, fast: 14 };

/** Replays the recorded events of a finished search. The algorithm has already run; this only animates. */
export function usePlayback(result: SearchResult | null, speed: Speed) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const total = result?.events.length ?? 0;
  const raf = useRef(0);

  useEffect(() => {
    setStep(result && result.events.length <= 1 ? result.events.length : 0);
    // A one-event result (start === goal) is already complete; don't animate it.
    setPlaying(!!result && result.events.length > 1);
  }, [result]);
  useEffect(() => {
    if (!playing) return;
    if (speed === 'instant') { setStep(total); setPlaying(false); return; }
    const tick = () => {
      setStep((s) => { const n = Math.min(total, s + PER_FRAME[speed]); if (n >= total) setPlaying(false); return n; });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [playing, speed, total]);

  const stepForward = useCallback(() => { setPlaying(false); setStep((s) => Math.min(total, s + 1)); }, [total]);
  const reset = useCallback(() => { setPlaying(false); setStep(0); }, []);
  return { step, total, playing, setPlaying, stepForward, reset, finished: total > 0 && step >= total };
}
