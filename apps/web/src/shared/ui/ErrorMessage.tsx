import { ApiError } from '@/shared/api';

type ErrorMessageProps = { error: Error; onRetry?: () => void };

/**
 * Error box. Shows an `ApiError` as is and a generic message for anything else.
 *
 * @param props - `error` is the error to show, `onRetry` adds a "Try again" button.
 * @returns A box that screen readers announce immediately.
 */
export function ErrorMessage({ error, onRetry }: ErrorMessageProps) {
  const message =
    error instanceof ApiError ? error.message : 'Something went wrong, please try again';
  return (
    <div role="alert">
      <p>{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
