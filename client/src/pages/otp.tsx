import { useRef, useState } from "react";
import { authServices } from "../services/authServices";
import { useSearchParams } from "react-router-dom";
import { AxiosError } from "axios";
import Swal from "sweetalert2";

function OTP() {
  const inputsRef = useRef<HTMLInputElement[]>([]);

  const [submit, setSubmit] = useState(false);
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otp = inputsRef.current.map((input) => input.value).join("");

    if (otp.length < 6) {
      setSubmit(false);
      return;
    }
    setSubmit(true);

    try {
      Swal.fire({
        title: "Đang xác minh...",
        didOpen: () => {
          Swal.showLoading();
        },
        allowOutsideClick: false,
      });

      const res = await authServices.verifyOtp({ email, otp });

      if (res.status === 200) {
        const register = await authServices.register(res.data.data);
        if (register.status === 201) {
          Swal.fire({
            icon: "success",
            title: "Thành công",
            text: "Xác minh email thành công. Vui lòng đăng nhập",
          }).then(() => {
            window.location.href = "/login";
          });
        }
      }
    } catch (error) {
      console.log(error);

      const err = error as AxiosError;
      if (err.response?.status === 404) {
        Swal.fire({
          icon: "error",
          title: "Lỗi",
          text: "OTP đã hết hạn. Vui lòng đăng ký lại",
          allowOutsideClick: false,
        }).then(() => {
          window.location.href = "/register";
        });
      }
      if (err.response?.status === 400) {
        Swal.fire({
          icon: "error",
          title: "Lỗi",
          text: "OTP không đúng. Vui lòng thử lại",
          allowOutsideClick: false,
        }).then(() => {
          inputsRef.current.forEach((input) => (input.value = ""));
          inputsRef.current[0].focus();
          setSubmit(false);
        });
      }
    }
  };

  const handleResendOtp = async () => {
    try {
      Swal.fire({
        title: "Đang gửi lại OTP...",
        didOpen: () => {
          Swal.showLoading();
        },
        allowOutsideClick: false,
      });

      const res = await authServices.resendOtp({ email });
      if (res.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Thành công",
          text: "Gửi lại OTP thành công. Vui lòng kiểm tra email",
        });
      }
    } catch (error) {
      const err = error as AxiosError;
      if (err.response?.status === 404) {
        Swal.fire({
          icon: "error",
          title: "Lỗi",
          text: err.message,
          allowOutsideClick: false,
        }).then(() => {
          window.location.href = "/register";
        });
      }
    }
  };

  return (
    <div className="max-w-md mx-auto text-center bg-white px-4 sm:px-8 py-10 rounded-xl shadow">
      <header className="mb-8">
        <h1 className="text-2xl font-bold mb-1">Xác minh email</h1>
        <p className="text-[15px] text-slate-500">
          Nhập mã xác minh gồm 6 chữ số đã được gửi đến email của bạn.
        </p>
      </header>
      <form id="otp-form">
        <div className="flex items-center justify-center gap-3">
          {[0, 1, 2, 3, 4, 5].map((_, index) => (
            <input
              key={index}
              ref={(el) => {
                if (el) inputsRef.current[index] = el;
              }}
              type="text"
              className="w-14 h-14 text-center text-2xl font-extrabold text-slate-900 bg-slate-100 border border-transparent hover:border-slate-200 appearance-none rounded p-4 outline-none focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              onInput={(e) => {
                e.currentTarget.value = e.currentTarget.value.replace(
                  /[^0-9]/g,
                  ""
                );
                const otp = inputsRef.current
                  .map((input) => input.value)
                  .join("");
                if (otp.length === 6) {
                  setSubmit(true);
                } else {
                  setSubmit(false);
                }

                if (
                  e.currentTarget.value &&
                  index < inputsRef.current.length - 1
                ) {
                  inputsRef.current[index + 1].focus();
                }
              }}
              onKeyDown={(e) => {
                if (
                  e.key === "Backspace" &&
                  !e.currentTarget.value &&
                  index > 0
                ) {
                  inputsRef.current[index - 1].focus();
                }
              }}
              maxLength={1}
            />
          ))}
        </div>
        <div className="max-w-[260px] mx-auto mt-4">
          <button
            type="submit"
            onClick={handleSubmit}
            className={`${
              !submit && "opacity-50 cursor-not-allowed"
            } w-full inline-flex justify-center whitespace-nowrap rounded-lg bg-indigo-500 px-3.5 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-950/10 hover:bg-indigo-600 focus:outline-none focus:ring focus:ring-indigo-300 focus-visible:outline-none focus-visible:ring focus-visible:ring-indigo-300 transition-colors duration-150`}
          >
            Xác Nhận
          </button>
        </div>
      </form>
      <div className="text-sm text-slate-500 mt-4">
        Bạn chưa nhận được mã xác minh?{" "}
        <a
          className="font-medium text-indigo-500 hover:text-indigo-600"
          href="#0"
          onClick={handleResendOtp}
        >
          Gửi lại
        </a>
      </div>
    </div>
  );
}

export default OTP;
