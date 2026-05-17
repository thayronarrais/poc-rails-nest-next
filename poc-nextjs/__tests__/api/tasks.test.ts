import { describe, it, expect, beforeEach } from 'vitest'
import db from '@/lib/db'
import { createTask } from '@/lib/tasks'
import { GET as listTasks, POST as createTaskRoute } from '@/app/api/tasks/route'
import {
  GET as getTask,
  PUT as updateTaskRoute,
  DELETE as deleteTaskRoute,
} from '@/app/api/tasks/[id]/route'

function makeRequest(method: string, body?: unknown): Request {
  return new Request('http://localhost/api/tasks', {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  })
}

function idParams(id: number) {
  return { params: Promise.resolve({ id: String(id) }) }
}

beforeEach(() => {
  db.exec('DELETE FROM tasks')
})

describe('GET /api/tasks', () => {
  it('returns 200 with an empty list', async () => {
    const res = await listTasks()
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual([])
  })

  it('returns all tasks', async () => {
    createTask({ title: 'A', status: 'pending' })
    createTask({ title: 'B', status: 'done' })
    const res = await listTasks()
    const data = await res.json()
    expect(data).toHaveLength(2)
  })
})

describe('POST /api/tasks', () => {
  it('creates a task and returns 201', async () => {
    const res = await createTaskRoute(makeRequest('POST', { title: 'New task' }) as any)
    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.title).toBe('New task')
    expect(data.status).toBe('pending')
    expect(data.id).toBeTypeOf('number')
  })

  it('returns 422 when title is missing', async () => {
    const res = await createTaskRoute(makeRequest('POST', { description: 'no title' }) as any)
    expect(res.status).toBe(422)
    const data = await res.json()
    expect(data.errors).toBeDefined()
  })

  it('returns 422 when title exceeds 255 characters', async () => {
    const res = await createTaskRoute(
      makeRequest('POST', { title: 'x'.repeat(256) }) as any,
    )
    expect(res.status).toBe(422)
  })

  it('returns 422 for invalid status value', async () => {
    const res = await createTaskRoute(
      makeRequest('POST', { title: 'Task', status: 'invalid' }) as any,
    )
    expect(res.status).toBe(422)
  })
})

describe('GET /api/tasks/[id]', () => {
  it('returns the task for a valid id', async () => {
    const task = createTask({ title: 'Find me', status: 'pending' })
    const res = await getTask(new Request('http://localhost') as any, idParams(task.id))
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.title).toBe('Find me')
  })

  it('returns 404 for a non-existent id', async () => {
    const res = await getTask(new Request('http://localhost') as any, idParams(9999))
    expect(res.status).toBe(404)
  })
})

describe('PUT /api/tasks/[id]', () => {
  it('updates the task and returns it', async () => {
    const task = createTask({ title: 'Old', status: 'pending' })
    const res = await updateTaskRoute(
      makeRequest('PUT', { status: 'done' }) as any,
      idParams(task.id),
    )
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.status).toBe('done')
    expect(data.title).toBe('Old')
  })

  it('returns 404 for a non-existent id', async () => {
    const res = await updateTaskRoute(
      makeRequest('PUT', { title: 'Ghost' }) as any,
      idParams(9999),
    )
    expect(res.status).toBe(404)
  })

  it('returns 422 for invalid payload', async () => {
    const task = createTask({ title: 'Valid', status: 'pending' })
    const res = await updateTaskRoute(
      makeRequest('PUT', { status: 'not_a_status' }) as any,
      idParams(task.id),
    )
    expect(res.status).toBe(422)
  })
})

describe('DELETE /api/tasks/[id]', () => {
  it('deletes the task and returns 204', async () => {
    const task = createTask({ title: 'Delete me', status: 'pending' })
    const res = await deleteTaskRoute(
      new Request('http://localhost') as any,
      idParams(task.id),
    )
    expect(res.status).toBe(204)
  })

  it('returns 404 for a non-existent id', async () => {
    const res = await deleteTaskRoute(
      new Request('http://localhost') as any,
      idParams(9999),
    )
    expect(res.status).toBe(404)
  })
})
