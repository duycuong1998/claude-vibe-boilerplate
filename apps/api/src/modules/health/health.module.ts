import { Module } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import { HealthService } from './health.service.js';

/** Wires the health check. */
@Module({ controllers: [HealthController], providers: [HealthService] })
export class HealthModule {}
