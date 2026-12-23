import type { Readable } from 'node:stream';

/**
 * Contract for permanent file storage. Business code depends only on this class.
 * The database keeps only the key and file metadata.
 */
export abstract class FileStorage {
  /**
   * Stores a file, overwriting any file with the same key.
   *
   * @param key - Key of the file in the store.
   * @param body - File content.
   * @param contentType - Content type, for example `image/png`.
   */
  abstract put(key: string, body: Buffer, contentType: string): Promise<void>;
  /**
   * Opens a file for reading.
   *
   * @param key - Key of the file in the store.
   * @returns Stream of the file content.
   * @throws Error when the file does not exist.
   */
  abstract get(key: string): Promise<Readable>;
  /**
   * Deletes a file. A missing file counts as deleted.
   *
   * @param key - Key of the file in the store.
   */
  abstract delete(key: string): Promise<void>;
}
