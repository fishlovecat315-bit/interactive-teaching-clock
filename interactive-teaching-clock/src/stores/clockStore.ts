import { create } from 'zustand';
import type { ClockTime, HandAngles, ClockMode, TeachingMode } from '../types/index';
import { timeToAngles } from '../lib/clockMath';

interface ClockStore {
  time: ClockTime;
  angles: HandAngles;
  mode: ClockMode;
  teachingMode: TeachingMode;
  snapEnabled: boolean;
  startTime: ClockTime | null;   // for time-diff teaching
  // Actions
  setTime: (time: ClockTime) => void;
  setAngle: (hand: 'hour' | 'minute' | 'second', angle: number) => void;
  setMode: (mode: ClockMode) => void;
  setTeachingMode: (mode: TeachingMode) => void;
  toggleSnap: () => void;
  randomize: () => void;
  reset: () => void;
  markStartTime: () => void;
  clearStartTime: () => void;
}

const DEFAULT_TIME: ClockTime = { hours: 12, minutes: 0, seconds: 0 };

let lastRandomMinutes: number | null = null;

function generateRandomTime(): ClockTime {
  let totalMinutes: number;
  let attempts = 0;
  do {
    totalMinutes = Math.floor(Math.random() * 720); // 0–719 (12h * 60)
    attempts++;
  } while (attempts < 10 && totalMinutes === lastRandomMinutes);
  lastRandomMinutes = totalMinutes;
  return {
    hours: Math.floor(totalMinutes / 60) % 12,
    minutes: totalMinutes % 60,
    seconds: 0,
  };
}

export const useClockStore = create<ClockStore>((set, get) => ({
  time: DEFAULT_TIME,
  angles: timeToAngles(12, 0, 0),
  mode: 'manual',
  teachingMode: 'none',
  snapEnabled: false,
  startTime: null,

  setTime: (time) => {
    set({ time, angles: timeToAngles(time.hours, time.minutes, time.seconds) });
  },

  setAngle: (hand, angle) => {
    const { angles, time } = get();
    if (hand === 'hour') {
      const newAngles = { ...angles, hourAngle: angle };
      const hours = Math.floor((angle / 360) * 12) % 12;
      set({ angles: newAngles, time: { ...time, hours } });
    } else if (hand === 'minute') {
      const newAngles = { ...angles, minuteAngle: angle };
      const minutes = Math.round((angle / 360) * 60) % 60;
      // Also update hour angle to reflect minute position
      const newHourAngle = ((time.hours % 12) / 12) * 360 + (minutes / 60) * 30;
      set({ angles: { ...newAngles, hourAngle: newHourAngle }, time: { ...time, minutes } });
    } else {
      const newAngles = { ...angles, secondAngle: angle };
      const seconds = Math.round((angle / 360) * 60) % 60;
      set({ angles: newAngles, time: { ...time, seconds } });
    }
  },

  setMode: (mode) => set({ mode }),

  setTeachingMode: (teachingMode) => set({ teachingMode }),

  toggleSnap: () => set((s) => ({ snapEnabled: !s.snapEnabled })),

  randomize: () => {
    const newTime = generateRandomTime();
    set({ time: newTime, angles: timeToAngles(newTime.hours, newTime.minutes, newTime.seconds) });
  },

  reset: () => {
    set({ time: DEFAULT_TIME, angles: timeToAngles(12, 0, 0), startTime: null });
  },

  markStartTime: () => {
    set((s) => ({ startTime: { ...s.time } }));
  },

  clearStartTime: () => {
    set({ startTime: null });
  },
}));
