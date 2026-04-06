import { create } from 'zustand';
import type { StopwatchData, StopwatchMode } from '../types/index';

const DEFAULT_DATA: StopwatchData = {
  mode: 'stopwatch',
  state: 'idle',
  elapsedSeconds: 0,
  targetSeconds: 0,
  lastTickAt: null,
};

interface StopwatchStore {
  data: StopwatchData;
  // Actions
  start: () => void;
  pause: () => void;
  reset: () => void;
  setTarget: (seconds: number) => void;
  switchMode: (mode: StopwatchMode) => void;
  tick: () => void;
}

export const useStopwatchStore = create<StopwatchStore>((set, get) => ({
  data: { ...DEFAULT_DATA },

  start: () => {
    const { data } = get();
    if (data.state === 'idle' || data.state === 'paused') {
      set({ data: { ...data, state: 'running', lastTickAt: Date.now() } });
    }
  },

  pause: () => {
    const { data } = get();
    if (data.state === 'running') {
      set({ data: { ...data, state: 'paused', lastTickAt: null } });
    }
  },

  reset: () => {
    const { data } = get();
    set({ data: { ...DEFAULT_DATA, mode: data.mode, targetSeconds: data.targetSeconds } });
  },

  setTarget: (seconds) => {
    const { data } = get();
    set({ data: { ...data, targetSeconds: seconds } });
  },

  switchMode: (mode) => {
    const { data } = get();
    set({ data: { ...DEFAULT_DATA, mode, targetSeconds: data.targetSeconds } });
  },

  // State machine tick — called every second while running
  tick: () => {
    const { data } = get();
    if (data.state !== 'running') return;

    if (data.mode === 'stopwatch') {
      set({ data: { ...data, elapsedSeconds: data.elapsedSeconds + 1, lastTickAt: Date.now() } });
    } else {
      // countdown mode
      const nextElapsed = data.elapsedSeconds + 1;
      if (nextElapsed >= data.targetSeconds) {
        // Clamp to targetSeconds so elapsedSeconds never exceeds target (property 8)
        set({ data: { ...data, elapsedSeconds: data.targetSeconds, state: 'finished', lastTickAt: null } });
      } else {
        set({ data: { ...data, elapsedSeconds: nextElapsed, lastTickAt: Date.now() } });
      }
    }
  },
}));
