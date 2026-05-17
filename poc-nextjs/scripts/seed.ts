import { createTask } from '../src/lib/tasks'

const seeds = [
  {
    title: 'Design database schema',
    description: 'Define tables and relationships for the project',
    status: 'done' as const,
    due_date: '2026-04-01',
  },
  {
    title: 'Implement authentication',
    description: 'Add JWT-based login and registration flows',
    status: 'in_progress' as const,
    due_date: '2026-05-20',
  },
  {
    title: 'Write API documentation',
    description: 'Document all REST endpoints using OpenAPI spec',
    status: 'pending' as const,
    due_date: '2026-06-01',
  },
  {
    title: 'Set up CI/CD pipeline',
    description: undefined,
    status: 'pending' as const,
    due_date: '2026-06-15',
  },
  {
    title: 'Performance audit',
    description: 'Profile and optimize slow queries and API responses',
    status: 'pending' as const,
    due_date: undefined,
  },
]

for (const data of seeds) {
  const task = createTask(data)
  console.log(`Created task #${task.id}: ${task.title} [${task.status}]`)
}

console.log('\nSeeded 5 tasks successfully.')
