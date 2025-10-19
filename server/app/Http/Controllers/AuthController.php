<?php

namespace App\Http\Controllers;

use App\Mail\ResetPasswordMail;
use App\Mail\VerityMail;
use App\Models\User;
use GuzzleHttp\Psr7\Query;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Redis; // ✅ thêm dòng này
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{

    public function register(Request $request)
    {
        try {
            User::create($request->all());

            return response()->json([
                "message" => "User registered successfully",
            ], 201);
        } catch (QueryException $e) {
            if ($e->getCode() === "23000") { // lỗi unique key
                return response()->json([
                    "message" => "Email already exists"
                ], 409); // HTTP 409 Conflict
            }
        }
    }


    public function verifyEmail(Request $request){
        $user = User::where('email', $request->email)->first();
        if ($user) {
            return response()->json([
                "message" => "Email already exists"
            ], 409);
        }
        $data = $request->all();
        $data['otp'] = rand(100000, 999999); // thêm OTP

        Redis::setex("verify:{$data['email']}", 300, json_encode($data));

        $check = Redis::get("verify:{$data['email']}");

        Log::info("Redis data: " . $check);
        Log::info("TTL: " . Redis::ttl("verify:{$data['email']}"));
        Log::info("Value: " . Redis::get("verify:{$data['email']}"));


        Mail::to($data['email'])->send(new VerityMail($data));
        return response()->json([
            "message" => "OTP sent to email",
            "data" => $data
        ], 200);
    }

    public function verifyOtp(Request $request){
        $data = $request->all();
        $storedData = Redis::get("verify:{$data['email']}");

        if (!$storedData) {
            return response()->json([
                "message" => "OTP expired or not found"
            ], 404);
        }

        $storedData = json_decode($storedData, true);

        if ($data['otp'] == $storedData['otp']) {
            Redis::del("verify:{$data['email']}"); // Xóa OTP sau khi xác thực thành công
            return response()->json([
                "message" => "OTP verified successfully",
                "data" => $storedData
            ], 200);
        } else {
            return response()->json([
                "message" => "Invalid OTP"
            ], 400);
        }
    }

    public function resendOtp(Request $request)
    {
        $email = $request['email'];

        if (!$email) {
            return response()->json([
                "message" => "Email là bắt buộc"
            ], 400);
        }

        // Lấy data cũ trong Redis (nếu có)
        $storedData = Redis::get("verify:$email");

        if (!$storedData) {
            return response()->json([
                "message" => "Không tìm thấy yêu cầu xác minh cho email này hoặc OTP đã hết hạn"
            ], 404);
        }

        $data = json_decode($storedData, true);

        // Tạo OTP mới
        $data['otp'] = rand(100000, 999999);

        // Lưu lại Redis (reset TTL 5 phút)
        Redis::setex("verify:$email", 300, json_encode($data));

        // Gửi lại email OTP
        Mail::to($email)->send(new VerityMail($data));

        Log::info("Resend OTP for: $email, OTP: " . $data['otp']);

        return response()->json([
            "message" => "OTP mới đã được gửi lại qua email",
        ], 200);
    }


    public function login(Request $request)
    {
        $user = User::where('email', $request->email)->first();

        if (!$user || !password_verify($request->password, $user->password)) {
            return response()->json([
                "message" => "Invalid email or password"
            ], 401);
        }

        // Tạo token
        $token = $user->createToken('remember_token')->plainTextToken;

        // Trả về response + lưu token vào cookie HttpOnly
        return response()->json([
            "message" => "Login successful",
            "user" => $user
        ], 200)->cookie(
            'auth_token',
            $token,
            60 * 24,     // 1 ngày
            '/',
            'localhost', // domain: cần match với frontend
            true,        // secure = true (dùng HTTPS)
            true,        // httpOnly
            false,
            'None'       // SameSite
        );
    }

    public function forgotPassword(Request $request)
    {
        $user = User::where('email', $request->email)->first();

        if (!$user) {
            return response()->json([
                "message" => "Email not found"
            ], 404);
        }

        $token = Str::random(60);

        Redis::setex("reset_password:$token", 300, json_encode($user));

        Mail::to($user->email)->send(new ResetPasswordMail(['token' => $token]));
        return response()->json([
            "message" => "Reset password email sent"
        ], 200);
    }

    public function resetPassword(Request $request)
    {
        $data = $request->all();
        $storedData = Redis::get("reset_password:{$data['token']}");

        if (!$storedData) {
            return response()->json([
                "message" => "Token expired or not found"
            ], 404);
        }

        $userData = json_decode($storedData, true);
        $user = User::find($userData['id']);

        if (!$user) {
            return response()->json([
                "message" => "User not found"
            ], 404);
        }

        $user->password = $data['password'];
        $user->save();

        Redis::del("reset_password:{$data['token']}"); // Xóa token sau khi đổi mật khẩu thành công

        return response()->json([
            "message" => "Password reset successfully"
        ], 200);
    }

    public function decodedToken(Request $request)
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        return response()->json(
            $user->only(['id', 'name', 'email', 'role','google_id','facebook_id']),
            200
        );
    }


    public function logout(Request $request)
    {
        $user = $request->user();

        if ($user) {
            // Xóa tất cả token của user này (hoặc bạn có thể xóa riêng token hiện tại nếu muốn)
            $user->tokens()->delete();

            // Xóa cookie
            return response()->json([
                "message" => "Logout successful"
            ], 200)->cookie(
                'auth_token',
                '',
                -1,       // set thời gian âm để xóa cookie
                '/',
                'localhost',
                true,
                true,
                false,
                'None'
            );
        }

        return response()->json([
            "message" => "User not authenticated"
        ], 401);
    }

    public function googleExchange(Request $request)
    {
        $accessToken = $request->access_token;

        // Xác thực token với Google
        $response = Http::get("https://www.googleapis.com/oauth2/v1/userinfo", [
            'access_token' => $accessToken,
        ]);

        if ($response->failed()) {
            return response()->json(['message' => 'Invalid Google token'], 401);
        }

        $googleUser = $response->json();

        $user = User::firstOrCreate(
            ['email' => $googleUser['email']],
            [
                'name' => $googleUser['name'],
                'password' => bcrypt(Str::random(16)), // chỉ tạo password cho user mới
                'role' => null, // hoặc để null, chọn role sau
            ]
        );

        if (!$user->google_id) {
            $user->google_id = $googleUser['id'];
            $user->save();
        }

        // Tạo token app (Sanctum)
        $token = $user->createToken('remember_token')->plainTextToken;

        return response()->json([
            "message" => "Login successful",
            "user" => $user
        ], 200)->cookie(
            'auth_token',
            $token,
            60 * 24,     // 1 ngày
            '/',
            'localhost', // domain: cần match với frontend
            true,        // secure = true (dùng HTTPS)
            true,        // httpOnly
            false,
            'None'       // SameSite
        );
    }

    public function facebookExchange(Request $request) {
        $accessToken = $request->accessToken;

         $response = Http::get("https://graph.facebook.com/me", [
            'fields' => 'id,name,email,picture',
            'access_token' => $accessToken,
        ]);

        if ($response->failed()) {
            return response()->json(['error' => 'Invalid Facebook token'], 401);
        }


        $fbUser = $response->json();

        $user = User::firstOrCreate(
            ['email' => $fbUser['email']],
            [
                'name' => $fbUser['name'],
                'password' => bcrypt(Str::random(16)), // chỉ tạo password cho user mới
                'role' => null, // hoặc để null, chọn role sau
            ]
        );

        if(!$user->facebook_id){
            $user->facebook_id = $fbUser['id'];
            $user->save();
        }

        $token = $user->createToken('remember_token')->plainTextToken;

         return response()->json([
            "message" => "Login successful",
            "user" => $user
        ], 200)->cookie(
            'auth_token',
            $token,
            60 * 24,     // 1 ngày
            '/',
            'localhost', // domain: cần match với frontend
            true,        // secure = true (dùng HTTPS)
            true,        // httpOnly
            false,
            'None'       // SameSite
        );
    }



}
