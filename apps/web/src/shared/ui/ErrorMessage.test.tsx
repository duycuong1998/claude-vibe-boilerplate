import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api';
import { ErrorMessage } from './ErrorMessage';

describe('ErrorMessage', () => {
  it('shows a server error as is', () => {
    render(<ErrorMessage error={new ApiError('You are not allowed', 403, 'FORBIDDEN')} />);
    expect(screen.getByRole('alert')).toHaveTextContent('You are not allowed');
  });

  it('hides the details of an unexpected error', () => {
    render(<ErrorMessage error={new Error('internal details')} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong, please try again');
    expect(screen.queryByText(/internal details/)).not.toBeInTheDocument();
  });
});
