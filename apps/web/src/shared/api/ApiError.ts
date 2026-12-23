/** Error from calling the server. `message` is written for users and can be shown as is. */
export class ApiError extends Error {
  override readonly name = 'ApiError';

  /**
   * Creates the error.
   *
   * @param message - Message for the user.
   * @param status - HTTP status, 0 when the server cannot be reached.
   * @param code - Error code for branching in code, for example `NOT_FOUND`.
   */
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
  ) {
    super(message);
  }
}
