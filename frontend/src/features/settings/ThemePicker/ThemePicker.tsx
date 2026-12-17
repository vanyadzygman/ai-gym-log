import type { Theme } from '@gym-log/shared';
import styles from './ThemePicker.module.scss';

const themes: [Theme, string][] = [
  ['dark', 'Тёмная'],
  ['light', 'Светлая'],
  ['system', 'Как в системе'],
];

interface ThemePickerProps {
  value: Theme;
  onChange: (theme: Theme) => void;
}

/** Three segments that work as radio buttons, arrows of the keyboard included. */
export function ThemePicker({ value, onChange }: ThemePickerProps) {
  return (
    <fieldset className={styles.picker}>
      <legend>Тема</legend>
      <div className={styles.segments}>
        {themes.map(([theme, label]) => (
          <label key={theme}>
            <input
              type="radio"
              name="theme"
              value={theme}
              checked={value === theme}
              onChange={() => onChange(theme)}
            />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
