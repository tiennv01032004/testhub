<?php

namespace App\Http\Controllers;

use App\Events\MessageSent;
use App\Models\Exam;
use App\Models\ExamAttempt;
use App\Models\User;
use Illuminate\Http\Request;

class ExamAttemptController extends Controller
{
    //
    public function store(Request $request)
    {
        $exam = Exam::findOrFail($request->exam_id);

        // $attempt = ExamAttempt::create($request->all());
        $attempt = ExamAttempt::create([
            ...$request->all(),
            'started_at' => now(),
            'finished_at' => now()->addMinutes($exam->duration_minutes),
        ]);

        broadcast(new MessageSent("message"));

        return response()->json($attempt, 201);
    }

    public function getAttemptsByUser(string $id)
    {
        $attempts = ExamAttempt::with(['user', 'exam.questions.options','answers.option'])
            ->where('user_id', $id)
            ->get();

        if ($attempts->isEmpty()) {
            return response()->json(['message' => 'No attempts found for this user'], 404);
        }

        return response()->json($attempts, 200);
    }

    public function getAttemptsByExam(string $id)
    {
        $attempts = ExamAttempt::with(['user', 'exam.questions.options','answers.option'])
            ->where('exam_id', $id)
            ->get();

        if ($attempts->isEmpty()) {
            return response()->json(['message' => 'No attempts found for this exam'], 404);
        }

        return response()->json($attempts, 200);
    }


    public function show(string $id) {
        $exam_attempt = ExamAttempt::with(['user','exam'])->find($id);
        return response()->json($exam_attempt, 200);
    }

    public function update(Request $request, string $id) {
        $attempt = ExamAttempt::findOrFail($id);

        $attempt->update($request->all());
        return response()->json($attempt, 200);
    }

    public function check(Request $request) {
        $user_id = $request->user_id;
        $exam_id = $request->exam_id;

        $attempt = ExamAttempt::where('user_id', $user_id)->where('exam_id', $exam_id)->first();

        if ($attempt && $attempt->finished_at < now() && $attempt->status === 'in_progress') {
            $attempt->update(['status' => 'time_expired']);
        }

        if($attempt) {
            $remaining = now()->diffInSeconds($attempt->finished_at, false);
            $remaining = max(0, $remaining); // tránh âm
            $attempt->remaining_seconds = ceil($remaining);
            $attempt->server_now = now();
        }


        return response()->json($attempt, 200);
    }


}
