import {
  CreateBucketCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  NotFound,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Inject, Injectable, type OnModuleDestroy } from '@nestjs/common';
import type { Readable } from 'node:stream';
import { APP_CONFIG, type AppConfig } from '../../config/config.js';
import { FileStorage } from './file-storage.js';

/** The S3 client requires a region, SeaweedFS ignores it. */
const S3_REGION = 'us-east-1';

/** File storage over the S3 protocol, works with SeaweedFS and other S3 stores. */
@Injectable()
export class S3FileStorage extends FileStorage implements OnModuleDestroy {
  private readonly client: S3Client;
  private readonly bucket: string;
  private bucketReady: Promise<void> | undefined;

  /**
   * Creates the S3 client without any network call.
   *
   * @param config - Configuration, uses the `S3_*` variables.
   */
  constructor(@Inject(APP_CONFIG) config: AppConfig) {
    super();
    this.bucket = config.S3_BUCKET;
    this.client = new S3Client({
      endpoint: config.S3_ENDPOINT,
      region: S3_REGION,
      forcePathStyle: true,
      credentials: { accessKeyId: config.S3_ACCESS_KEY, secretAccessKey: config.S3_SECRET_KEY },
    });
  }

  /**
   * Stores a file, creating the bucket on first use.
   *
   * @param key - Key of the file in the store.
   * @param body - File content.
   * @param contentType - Content type, for example `image/png`.
   */
  override async put(key: string, body: Buffer, contentType: string): Promise<void> {
    await this.ensureBucket();
    await this.client.send(
      new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: body, ContentType: contentType }),
    );
  }

  /**
   * Opens a file for reading.
   *
   * @param key - Key of the file in the store.
   * @returns Stream of the file content.
   * @throws NoSuchKey when the file does not exist.
   */
  override async get(key: string): Promise<Readable> {
    const object = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
    if (!object.Body) throw new Error(`File storage returned an empty body: ${key}`);
    return object.Body as Readable;
  }

  /**
   * Deletes a file. A missing file counts as deleted.
   *
   * @param key - Key of the file in the store.
   */
  override async delete(key: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }

  /** Closes the connection to the store when the app shuts down. */
  onModuleDestroy(): void {
    this.client.destroy();
  }

  /**
   * Checks the bucket once per app lifetime. After a failure the next call tries again.
   *
   * @returns Promise that resolves when the bucket is ready.
   */
  private ensureBucket(): Promise<void> {
    this.bucketReady ??= this.createBucketIfMissing().catch((error: unknown) => {
      this.bucketReady = undefined;
      throw error;
    });
    return this.bucketReady;
  }

  /** Creates the bucket when it is missing. Any error other than "not found" is rethrown. */
  private async createBucketIfMissing(): Promise<void> {
    try {
      await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }));
    } catch (error) {
      if (!(error instanceof NotFound)) throw error;
      await this.client.send(new CreateBucketCommand({ Bucket: this.bucket }));
    }
  }
}
