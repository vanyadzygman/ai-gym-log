import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { Modal } from './Modal';

it('shows the content only while open and closes by the button', async () => {
  const onClose = vi.fn();
  const { rerender } = render(
    <Modal open={false} title="Чем заменить?" onClose={onClose}>
      <p>Список</p>
    </Modal>,
  );
  expect(screen.queryByText('Список')).toBeNull();

  rerender(
    <Modal open title="Чем заменить?" onClose={onClose}>
      <p>Список</p>
    </Modal>,
  );
  expect(screen.getByRole('dialog', { name: 'Чем заменить?' })).toHaveAttribute('open');
  await userEvent.click(screen.getByRole('button', { name: 'Закрыть' }));
  expect(onClose).toHaveBeenCalled();
});
