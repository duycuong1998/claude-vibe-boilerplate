import { API_PREFIX } from '@app/shared';
import type { INestApplication } from '@nestjs/common';
import helmet from 'helmet';
import { ErrorFilter } from './common/errors/error.filter.js';
import { HttpErrorHandler } from './common/errors/http-error.handler.js';
import { PrismaErrorHandler } from './infra/prisma/prisma-error.handler.js';

/**
 * Setup shared by the real app and the tests, so tests check what actually runs.
 *
 * @param app - Newly created NestJS app, changed in place.
 */
export function setupApp(app: INestApplication): void {
  app.use(helmet());
  app.setGlobalPrefix(API_PREFIX);
  app.useGlobalFilters(new ErrorFilter([new HttpErrorHandler(), new PrismaErrorHandler()]));
  app.enableShutdownHooks();
}
