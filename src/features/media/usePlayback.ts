import { useCallback, useEffect, useRef, useState } from 'react';
import type { Tone } from '@shared/tone';
import { prefetch, speak, type Voice } from './speech';

export interface Unit {
  text: string; voice: Voice; pitch?: number; tone?: Tone;
  /** Silence after the sentence, in ms; a function is asked when the sentence is over. */
  pauseAfter?: number | (() => number);
  /** Moments inside the sentence (0–1, in order) when something should happen; `cue` counts how many have passed. */
  cues?: number[];
  /** Stop after this sentence and wait (a question): `held` is true until `go()`. */
  hold?: boolean;
  /** The pause after this sentence is time for the listener to answer: `waiting` is true meanwhile. */
  think?: boolean;
}

/**
 * Plays a list of text units one after another with speech (or timed captions),
 * and lets the UI pause, resume and jump. Resuming restarts the current sentence.
 */
export const usePlayback = (units: Unit[], rate: number, startAt = 0) => {
  const [index, setIndex] = useState(startAt);
  const [cue, setCue] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [held, setHeld] = useState(false);
  const [ended, setEnded] = useState(false);
  /** Counts the jumps, so jumping to the sentence that is being said starts it again. */
  const [jumps, setJumps] = useState(0);
  const unitsRef = useRef(units);
  unitsRef.current = units;

  useEffect(() => {
    if (!playing) return;
    const unit = unitsRef.current[index];
    if (!unit) { setPlaying(false); setEnded(true); return; }
    let gap: ReturnType<typeof setTimeout> | undefined;
    for (const next of unitsRef.current.slice(index + 1, index + 3)) prefetch(next.text, next.voice, next.tone);
    const cues = unit.cues ?? [];
    const onProgress = cues.length ? (at: number) => setCue((c) => Math.max(c, cues.filter((x) => x <= at).length)) : undefined;
    onProgress?.(0);
    const stop = speak(unit.text, { voice: unit.voice, rate, pitch: unit.pitch, tone: unit.tone, onProgress }, () => {
      setCue(cues.length);
      if (unit.hold) { setPlaying(false); setHeld(true); return; }
      if (unit.think) setWaiting(true);
      gap = setTimeout(() => {
        if (index + 1 < unitsRef.current.length) { setIndex(index + 1); setCue(0); }
        else { setPlaying(false); setEnded(true); }
      }, typeof unit.pauseAfter === 'function' ? unit.pauseAfter() : unit.pauseAfter ?? 150);
    });
    return () => { stop(); clearTimeout(gap); setWaiting(false); };
  }, [playing, index, rate, jumps]);

  useEffect(() => () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); }, []);

  const play = useCallback(() => {
    if (ended) { setIndex(0); setCue(0); setEnded(false); }
    setPlaying(true);
  }, [ended]);
  const pause = useCallback(() => setPlaying(false), []);
  /** Jump to a unit. While paused, everything that belongs to its sentence is already there, so looking around shows whole pictures. */
  const seek = useCallback((i: number, opts: { play?: boolean } = {}) => {
    const to = Math.max(0, Math.min(i, unitsRef.current.length - 1));
    const run = opts.play ?? playing;
    setEnded(false);
    setHeld(false);
    setCue(run ? 0 : unitsRef.current[to]?.cues?.length ?? 0);
    setIndex(to);
    setJumps((n) => n + 1);
    if (opts.play) setPlaying(true);
  }, [playing]);
  /** Carry on after a hold. */
  const go = useCallback(() => {
    setHeld(false);
    setCue(0);
    if (index + 1 < unitsRef.current.length) { setIndex(index + 1); setPlaying(true); } else setEnded(true);
  }, [index]);

  return { index, cue, playing, held, waiting, ended, play, pause, seek, go, toggle: playing ? pause : play };
};
