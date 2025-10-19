<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Exam;
use App\Models\User;

class ExamAttempt extends Model
{
    //

    protected $fillable = [
        'exam_id',
        'user_id',
        'started_at',
        'finished_at',
        'score',
        'status',
        'created_at',
        'updated_at'
    ];

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
            'started_at' => 'datetime',
            'finished_at'   => 'datetime',
        ];
    }

    public function user() {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function exam() {
        return $this->belongsTo(Exam::class, 'exam_id');
    }

    public function answers()
    {
        return $this->hasMany(Answers::class, 'attempt_id');
    }
}
