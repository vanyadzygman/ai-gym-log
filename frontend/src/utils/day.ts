import type { DayColor } from '@gym-log/shared';
import type { CSSProperties } from 'react';

/** Sets the colour of a training day for everything inside the element. */
export const dayStyle = (color: DayColor) => ({ '--day': `var(--${color})` }) as CSSProperties;
