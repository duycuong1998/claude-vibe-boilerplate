import type { INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { createTestApp } from './create-app.js';

let app: INestApplication<Server>;

beforeAll(async () => {
  app = await createTestApp();
});
afterAll(async () => {
  await app.close();
});

it('/api/health reaches the database', async () => {
  const response = await request(app.getHttpServer()).get('/api/health').expect(200);
  expect(response.body).toEqual({ status: 'ok' });
});
