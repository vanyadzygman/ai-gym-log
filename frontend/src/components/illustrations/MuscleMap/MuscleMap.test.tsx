import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { MuscleMap } from './MuscleMap';

const highlighted = (container: HTMLElement, className: string) =>
  [...container.querySelectorAll(`.${className}`)].map((path) => path.getAttribute('data-muscle'));

it('highlights main and helping muscles on both sides of the body', () => {
  const { container } = render(<MuscleMap primary={['chest']} secondary={['triceps']} />);

  // chest is only on the front, triceps only on the back; each is drawn for the left and right half
  expect(highlighted(container, 'primary')).toEqual(['chest', 'chest']);
  expect(highlighted(container, 'secondary')).toEqual(['triceps', 'triceps']);
});

it('shows only the front view when asked', () => {
  const { container } = render(<MuscleMap primary={['lats']} view="front" />);
  expect(highlighted(container, 'primary')).toEqual([]);
  expect(container.querySelector('svg')).toHaveAttribute('viewBox', '5 2 90 211');
});
