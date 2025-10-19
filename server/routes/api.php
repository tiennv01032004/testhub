<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\GoogleController;
use Illuminate\Support\Facades\Broadcast;

// AuthController
Route::prefix('auth')->group(function () {
    Route::post("/register", [AuthController::class, 'register']);
    Route::post("/verify-otp", [AuthController::class, 'verifyOtp']);
    Route::post('/verify-email', [AuthController::class, 'verifyEmail']);
    Route::post('/resend-otp', [AuthController::class, 'resendOtp']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
    Route::get('/decoded-token', [AuthController::class, 'decodedToken'])->middleware('auth.token');
    Route::post("/logout", [AuthController::class,'logout'])->middleware('auth.token');
    Route::post("/google-exchange", [AuthController::class, 'googleExchange']);
    Route::post("/facebook-exchange",[AuthController::class, 'facebookExchange']);
});


// UserController
Route::apiResource('/users', App\Http\Controllers\UserController::class)->middleware('auth.token');

// ExamController
Route::apiResource('/exams', App\Http\Controllers\ExamController::class)->middleware('auth.token');
Route::get("/exams/created-by/{id}", [App\Http\Controllers\ExamController::class, 'findbyCreated'])->middleware('auth.token');


// QuestionController
Route::get('/questions/created-by/{id}', [App\Http\Controllers\QuestionController::class, 'findbyCreated'])->middleware('auth.token');
Route::apiResource('/questions', App\Http\Controllers\QuestionController::class)->middleware('auth.token');


// ExamAttemptController
Route::get("/exam_attempt/check", [App\Http\Controllers\ExamAttemptController::class,'check'])->middleware('auth.token');
Route::get('/exam_attempt/userid/{id}',[App\Http\Controllers\ExamAttemptController::class,'getAttemptsByUser'])->middleware('auth.token');
Route::get('/exam_attempt/examid/{id}',[App\Http\Controllers\ExamAttemptController::class,'getAttemptsByExam'])->middleware('auth.token');
Route::apiResource('/exam_attempt', App\Http\Controllers\ExamAttemptController::class)->middleware('auth.token');

// AnswerController
Route::apiResource('/answers', App\Http\Controllers\AnswersController::class)->middleware('auth.token');




// MonitorController
