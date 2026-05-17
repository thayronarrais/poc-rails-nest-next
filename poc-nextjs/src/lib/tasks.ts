import { z } from 'zod/v4'
import db from './db'

export const TaskStatus = z.enum(['pending', 'in_progress', 'done'])

export const CreateTaskSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
  status: TaskStatus.default('pending'),
  due_date: z.iso.date().optional(),
})

export const UpdateTaskSchema = CreateTaskSchema.partial()

export type Task = {
  id: number
  title: string
  description: string | null
  status: 'pending' | 'in_progress' | 'done'
  due_date: string | null
  created_at: string
  updated_at: string
}

export function getAllTasks(): Task[] {
  return db.prepare('SELECT * FROM tasks ORDER BY created_at DESC').all() as Task[]
}

export function getTaskById(id: number): Task | undefined {
  return db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as Task | undefined
}

export function createTask(data: z.infer<typeof CreateTaskSchema>): Task {
  const { title, description = null, status = 'pending', due_date = null } = data
  const { lastInsertRowid } = db
    .prepare('INSERT INTO tasks (title, description, status, due_date) VALUES (?, ?, ?, ?)')
    .run(title, description, status, due_date)
  return getTaskById(Number(lastInsertRowid))!
}

export function updateTask(
  id: number,
  data: z.infer<typeof UpdateTaskSchema>,
): Task | undefined {
  const existing = getTaskById(id)
  if (!existing) return undefined

  const title = data.title ?? existing.title
  const description = data.description !== undefined ? data.description : existing.description
  const status = data.status ?? existing.status
  const due_date = data.due_date !== undefined ? data.due_date : existing.due_date

  db.prepare(
    `UPDATE tasks SET title = ?, description = ?, status = ?, due_date = ?,
     updated_at = datetime('now') WHERE id = ?`,
  ).run(title, description, status, due_date, id)

  return getTaskById(id)!
}

export function deleteTask(id: number): boolean {
  const { changes } = db.prepare('DELETE FROM tasks WHERE id = ?').run(id)
  return changes > 0
}
