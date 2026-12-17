import { WEEKLY_GOAL_MAX, WEEKLY_GOAL_MIN } from '@gym-log/shared';
import { Icon } from '../../../components/ui';
import { plural, workoutWords } from '../../../utils/labels';
import styles from './GoalStepper.module.scss';

interface GoalStepperProps {
  value: number;
  onChange: (goal: number) => void;
  /** Id of the heading that names the stepper. */
  labelledBy: string;
}

export function GoalStepper({ value, onChange, labelledBy }: GoalStepperProps) {
  return (
    <div className={styles.stepper} role="group" aria-labelledby={labelledBy}>
      <button
        type="button"
        aria-label="Меньше тренировок"
        disabled={value <= WEEKLY_GOAL_MIN}
        onClick={() => onChange(value - 1)}
      >
        <Icon name="minus" />
      </button>
      <output aria-live="polite">{value}</output>
      <button
        type="button"
        aria-label="Больше тренировок"
        disabled={value >= WEEKLY_GOAL_MAX}
        onClick={() => onChange(value + 1)}
      >
        <Icon name="plus" />
      </button>
      <span>{plural(value, workoutWords)}</span>
    </div>
  );
}
