import type { NextRequest } from 'next/server'
import { getTaskById, updateTask, deleteTask, UpdateTaskSchema } from '@/lib/tasks'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const task = getTaskById(Number(id))

  if (!task) {
    return Response.json({ error: 'Task not found' }, { status: 404 })
  }

  return Response.json(task)
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const body = await request.json()
  const result = UpdateTaskSchema.safeParse(body)

  if (!result.success) {
    return Response.json({ errors: result.error.flatten().fieldErrors }, { status: 422 })
  }

  const task = updateTask(Number(id), result.data)

  if (!task) {
    return Response.json({ error: 'Task not found' }, { status: 404 })
  }

  return Response.json(task)
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const deleted = deleteTask(Number(id))

  if (!deleted) {
    return Response.json({ error: 'Task not found' }, { status: 404 })
  }

  return new Response(null, { status: 204 })
}
