import { Controller, Get } from '@nestjs/common';
import { HealthService } from './health.service.js';

/** Health endpoint for Docker and monitoring tools. */
@Controller('health')
export class HealthController {
  /**
   * Receives the service from NestJS.
   *
   * @param health - Checks the dependencies.
   */
  constructor(private readonly health: HealthService) {}

  /**
   * `GET /api/health`.
   *
   * @returns `{ status: 'ok' }` when the API is usable.
   */
  @Get()
  check(): Promise<{ status: 'ok' }> {
    return this.health.check();
  }
}
