import { Inject, Injectable, type OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { APP_CONFIG, type AppConfig } from '../../config/config.js';
import { PrismaClient } from '../../generated/prisma/client.js';

/** Shared PostgreSQL connection. Only services may use it, controllers may not. */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  /**
   * Creates the client. Prisma connects on the first query.
   *
   * @param config - Configuration, uses `DATABASE_URL`.
   */
  constructor(@Inject(APP_CONFIG) config: AppConfig) {
    super({ adapter: new PrismaPg({ connectionString: config.DATABASE_URL }) });
  }

  /** Closes the connection when the app shuts down. */
  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
