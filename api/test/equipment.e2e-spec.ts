import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/setup.js';

describe('Equipment API (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(() => app.close());

  it('lists the seeded equipment', async () => {
    const res = await request(app.getHttpServer()).get('/api/equipment').expect(200);
    expect(res.body).toHaveLength(4);
  });

  it('rejects writes without the API key (guard)', async () => {
    await request(app.getHttpServer())
      .post('/api/equipment')
      .send({ name: 'X', line: 'L1', maxTemperature: 50 })
      .expect(401);
  });

  it('validates the body (ValidationPipe) and strips nothing silently', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/equipment')
      .set('x-api-key', 'dev-key')
      .send({ name: '', line: 'L1', maxTemperature: 500, admin: true })
      .expect(400);
    expect(res.body.message).toEqual(
      expect.arrayContaining([
        'property admin should not exist',
        'name should not be empty',
        'maxTemperature must not be greater than 150',
      ]),
    );
  });

  it('creates equipment and changes its status', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/equipment')
      .set('x-api-key', 'dev-key')
      .send({ name: 'Die sorter S-02', line: 'l4', maxTemperature: 50 })
      .expect(201);

    const updated = await request(app.getHttpServer())
      .patch(`/api/equipment/${created.body.id}/status`)
      .set('x-api-key', 'dev-key')
      .send({ status: 'running' })
      .expect(200);
    expect(updated.body).toMatchObject({ line: 'L4', status: 'running' });
  });

  it('returns 400 for a malformed id (ParseUUIDPipe) and 404 for an unknown one', async () => {
    await request(app.getHttpServer()).get('/api/equipment/abc').expect(400);
    await request(app.getHttpServer())
      .get('/api/equipment/00000000-0000-4000-8000-000000000000')
      .expect(404);
  });
});
