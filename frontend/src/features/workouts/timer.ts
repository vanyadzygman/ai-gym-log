import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface RestTimer {
  /**
   * When the rest ends, in milliseconds since 1970. The time left is counted from it, not by
   * ticks, so the timer stays right while the screen is locked or the page reloads.
   */
  endsAt: number | null;
  /** Length of the current countdown, for the line above the timer. */
  total: number;
  start: (seconds: number) => void;
  add: (seconds: number) => void;
  stop: () => void;
}

export const useRestTimer = create<RestTimer>()(
  persist(
    (set) => ({
      endsAt: null,
      total: 0,
      start: (seconds) => set({ endsAt: Date.now() + seconds * 1000, total: seconds * 1000 }),
      add: (seconds) =>
        set(({ endsAt, total }) => {
          const now = Date.now();
          const extra = seconds * 1000;
          // After the end the extra time is a new short countdown.
          return endsAt !== null && endsAt > now
            ? { endsAt: endsAt + extra, total: total + extra }
            : { endsAt: now + extra, total: extra };
        }),
      stop: () => set({ endsAt: null, total: 0 }),
    }),
    { name: 'gym-log-rest-timer', partialize: ({ endsAt, total }) => ({ endsAt, total }) },
  ),
);

/** Milliseconds left until `endsAt`, updated a few times a second. */
export function useTimeLeft(endsAt: number | null) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (endsAt === null) return;
    const tick = () => setNow(Date.now());
    const timeout = setTimeout(tick);
    const interval = setInterval(tick, 250);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [endsAt]);

  return endsAt === null ? 0 : Math.max(0, endsAt - now);
}
