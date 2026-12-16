import { dayColorSchema, dayCoverSchema, type WorkoutDay } from '@gym-log/shared';
import type { CSSProperties } from 'react';
import { DayCover } from '../../../components/illustrations';
import { colorNames } from '../../../utils/labels';
import { dayStyle } from '../../../utils/day';
import styles from './DayAppearance.module.scss';

const coverNames = { bench: 'скамья', rack: 'стойка', cable: 'блок' } as const;

interface DayAppearanceProps {
  day: WorkoutDay;
  onChange: (change: Partial<Pick<WorkoutDay, 'color' | 'cover'>>) => void;
}

/** Colour and cover of a day. The colour also marks the day in the calendar. */
export function DayAppearance({ day, onChange }: DayAppearanceProps) {
  return (
    <>
      <div className={styles.swatches} role="radiogroup" aria-label="Цвет дня">
        {dayColorSchema.options.map((color) => (
          <button
            key={color}
            type="button"
            role="radio"
            aria-checked={day.color === color}
            aria-label={colorNames[color]}
            style={{ '--swatch': `var(--${color})` } as CSSProperties}
            onClick={() => onChange({ color })}
          />
        ))}
      </div>
      <div
        className={styles.covers}
        role="radiogroup"
        aria-label="Обложка"
        style={dayStyle(day.color)}
      >
        {dayCoverSchema.options.map((cover) => (
          <button
            key={cover}
            type="button"
            role="radio"
            aria-checked={day.cover === cover}
            aria-label={`Обложка: ${coverNames[cover]}`}
            onClick={() => onChange({ cover })}
          >
            <DayCover cover={cover} />
          </button>
        ))}
      </div>
    </>
  );
}
