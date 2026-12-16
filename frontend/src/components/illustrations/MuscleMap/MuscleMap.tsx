import type { Muscle } from '@gym-log/shared';
import { backMuscles, frontMuscles, silhouette } from './musclePaths';
import styles from './MuscleMap.module.scss';

interface MuscleMapProps {
  primary: readonly Muscle[];
  secondary?: readonly Muscle[];
  /** "front" shows only the front view, small enough for a list. */
  view?: 'both' | 'front';
  className?: string;
}

function Half({
  muscles,
  primary,
  secondary,
}: { muscles: Partial<Record<Muscle, string>> } & Required<
  Omit<MuscleMapProps, 'view' | 'className'>
>) {
  return (
    <>
      <path d={silhouette} className={styles.body} />
      {(Object.entries(muscles) as [Muscle, string][]).map(([muscle, d]) => (
        <path
          key={muscle}
          d={d}
          className={
            primary.includes(muscle)
              ? styles.primary
              : secondary.includes(muscle)
                ? styles.secondary
                : styles.muscle
          }
          data-muscle={muscle}
        />
      ))}
    </>
  );
}

function Body(props: {
  muscles: Partial<Record<Muscle, string>>;
  offset: number;
  primary: readonly Muscle[];
  secondary: readonly Muscle[];
}) {
  const half = <Half muscles={props.muscles} primary={props.primary} secondary={props.secondary} />;
  return (
    <g transform={`translate(${props.offset} 0)`}>
      {half}
      <g transform="matrix(-1 0 0 1 100 0)">{half}</g>
    </g>
  );
}

/** Body seen from the front and from the back with the working muscles highlighted. */
export function MuscleMap({ primary, secondary = [], view = 'both', className }: MuscleMapProps) {
  const both = view === 'both';
  return (
    <svg
      className={[styles.map, className].filter(Boolean).join(' ')}
      viewBox={both ? '5 2 190 211' : '5 2 90 211'}
      role="img"
      aria-label={both ? 'Схема мышц: вид спереди и сзади' : 'Схема мышц'}
    >
      <Body muscles={frontMuscles} offset={0} primary={primary} secondary={secondary} />
      {both && <Body muscles={backMuscles} offset={100} primary={primary} secondary={secondary} />}
    </svg>
  );
}
