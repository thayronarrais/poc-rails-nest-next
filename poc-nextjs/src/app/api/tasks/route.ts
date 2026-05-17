import type { NextRequest } from 'next/server'
import { getAllTasks, createTask, CreateTaskSchema } from '@/lib/tasks'

export async function GET() {
  const tasks = getAllTasks()
  return Response.json(tasks)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const result = CreateTaskSchema.safeParse(body)

  if (!result.success) {
    return Response.json({ errors: result.error.flatten().fieldErrors }, { status: 422 })
  }

  const task = createTask(result.data)
  return Response.json(task, { status: 201 })
}
