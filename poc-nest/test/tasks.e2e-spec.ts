import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types';
import { Task, TaskStatus } from '../src/tasks/entities/task.entity';
import { TasksModule } from '../src/tasks/tasks.module';

describe('Tasks (e2e)', () => {
  let app: INestApplication<App>;
  let taskId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          entities: [Task],
          synchronize: true,
        }),
        TasksModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /tasks → 200 empty array initially', () => {
    return request(app.getHttpServer()).get('/tasks').expect(200).expect([]);
  });

  it('POST /tasks → 201 creates a task with defaults', async () => {
    const res = await request(app.getHttpServer())
      .post('/tasks')
      .send({ title: 'Build API', description: 'REST CRUD', due_date: '2026-12-31' })
      .expect(201);

    expect(res.body.id).toBeDefined();
    expect(res.body.title).toBe('Build API');
    expect(res.body.status).toBe(TaskStatus.PENDING);
    expect(res.body.due_date).toBe('2026-12-31');
    taskId = res.body.id;
  });

  it('POST /tasks → 400 when title is missing', () => {
    return request(app.getHttpServer())
      .post('/tasks')
      .send({ description: 'no title here' })
      .expect(400);
  });

  it('POST /tasks → 400 when title exceeds 255 characters', () => {
    return request(app.getHttpServer())
      .post('/tasks')
      .send({ title: 'x'.repeat(256) })
      .expect(400);
  });

  it('POST /tasks → 400 when status is invalid', () => {
    return request(app.getHttpServer())
      .post('/tasks')
      .send({ title: 'Valid title', status: 'invalid_status' })
      .expect(400);
  });

  it('GET /tasks → 200 returns list with created task', async () => {
    const res = await request(app.getHttpServer()).get('/tasks').expect(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].id).toBe(taskId);
  });

  it('GET /tasks/:id → 200 returns the task', () => {
    return request(app.getHttpServer())
      .get(`/tasks/${taskId}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.id).toBe(taskId);
        expect(res.body.title).toBe('Build API');
      });
  });

  it('GET /tasks/:id → 404 for nonexistent task', () => {
    return request(app.getHttpServer()).get('/tasks/9999').expect(404);
  });

  it('PATCH /tasks/:id → 200 updates status', () => {
    return request(app.getHttpServer())
      .patch(`/tasks/${taskId}`)
      .send({ status: TaskStatus.IN_PROGRESS })
      .expect(200)
      .expect((res) => {
        expect(res.body.status).toBe(TaskStatus.IN_PROGRESS);
        expect(res.body.title).toBe('Build API');
      });
  });

  it('PATCH /tasks/:id → 404 for nonexistent task', () => {
    return request(app.getHttpServer())
      .patch('/tasks/9999')
      .send({ title: 'Ghost' })
      .expect(404);
  });

  it('DELETE /tasks/:id → 204 deletes the task', () => {
    return request(app.getHttpServer()).delete(`/tasks/${taskId}`).expect(204);
  });

  it('GET /tasks/:id → 404 after deletion', () => {
    return request(app.getHttpServer()).get(`/tasks/${taskId}`).expect(404);
  });
});
