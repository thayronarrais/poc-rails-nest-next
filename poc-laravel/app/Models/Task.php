<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    protected $fillable = ['title', 'description', 'status', 'due_date'];

    protected $attributes = ['status' => 'pending'];

    protected $casts = [
        'due_date' => 'date',
    ];
}
