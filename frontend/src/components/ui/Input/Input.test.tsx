import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Input } from './Input';

it('connects the label and the field', () => {
  render(<Input label="Email" />);
  expect(screen.getByLabelText('Email')).toBeValid();
});

it('marks the field invalid and describes the error', () => {
  render(<Input label="Пароль" error="Нужно хотя бы 4 символа" />);
  const input = screen.getByLabelText('Пароль');
  expect(input).toBeInvalid();
  expect(input).toHaveAccessibleDescription('Нужно хотя бы 4 символа');
});
