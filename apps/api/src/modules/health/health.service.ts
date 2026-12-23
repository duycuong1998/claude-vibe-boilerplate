import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infra/prisma/prisma.service.js';

/** Checks whether the API can serve requests. */
@Injectable()
export class HealthService {
  /**
   * Receives the connection from NestJS.
   *
   * @param prisma - Database connection to check.
   */
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Runs a small query to make sure the database answers.
   *
   * @returns `{ status: 'ok' }`. Throws when the database is down.
   */
  async check(): Promise<{ status: 'ok' }> {
    await this.prisma.$queryRaw`SELECT 1`;
    return { status: 'ok' };
  }
}
