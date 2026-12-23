import { describe, expect, it } from 'vitest';
import { readConfig } from './config.js';

describe('readConfig', () => {
  it('names invalid variables without exposing their values', () => {
    const env = { DATABASE_URL: 'postgresql://top-secret', S3_ENDPOINT: 'top-secret-value' };
    expect(() => readConfig(env)).toThrow(/S3_ENDPOINT.*S3_BUCKET/);
    expect(() => readConfig(env)).not.toThrow(/top-secret/);
  });
});
