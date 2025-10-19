<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>Xác minh email</title>
  <style>
    body { font-family: Arial, sans-serif; color:#333; line-height:1.4; padding:20px; }
    .container { max-width:600px; margin:0 auto; border:1px solid #eaeaea; padding:24px; border-radius:8px; }
    .otp { display:inline-block; padding:12px 18px; font-size:20px; letter-spacing:4px; border:1px dashed #ccc; border-radius:6px; margin:16px 0; }
    .btn { display:inline-block; padding:10px 16px; text-decoration:none; border-radius:6px; background:#2563eb; color:#fff; }
    .muted { color:#666; font-size:13px; }
  </style>
</head>
<body>
  <div class="container">
    <h2>Xin chào {{$user['name']}},</h2>
    <p>Cảm ơn bạn đã đăng ký tài khoản tại <strong>TestHub</strong>.</p>

    <p>Để hoàn tất, vui lòng nhập mã xác minh (OTP) sau:</p>

    <div class="otp">{{$user['otp']}}</div>

    <p class="muted">Mã sẽ hết hiệu lực sau <strong>5 phút</strong>. Nếu bạn không yêu cầu mã này, bạn có thể bỏ qua email này.</p>

    <p>Nếu gặp vấn đề, vui lòng liên hệ: <a href="mailto:support@testhub.com">support@testhub.com</a></p>

    <p>Trân trọng,<br/>Đội ngũ <strong>TestHub</strong></p>
  </div>
</body>
</html>
