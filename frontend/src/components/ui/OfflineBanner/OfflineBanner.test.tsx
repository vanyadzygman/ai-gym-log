import { onlineManager } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { OfflineBanner } from './OfflineBanner';

afterEach(() => onlineManager.setOnline(true));

it('appears without a connection and hides when it is back', () => {
  render(<OfflineBanner />);
  expect(screen.getByRole('status')).toBeEmptyDOMElement();

  act(() => onlineManager.setOnline(false));
  expect(screen.getByRole('status')).toHaveTextContent(
    'Нет сети. Изменения отправятся, когда связь вернётся',
  );

  act(() => onlineManager.setOnline(true));
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
});
