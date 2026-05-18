<?php

namespace Database\Seeders;

use App\Models\Task;
use Illuminate\Database\Seeder;

class TaskSeeder extends Seeder
{
    public function run(): void
    {
        $tasks = [
            [
                'title'       => 'Configurar ambiente de desenvolvimento',
                'description' => 'Instalar PHP, Composer e configurar o Laravel localmente.',
                'status'      => 'done',
                'due_date'    => '2026-05-01',
            ],
            [
                'title'       => 'Criar CRUD de tarefas',
                'description' => 'Implementar endpoints REST para gerenciar tarefas.',
                'status'      => 'done',
                'due_date'    => '2026-05-18',
            ],
            [
                'title'       => 'Escrever testes automatizados',
                'description' => 'Cobrir os principais casos de uso com PHPUnit.',
                'status'      => 'in_progress',
                'due_date'    => '2026-05-20',
            ],
            [
                'title'       => 'Revisar documentação da API',
                'description' => null,
                'status'      => 'pending',
                'due_date'    => '2026-05-25',
            ],
            [
                'title'       => 'Deploy em produção',
                'description' => 'Publicar a aplicação no servidor de produção.',
                'status'      => 'pending',
                'due_date'    => null,
            ],
        ];

        foreach ($tasks as $task) {
            Task::create($task);
        }
    }
}
