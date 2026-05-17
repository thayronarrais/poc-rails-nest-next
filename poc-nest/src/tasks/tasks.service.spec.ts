import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task, TaskStatus } from './entities/task.entity';
import { TasksService } from './tasks.service';

const mockTask: Task = {
  id: 1,
  title: 'Test task',
  description: null,
  status: TaskStatus.PENDING,
  due_date: null,
  created_at: new Date(),
  updated_at: new Date(),
};

type MockRepo = jest.Mocked<Pick<Repository<Task>, 'find' | 'findOneBy' | 'create' | 'save' | 'remove'>>;

describe('TasksService', () => {
  let service: TasksService;
  let repo: MockRepo;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useValue: {
            find: jest.fn(),
            findOneBy: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(TasksService);
    repo = module.get(getRepositoryToken(Task));
  });

  describe('findAll', () => {
    it('returns all tasks ordered by created_at DESC', async () => {
      repo.find.mockResolvedValue([mockTask]);
      await expect(service.findAll()).resolves.toEqual([mockTask]);
      expect(repo.find).toHaveBeenCalledWith({ order: { created_at: 'DESC' } });
    });
  });

  describe('findOne', () => {
    it('returns a task when found', async () => {
      repo.findOneBy.mockResolvedValue(mockTask);
      await expect(service.findOne(1)).resolves.toEqual(mockTask);
    });

    it('throws NotFoundException when task does not exist', async () => {
      repo.findOneBy.mockResolvedValue(null);
      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('creates and returns the task', async () => {
      const dto = { title: 'New task' };
      repo.create.mockReturnValue(mockTask);
      repo.save.mockResolvedValue(mockTask);
      await expect(service.create(dto)).resolves.toEqual(mockTask);
      expect(repo.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('update', () => {
    it('updates and returns the task', async () => {
      const updated = { ...mockTask, title: 'Updated', status: TaskStatus.IN_PROGRESS };
      repo.findOneBy.mockResolvedValue({ ...mockTask });
      repo.save.mockResolvedValue(updated);
      const result = await service.update(1, { title: 'Updated', status: TaskStatus.IN_PROGRESS });
      expect(result.title).toBe('Updated');
      expect(result.status).toBe(TaskStatus.IN_PROGRESS);
    });

    it('throws NotFoundException when task does not exist', async () => {
      repo.findOneBy.mockResolvedValue(null);
      await expect(service.update(99, { title: 'x' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('removes the task without returning a value', async () => {
      repo.findOneBy.mockResolvedValue(mockTask);
      repo.remove.mockResolvedValue(mockTask);
      await expect(service.remove(1)).resolves.toBeUndefined();
      expect(repo.remove).toHaveBeenCalledWith(mockTask);
    });

    it('throws NotFoundException when task does not exist', async () => {
      repo.findOneBy.mockResolvedValue(null);
      await expect(service.remove(99)).rejects.toThrow(NotFoundException);
    });
  });
});
