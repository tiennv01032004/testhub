<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <title>Đặt lại mật khẩu</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f6f9fc;
            color: #333;
            padding: 20px;
        }
        .container {
            max-width: 600px;
            margin: auto;
            background: #ffffff;
            border-radius: 8px;
            padding: 30px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        }
        h2 {
            color: #2c3e50;
        }
        .btn {
            display: inline-block;
            background-color: #4F46E5;
            color: #fff !important;
            padding: 12px 24px;
            border-radius: 6px;
            text-decoration: none;
            font-weight: bold;
            margin: 20px 0;
        }
        .btn:hover {
            background-color: #4338CA;
        }
        .footer {
            font-size: 12px;
            color: #888;
            margin-top: 30px;
            text-align: center;
        }
    </style>
</head>
<body>
    <div class="container">
        <h2>Yêu cầu đặt lại mật khẩu</h2>
        <p>Xin chào,</p>
        <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn tại <strong>{{ config('app.name') }}</strong>.</p>
        <p>Vui lòng nhấp vào nút bên dưới để đặt lại mật khẩu:</p>

        <p style="text-align: center;">
            <a href="{{ config('frontend.url') }}/reset-password?token={{ $token['token'] }}" class="btn">Đặt lại mật khẩu</a>
        </p>

        <p><strong>Lưu ý:</strong> Liên kết này chỉ có hiệu lực trong vòng <strong>5 phút</strong>. Nếu bạn không yêu cầu, vui lòng bỏ qua email này và mật khẩu của bạn sẽ không thay đổi.</p>

        <p>Trân trọng,<br>
        Đội ngũ <strong>{{ config('app.name') }}</strong></p>

        <div class="footer">
            © {{ date('Y') }} {{ config('app.name') }}. Mọi quyền được bảo lưu.
        </div>
    </div>
</body>
</html>
