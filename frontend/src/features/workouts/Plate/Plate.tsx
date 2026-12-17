import type { ExerciseStatus } from '@gym-log/shared';
import type { ReactNode } from 'react';

const plates: Record<ExerciseStatus, ReactNode> = {
  pending: (
    <>
      <circle cx="18" cy="18" r="16.75" fill="none" stroke="var(--outline)" strokeWidth="2.5" />
      <circle cx="18" cy="18" r="4" fill="none" stroke="var(--outline)" strokeWidth="2" />
    </>
  ),
  done: (
    <>
      <circle cx="18" cy="18" r="18" fill="var(--day)" />
      <circle
        cx="18"
        cy="18"
        r="13.5"
        fill="none"
        stroke="var(--on-day)"
        strokeOpacity=".3"
        strokeWidth="1.5"
      />
      <path
        d="m12 18.5 4.2 4.2 8-8.6"
        fill="none"
        stroke="var(--on-day)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  skipped: (
    <>
      <circle
        cx="18"
        cy="18"
        r="16.75"
        fill="none"
        stroke="var(--outline)"
        strokeWidth="2.5"
        strokeDasharray="5 4.56"
      />
      <path d="M12 18h12" fill="none" stroke="var(--muted)" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
};

/** A weight plate that shows the state of the exercise. */
export function Plate({ status, className }: { status: ExerciseStatus; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 36 36" aria-hidden="true">
      {plates[status]}
    </svg>
  );
}
