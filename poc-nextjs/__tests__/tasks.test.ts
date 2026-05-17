import { describe, it, expect, beforeEach } from 'vitest'
import db from '@/lib/db'
import {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} from '@/lib/tasks'

beforeEach(() => {
  db.exec('DELETE FROM tasks')
})

describe('createTask', () => {
  it('creates a task with required fields only', () => {
    const task = createTask({ title: 'My task', status: 'pending' })
    expect(task.id).toBeTypeOf('number')
    expect(task.title).toBe('My task')
    expect(task.status).toBe('pending')
    expect(task.description).toBeNull()
    expect(task.due_date).toBeNull()
  })

  it('creates a task with all fields', () => {
    const task = createTask({
      title: 'Full task',
      description: 'Details here',
      status: 'in_progress',
      due_date: '2026-12-31',
    })
    expect(task.description).toBe('Details here')
    expect(task.status).toBe('in_progress')
    expect(task.due_date).toBe('2026-12-31')
  })

  it('defaults status to pending when not provided', () => {
    const task = createTask({ title: 'No status' })
    expect(task.status).toBe('pending')
  })
})

describe('getAllTasks', () => {
  it('returns empty array when no tasks exist', () => {
    expect(getAllTasks()).toEqual([])
  })

  it('returns all created tasks', () => {
    createTask({ title: 'Task A', status: 'pending' })
    createTask({ title: 'Task B', status: 'done' })
    expect(getAllTasks()).toHaveLength(2)
  })
})

describe('getTaskById', () => {
  it('returns the task for a valid id', () => {
    const created = createTask({ title: 'Find me', status: 'pending' })
    const found = getTaskById(created.id)
    expect(found?.title).toBe('Find me')
  })

  it('returns undefined for a non-existent id', () => {
    expect(getTaskById(9999)).toBeUndefined()
  })
})

describe('updateTask', () => {
  it('updates specified fields and leaves others intact', () => {
    const task = createTask({ title: 'Original', status: 'pending' })
    const updated = updateTask(task.id, { status: 'done' })
    expect(updated?.status).toBe('done')
    expect(updated?.title).toBe('Original')
  })

  it('returns undefined for a non-existent id', () => {
    expect(updateTask(9999, { title: 'Ghost' })).toBeUndefined()
  })

  it('updates all fields at once', () => {
    const task = createTask({ title: 'Old', status: 'pending' })
    const updated = updateTask(task.id, {
      title: 'New',
      description: 'Added',
      status: 'in_progress',
      due_date: '2026-09-01',
    })
    expect(updated?.title).toBe('New')
    expect(updated?.description).toBe('Added')
    expect(updated?.status).toBe('in_progress')
    expect(updated?.due_date).toBe('2026-09-01')
  })
})

describe('deleteTask', () => {
  it('deletes an existing task and returns true', () => {
    const task = createTask({ title: 'Deletable', status: 'pending' })
    expect(deleteTask(task.id)).toBe(true)
    expect(getTaskById(task.id)).toBeUndefined()
  })

  it('returns false for a non-existent id', () => {
    expect(deleteTask(9999)).toBe(false)
  })
})
