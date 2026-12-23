import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service.js';
import { FileStorage } from './storage/file-storage.js';
import { S3FileStorage } from './storage/s3-file-storage.js';

/** Provides the database and file storage to every module. To switch stores, change only `useClass`. */
@Global()
@Module({
  providers: [PrismaService, { provide: FileStorage, useClass: S3FileStorage }],
  exports: [PrismaService, FileStorage],
})
export class InfraModule {}
