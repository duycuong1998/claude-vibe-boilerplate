import { Controller, Get, Module, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { Prisma } from '../src/generated/prisma/client.js';
import { setupApp } from '../src/setup-app.js';

@Controller('failing')
class FailingController {
  @Get('duplicate')
  duplicate(): void {
    throw new Prisma.PrismaClientKnownRequestError('internal details', {
      code: 'P2002',
      clientVersion: 'test',
    });
  }

  @Get('unexpected')
  unexpected(): void {
    throw new Error('internal details');
  }
}

@Module({ imports: [AppModule], controllers: [FailingController] })
class FailingModule {}

let app: INestApplication<Server>;

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({ imports: [FailingModule] }).compile();
  app = moduleRef.createNestApplication<INestApplication<Server>>();
  app.useLogger(false);
  setupApp(app);
  await app.init();
});
afterAll(async () => {
  await app.close();
});

it('turns a database duplicate error into 409', async () => {
  const response = await request(app.getHttpServer()).get('/api/failing/duplicate').expect(409);
  expect(response.body).toEqual({ error: 'This record already exists', code: 'CONFLICT' });
});

it('turns an unhandled error into 500 without exposing details', async () => {
  const response = await request(app.getHttpServer()).get('/api/failing/unexpected').expect(500);
  expect(response.body).toEqual({
    error: 'Something went wrong on the server, please try again later',
    code: 'INTERNAL',
  });
});
