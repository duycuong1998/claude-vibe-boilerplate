import type { INestApplication } from '@nestjs/common';
import { noteListSchema, noteSchema } from '@app/shared';
import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { PrismaService } from '../src/infra/prisma/prisma.service.js';
import { createTestApp } from './create-app.js';

let app: INestApplication<Server>;

beforeAll(async () => {
  app = await createTestApp();
});
beforeEach(async () => {
  await app.get(PrismaService).note.deleteMany();
});
afterAll(async () => {
  await app.close();
});

const api = () => request(app.getHttpServer());

describe('/api/notes', () => {
  it('creates notes and lists them newest first', async () => {
    await api().post('/api/notes').send({ title: 'First note', content: '' }).expect(201);
    const created = await api()
      .post('/api/notes')
      .send({ title: '  Second note  ', content: 'Unicode: \u1ec7 \u4f60' })
      .expect(201);
    expect(noteSchema.parse(created.body)).toMatchObject({
      title: 'Second note',
      content: 'Unicode: \u1ec7 \u4f60',
    });

    const list = await api().get('/api/notes').expect(200);
    const titles = noteListSchema.parse(list.body).map((note) => note.title);
    expect(titles).toEqual(['Second note', 'First note']);
  });

  it('rejects an empty title with a user message', async () => {
    const response = await api().post('/api/notes').send({ title: ' ', content: '' }).expect(400);
    expect(response.body).toEqual({ error: 'Enter a title', code: 'BAD_REQUEST' });
  });

  it('deletes a note, and replies 404 the second time', async () => {
    const created = await api().post('/api/notes').send({ title: 'To delete', content: '' });
    const { id } = noteSchema.parse(created.body);
    await api().delete(`/api/notes/${id}`).expect(204);
    const again = await api().delete(`/api/notes/${id}`).expect(404);
    expect(again.body).toEqual({ error: 'Note not found', code: 'NOT_FOUND' });
  });

  it('gets a P2002 error from the database for a duplicate id', async () => {
    const { note } = app.get(PrismaService);
    const { id } = await note.create({ data: { title: 'Original', content: '' } });
    const duplicate = note.create({ data: { id, title: 'Copy', content: '' } });
    await expect(duplicate).rejects.toMatchObject({ code: 'P2002' });
  });

  it('replies 400 to a malformed note id', async () => {
    await api().delete('/api/notes/abc').expect(400);
  });
});
