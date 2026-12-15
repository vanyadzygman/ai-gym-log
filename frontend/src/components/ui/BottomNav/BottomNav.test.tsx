import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';
import { BottomNav } from './BottomNav';

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <BottomNav />
    </MemoryRouter>,
  );

it('marks only the current section', () => {
  renderAt('/calendar');
  expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent('Календарь');
});

it('keeps the section active on nested screens', () => {
  renderAt('/program/42');
  expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent('Программа');
});
