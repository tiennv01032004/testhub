<?php

namespace App\Http\Controllers;

use App\Models\Exam;
use App\Models\Questions;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;


class QuestionController extends Controller
{
    //

    public function index(){
        $questions = Questions::with('options')->get();
        return response()->json($questions);
    }

    public function findbyCreated($id){
        $questions = Questions::with('options')->where('created_by', $id)->get();
        return response()->json($questions, 200);
    }

    public function store(Request $request) {
        $question = Questions::create($request->only(['question_text', 'marks', 'created_by']));

        foreach ($request->options as $opt) {
            $question->options()->create($opt);
        }

        $question->load('options'); // load lại kèm options
        return response()->json($question,201);
    }

    public function update(Request $request, $id) {


        $question = Questions::find($id);
        if (!$question) {
            return response()->json(['message' => 'Question not found'], 404);
        }

        $inExam = DB::table('exam_question')
            ->where('question_id', $id)->first();

        $exam = Exam::find($inExam->exam_id);

        if(now() >= $exam->time_start) {
            return response()->json([
                'message' => 'Kỳ thi đã bắt đầu không thể chỉnh sửa'
            ], 400);
        }

        $question->update($request->only(['question_text', 'marks']));

        // Xoá các options cũ
        $question->options()->delete();

        // Thêm các options mới
        foreach ($request->options as $opt) {
            $question->options()->create($opt);
        }


        $question->load('options'); // load lại kèm options
        return response()->json($question, 200);
    }

    public function destroy($id) {
        $question = Questions::find($id);
        if (!$question) {
            return response()->json(['message' => 'Question not found'], 404);
        }

        $inExam = DB::table('exam_question')
            ->where('question_id', $id)->first();

        $exam = Exam::find($inExam->exam_id);

        if(now() >= $exam->time_start) {
            return response()->json([
                'message' => 'Kỳ thi đã bắt đầu không thể xóa'
            ], 400);
        }

        // Xoá các options liên quan
        $question->options()->delete();

        // Xoá câu hỏi
        $question->delete();

        return response()->json(['message' => 'Question deleted'], 200);
    }
}
