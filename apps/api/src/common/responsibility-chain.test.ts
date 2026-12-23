import { describe, expect, it } from 'vitest';
import { ResponsibilityChain, type ChainHandler } from './responsibility-chain.js';

class LimitHandler implements ChainHandler<number, string> {
  readonly seen: number[] = [];

  constructor(
    private readonly name: string,
    private readonly limit: number,
  ) {}

  handle(amount: number): string | undefined {
    this.seen.push(amount);
    return amount <= this.limit ? this.name : undefined;
  }
}

describe('ResponsibilityChain', () => {
  it('stops at the first link that accepts', async () => {
    const lead = new LimitHandler('lead', 10);
    const director = new LimitHandler('director', 100);
    const chain = new ResponsibilityChain([lead, director], () => 'rejected');

    expect(await chain.handle(5)).toBe('lead');
    expect(director.seen).toEqual([]);
    expect(await chain.handle(50)).toBe('director');
  });

  it('uses the fallback when no link accepts', async () => {
    const chain = new ResponsibilityChain([new LimitHandler('lead', 10)], () => 'rejected');
    expect(await chain.handle(500)).toBe('rejected');
  });
});
