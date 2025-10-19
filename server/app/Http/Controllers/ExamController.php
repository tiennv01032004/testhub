<?php

namespace App\Http\Controllers;

use App\Models\Exam;
use Illuminate\Http\Request;

class ExamController extends Controller
{
    //

    public function index()
    {
        $exams = Exam::with(['questions.options', 'creator'])->get();
        return response()->json($exams, 200);
    }

    public function show(string $id) {
        $exam = Exam::with('questions.options')->findOrFail($id);
        return response()->json($exam,200);
    }

    public function store(Request $request)
    {
        $exam = Exam::create($request->all());

        if ($request->has('question_ids')) {
            $exam->questions()->attach($request->question_ids);
        }

        $exam->load('questions');
        return response()->json($exam, 201);
    }

    public function findbyCreated(string $id) {
        $exams = Exam::with('questions.options')->where('created_by', $id)->get();
        return response()->json($exams, 200);
    }

    public function update(Request $request, string $id) {
        $exam = Exam::with('questions.options')->findOrFail($id);
        $exam->update($request->only(['title', 'description', 'duration_minutes', 'total_marks','time_start', 'time_end']));
        return response()->json($exam,200);
    }

    public function destroy(string $id) {
        $exam = Exam::find($id);
        if (!$exam) {
            return response()->json(['message' => 'Exam not found'], 404);
        }


        if(now() >= $exam->time_start) {
            return response()->json([
                'message' => 'Kỳ thi đã bắt đầu không thể xóa'
            ], 400);
        }

        $exam->questions()->detach();
        $exam->delete();
        return response()->json(['message' => 'Exam deleted'], 200);
    }

}
