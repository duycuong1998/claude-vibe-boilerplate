import { Module } from '@nestjs/common';
import { ConfigModule } from './config/config.module.js';
import { InfraModule } from './infra/infra.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { NotesModule } from './modules/notes/notes.module.js';

/** Root module: infrastructure plus every feature module. Register new modules here. */
@Module({ imports: [ConfigModule, InfraModule, HealthModule, NotesModule] })
export class AppModule {}
