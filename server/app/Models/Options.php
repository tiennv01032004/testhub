<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Questions;

class Options extends Model
{
    //
    protected $fillable = [
        'option_text',
        'is_correct',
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

    public function question() {
        return $this->belongsTo(Questions::class,'question_id');
    }
}
