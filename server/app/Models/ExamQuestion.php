<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Exam;
use App\Models\Questions;

class ExamQuestion extends Model
{
    //
    protected $fillable = [
        "exam_id",
        "question_id",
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

    public function exams() {
        return $this->hasMany(Exam::class, 'exam_id');
    }

    public function questions(){
        return $this->hasMany(Questions::class, 'question_id');
    }
}
