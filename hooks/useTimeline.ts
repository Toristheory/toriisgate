"use client";

/**
 * Timeline hook — drives the continuous step position t ∈ [0..N].
 * t is measured in "steps": t = 3.4 means step 4 is 40% through.
 * Speed multiplies the playback rate; step durations come from the DAG.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { stepDuration } from "@/lib/engine";
import type { TypedExecutionDag } from "@/lib/dag";

export interface Timeline {
  t: number;
  playing: boolean;
  speed: number;
  setSpeed: (s: number) => void;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  reset: () => void;
  stepForward: () => void;
  stepBack: () => void;
  scrub: (t: number) => void;
}

export function useTimeline(dag: TypedExecutionDag): Timeline {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const tRef = useRef(t);
  const dagRef = useRef(dag);
  const speedRef = useRef(speed);
  const rafRef = useRef(0);
  const lastRef = useRef(0);

  tRef.current = t;
  speedRef.current = speed;
  dagRef.current = dag;

  const N = dag.steps.length;

  // reset when the DAG changes
  useEffect(() => {
    setT(0);
    setPlaying(false);
  }, [dag]);

  useEffect(() => {
    if (!playing) return;

    const tick = (now: number) => {
      const dt = now - lastRef.current;
      lastRef.current = now;

      const k = Math.min(N, Math.floor(tRef.current) + 1);
      const dur = stepDuration(dagRef.current, k);
      let next = tRef.current + (dt / dur) * speedRef.current;

      if (next >= N) {
        next = N;
        setT(N);
        setPlaying(false);
        return;
      }
      setT(next);
      rafRef.current = requestAnimationFrame(tick);
    };

    lastRef.current = performance.now();
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing, N]);

  const play = useCallback(() => {
    setT((cur) => (cur >= N ? 0 : cur));
    setPlaying(true);
  }, [N]);

  const pause = useCallback(() => setPlaying(false), []);

  const toggle = useCallback(() => {
    setPlaying((was) => {
      if (!was) setT((cur) => (cur >= N ? 0 : cur));
      return !was;
    });
  }, [N]);

  const reset = useCallback(() => {
    setPlaying(false);
    setT(0);
  }, []);

  const stepForward = useCallback(() => {
    setPlaying(false);
    setT((cur) => Math.min(N, Math.floor(cur + 1e-9) + 1));
  }, [N]);

  const stepBack = useCallback(() => {
    setPlaying(false);
    setT((cur) => {
      const atBoundary = Math.abs(cur - Math.round(cur)) < 1e-9;
      const boundary = atBoundary ? cur : Math.ceil(cur);
      return Math.max(0, boundary - 1);
    });
  }, []);

  const scrub = useCallback((v: number) => {
    setPlaying(false);
    setT(Math.max(0, Math.min(N, v)));
  }, [N]);

  return { t, playing, speed, setSpeed, play, pause, toggle, reset, stepForward, stepBack, scrub };
}
