<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\ExamQuestion;

class Exam extends Model
{
    //

     protected $fillable = [
        'title',
        'description',
        'duration_minutes',
        "total_marks",
        "time_start",
        "time_end",
        "created_by",
        "created_at",
        "updated_at"
    ];


    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
            'time_start' => 'datetime',
            'time_end'   => 'datetime',
        ];
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function questions() {
        return $this->belongsToMany(Questions::class, 'exam_question', 'exam_id', 'question_id');
    }
}
