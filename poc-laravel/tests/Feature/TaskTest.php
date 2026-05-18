<?php

namespace Tests\Feature;

use App\Models\Task;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaskTest extends TestCase
{
    use RefreshDatabase;

    // --- index ---

    public function test_index_returns_all_tasks(): void
    {
        Task::create(['title' => 'Task A', 'status' => 'pending']);
        Task::create(['title' => 'Task B', 'status' => 'done']);

        $this->getJson('/api/tasks')
            ->assertOk()
            ->assertJsonCount(2);
    }

    // --- show ---

    public function test_show_returns_task(): void
    {
        $task = Task::create(['title' => 'My Task', 'status' => 'pending']);

        $this->getJson("/api/tasks/{$task->id}")
            ->assertOk()
            ->assertJsonFragment(['title' => 'My Task']);
    }

    public function test_show_returns_404_for_missing_task(): void
    {
        $this->getJson('/api/tasks/9999')
            ->assertNotFound();
    }

    // --- store ---

    public function test_store_creates_task_with_valid_data(): void
    {
        $payload = [
            'title'       => 'Nova tarefa',
            'description' => 'Descrição opcional',
            'status'      => 'in_progress',
            'due_date'    => '2026-06-01',
        ];

        $this->postJson('/api/tasks', $payload)
            ->assertCreated()
            ->assertJsonFragment(['title' => 'Nova tarefa', 'status' => 'in_progress']);

        $this->assertDatabaseHas('tasks', ['title' => 'Nova tarefa']);
    }

    public function test_store_uses_pending_as_default_status(): void
    {
        $this->postJson('/api/tasks', ['title' => 'Sem status'])
            ->assertCreated()
            ->assertJsonFragment(['status' => 'pending']);
    }

    public function test_store_requires_title(): void
    {
        $this->postJson('/api/tasks', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title']);
    }

    public function test_store_rejects_title_over_255_chars(): void
    {
        $this->postJson('/api/tasks', ['title' => str_repeat('a', 256)])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title']);
    }

    public function test_store_rejects_invalid_status(): void
    {
        $this->postJson('/api/tasks', ['title' => 'Task', 'status' => 'unknown'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['status']);
    }

    // --- update ---

    public function test_update_modifies_task(): void
    {
        $task = Task::create(['title' => 'Old title', 'status' => 'pending']);

        $this->putJson("/api/tasks/{$task->id}", ['title' => 'New title', 'status' => 'done'])
            ->assertOk()
            ->assertJsonFragment(['title' => 'New title', 'status' => 'done']);

        $this->assertDatabaseHas('tasks', ['id' => $task->id, 'title' => 'New title']);
    }

    public function test_update_returns_404_for_missing_task(): void
    {
        $this->putJson('/api/tasks/9999', ['title' => 'X'])
            ->assertNotFound();
    }

    // --- destroy ---

    public function test_destroy_deletes_task(): void
    {
        $task = Task::create(['title' => 'To delete', 'status' => 'pending']);

        $this->deleteJson("/api/tasks/{$task->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('tasks', ['id' => $task->id]);
    }

    public function test_destroy_returns_404_for_missing_task(): void
    {
        $this->deleteJson('/api/tasks/9999')
            ->assertNotFound();
    }
}
