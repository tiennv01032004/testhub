<?php

use App\Events\MessageSent;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\GoogleController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});




Route::get('/test-broadcast', function () {
    broadcast(new MessageSent("Xin chào từ Laravel 🚀"));
    return "Đã gửi event!";
});

