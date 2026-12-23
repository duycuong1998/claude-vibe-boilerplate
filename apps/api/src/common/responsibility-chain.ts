/** One link: returns a result when it can handle the input, `undefined` when it is not its job. */
export type ChainHandler<Input, Output> = {
  handle: (input: Input) => Promise<Output | undefined> | Output | undefined;
};

/**
 * Chain of Responsibility: asks each link in turn and stops at the first one that accepts.
 * A `fallback` is always required, so no request leaves the chain unhandled.
 */
export class ResponsibilityChain<Input, Output> {
  /**
   * Builds the chain.
   *
   * @param handlers - Links, asked in array order.
   * @param fallback - Last resort when no link accepts.
   */
  constructor(
    private readonly handlers: readonly ChainHandler<Input, Output>[],
    private readonly fallback: (input: Input) => Promise<Output> | Output,
  ) {}

  /**
   * Sends one request through the chain.
   *
   * @param input - The request to handle.
   * @returns The result of the first link that accepts, or of `fallback`.
   */
  async handle(input: Input): Promise<Output> {
    for (const handler of this.handlers) {
      const result = await handler.handle(input);
      if (result !== undefined) return result;
    }
    return this.fallback(input);
  }
}
