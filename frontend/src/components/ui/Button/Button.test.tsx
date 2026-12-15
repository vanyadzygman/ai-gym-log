import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { Button } from './Button';

it('does not submit a form unless asked to', () => {
  render(<Button>Начать</Button>);
  expect(screen.getByRole('button', { name: 'Начать' })).toHaveAttribute('type', 'button');
});

it('ignores clicks while disabled', async () => {
  const onClick = vi.fn();
  render(
    <Button disabled onClick={onClick}>
      Начать
    </Button>,
  );
  await userEvent.click(screen.getByRole('button'));
  expect(onClick).not.toHaveBeenCalled();
});

it('combines the variant with a custom class', () => {
  render(
    <Button variant="accent" wide className="extra">
      Войти
    </Button>,
  );
  expect(screen.getByRole('button')).toHaveClass('accent', 'wide', 'extra');
});
