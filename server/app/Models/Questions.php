<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Options;
use App\Models\ExamQuestion;


class Questions extends Model
{
    //

    protected $fillable = [
        'question_text',
        'created_by',
        "created_at",
        "updated_at"
    ];


    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    public function options() {
        return $this->hasMany(Options::class, 'question_id');
    }

    public function exams() {
        return $this->belongsToMany(Exam::class, 'exam_question', 'question_id', 'exam_id');
    }
}
