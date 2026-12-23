import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { APP_CONFIG, type AppConfig } from './config/config.js';
import { loadEnv } from './config/load-env.js';
import { setupApp } from './setup-app.js';

loadEnv();
const app = await NestFactory.create(AppModule);
setupApp(app);
await app.listen(app.get<AppConfig>(APP_CONFIG).API_PORT);
