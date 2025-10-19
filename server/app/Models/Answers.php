<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Questions;
use App\Models\ExamAttempt;
use App\Models\Options;

class Answers extends Model
{
    //

    protected $fillable = [
        'attempt_id',
        'question_id',
        'option_id',
        "answer_text",
        'marks_obtained',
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

    public function question(){
        return $this->belongsTo(Questions::class, 'question_id');
    }

    public function attempt() {
        return $this->belongsTo(ExamAttempt::class, 'attempt_id');
    }

    public function option(){
        return $this->belongsTo(Options::class, 'option_id');
    }

}
