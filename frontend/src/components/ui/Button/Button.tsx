import type { ComponentProps } from 'react';
import styles from './Button.module.scss';

interface ButtonProps extends ComponentProps<'button'> {
  /** accent: main action; day: main action in the colour of the current day; ink: on a coloured card; danger: deletion */
  variant?: 'quiet' | 'accent' | 'day' | 'ink' | 'danger';
  wide?: boolean;
}

export function Button({
  variant = 'quiet',
  wide = false,
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  const classes = [styles.button, styles[variant], wide && styles.wide, className];
  return <button type={type} className={classes.filter(Boolean).join(' ')} {...props} />;
}
