import { Global, Module } from '@nestjs/common';
import { APP_CONFIG, readConfig } from './config.js';

/** Provides validated configuration to the whole app under `APP_CONFIG`. */
@Global()
@Module({
  providers: [{ provide: APP_CONFIG, useFactory: () => readConfig(process.env) }],
  exports: [APP_CONFIG],
})
export class ConfigModule {}
