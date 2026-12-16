import { useEffect, useRef } from 'react';
import { formatRest } from '../../../utils/labels';
import { playSignal } from '../signal';
import { useRestTimer, useTimeLeft } from '../timer';
import styles from './RestTimer.module.scss';

/** A finished timer older than this is forgotten: the user has long moved on. */
const FORGET_AFTER = 5 * 60 * 1000;

/** The rest countdown pinned to the bottom of the workout screen. */
export function RestTimer() {
  const { endsAt, total, add, stop } = useRestTimer();
  const left = useTimeLeft(endsAt);
  const finished = endsAt !== null && left === 0;
  const running = useRef(false);

  useEffect(() => {
    if (left > 0) {
      running.current = true;
    } else if (running.current) {
      // Only a countdown seen on this screen gives the signal, not one that ended before a reload.
      running.current = false;
      playSignal();
    }
  }, [left]);

  useEffect(() => {
    if (endsAt !== null && Date.now() - endsAt > FORGET_AFTER) stop();
  }, [endsAt, stop]);

  if (endsAt === null) return null;

  return (
    <section className={`${styles.timer} ${finished ? styles.finished : ''}`} aria-label="Отдых">
      <div className={styles.left} style={{ width: `${total ? (left / total) * 100 : 0}%` }} />
      <p className={styles.time} role="timer" aria-label={finished ? 'Отдых окончен' : undefined}>
        {formatRest(Math.ceil(left / 1000))}
      </p>
      <p className={styles.hidden} aria-live="assertive">
        {finished ? 'Отдых окончен' : ''}
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.action} onClick={() => add(15)}>
          +15 с
        </button>
        <button type="button" className={styles.action} onClick={stop}>
          {finished ? 'Готово' : 'Пропустить'}
        </button>
      </div>
    </section>
  );
}
