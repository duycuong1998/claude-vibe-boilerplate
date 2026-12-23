import { randomUUID } from 'node:crypto';
import { buffer } from 'node:stream/consumers';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { readConfig } from '../src/config/config.js';
import { S3FileStorage } from '../src/infra/storage/s3-file-storage.js';

let storage: S3FileStorage;

beforeAll(() => {
  storage = new S3FileStorage(readConfig(process.env));
});
afterAll(() => {
  storage.onModuleDestroy();
});

it('stores, reads and deletes a file through S3', async () => {
  const key = `test/${randomUUID()}.txt`;
  const content = Buffer.from('Sample content');
  await storage.put(key, content, 'text/plain');
  expect(await buffer(await storage.get(key))).toEqual(content);
  await storage.delete(key);
  await expect(storage.get(key)).rejects.toThrow();
});
