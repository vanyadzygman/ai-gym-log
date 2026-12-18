import type { ExerciseStatus } from '@gym-log/shared';
import styles from './Plate.module.scss';

interface PlateProps {
  status: ExerciseStatus;
  className?: string;
}

/**
 * A weight plate that shows the state of the exercise. All layers are always drawn and the
 * state only shows or hides them: so a new mark animates, and a screen that opens does not.
 */
export function Plate({ status, className }: PlateProps) {
  return (
    <svg
      className={[styles.plate, styles[status], className].filter(Boolean).join(' ')}
      viewBox="0 0 36 36"
      aria-hidden="true"
    >
      <circle className={styles.ring} cx="18" cy="18" r="16.75" />
      <circle className={styles.hole} cx="18" cy="18" r="4" />
      <path className={styles.dash} d="M12 18h12" />
      <g className={styles.disc}>
        <circle cx="18" cy="18" r="18" />
        <circle className={styles.groove} cx="18" cy="18" r="13.5" />
      </g>
      <path className={styles.check} d="m12 18.5 4.2 4.2 8-8.6" pathLength={1} />
    </svg>
  );
}
