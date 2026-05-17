import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppModule } from '../app.module';
import { Task, TaskStatus } from '../tasks/entities/task.entity';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: false });
  const repo = app.get<any>(getRepositoryToken(Task));

  await repo.clear();

  const tasks = [
    {
      title: 'Setup project infrastructure',
      description: 'Configure Docker, CI/CD pipelines and environment variables',
      status: TaskStatus.DONE,
      due_date: '2026-04-01',
    },
    {
      title: 'Design database schema',
      description: 'Create ERD and define all entity relationships',
      status: TaskStatus.DONE,
      due_date: '2026-04-15',
    },
    {
      title: 'Implement authentication module',
      description: 'JWT-based auth with refresh tokens and role guards',
      status: TaskStatus.IN_PROGRESS,
      due_date: '2026-05-20',
    },
    {
      title: 'Write API documentation',
      description: 'Document all endpoints using OpenAPI/Swagger',
      status: TaskStatus.PENDING,
      due_date: '2026-06-01',
    },
    {
      title: 'Deploy to staging environment',
      description: null,
      status: TaskStatus.PENDING,
      due_date: '2026-06-15',
    },
  ];

  await repo.save(tasks.map((t) => repo.create(t)));
  console.log('Seed completed: 5 tasks inserted.');
  await app.close();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
