<?php

namespace App\Http\Controllers;

use App\Models\Answers;
use Illuminate\Http\Request;

class AnswersController extends Controller
{
    //

    public function index() {
        $answer = Answers::with(['question','option','attemp']);
        return response()->json($answer,200);
    }

    public function store(Request $request) {
        $answer = Answers::create($request->all());
        $answer->load(['question', 'option', 'attempt']);

        return response()->json($answer, 201);
    }
}
