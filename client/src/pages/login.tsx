import { useForm } from "react-hook-form";
import logo from "../assets/img/logo.png";
import { useMutation } from "@tanstack/react-query";
import { authServices } from "../services/authServices";
import { AxiosError } from "axios";
import Swal from "sweetalert2";
import type { Login } from "../types/Auth";
import { useGoogleLogin } from "@react-oauth/google";
import FacebookLogin from "@greatsumini/react-facebook-login";
import { userServices } from "../services/userServices";

const selectRole = async (): Promise<"student" | "teacher" | null> => {
  const { value } = await Swal.fire({
    title: "Chọn vai trò của bạn",
    input: "radio",
    inputOptions: {
      student: "Học sinh",
      teacher: "Giáo viên",
    },
    inputValidator: (value) => {
      if (!value) return "Bạn phải chọn một vai trò!";
      return null;
    },
    allowOutsideClick: false,
  });

  if (!value) return null;
  return value as "student" | "teacher";
};

function Login() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<Login>();

  const onSubmit = (data: Login) => {
    Swal.fire({
      title: "Đang đăng nhập...",
      didOpen: () => {
        Swal.showLoading();
      },
      allowOutsideClick: false,
    });
    mutation.mutate(data);
  };

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (response) => {
      Swal.fire({
        title: "Đang đăng nhập...",
        didOpen: () => {
          Swal.showLoading();
        },
        allowOutsideClick: false,
      });

      let role: "student" | "teacher" | null;

      const res = await authServices.googleExchange(response);
      console.log(res);

      if (res.status === 200) {
        if (!res.data.user.role) {
          role = await selectRole();
          if (!role) return;
          await userServices.updateUser({ role }, res.data.user.id);
        }
        Swal.fire({
          icon: "success",
          title: "Thành công",
          text: "Đăng nhập thành công",
          allowOutsideClick: false,
        }).then(() => {
          window.location.href = "/home"; // Chuyển hướng đến trang chủ
        });
      }
    },
    onError: () => console.log("Login Failed"),
  });

  const handleFacebookLogin = {
    handleSuccess: async (response: unknown) => {
      Swal.fire({
        title: "Đang đăng nhập...",
        didOpen: () => {
          Swal.showLoading();
        },
        allowOutsideClick: false,
      });

      let role: "student" | "teacher" | null;

      const res = await authServices.facebookExchange(response);
      console.log(res);

      if (res.status === 200) {
        if (!res.data.user.role) {
          role = await selectRole();
          if (!role) return;
          await userServices.updateUser({ role }, res.data.user.id);
        }
        Swal.fire({
          icon: "success",
          title: "Thành công",
          text: "Đăng nhập thành công",
          allowOutsideClick: false,
        }).then(() => {
          window.location.href = "/home"; // Chuyển hướng đến trang chủ
        });
      }
    },
    handleFail: (error: unknown) => {
      console.error("Login failed:", error);
    },
  };

  const mutation = useMutation({
    mutationFn: async (data: Login) => {
      const res = await authServices.login(data);
      return res.data;
    },
    onSuccess: (data) => {
      console.log("Login successful:", data);
      Swal.fire({
        icon: "success",
        title: "Thành công",
        text: "Đăng nhập thành công",
        allowOutsideClick: false,
      }).then(() => {
        window.location.href = "/home"; // Chuyển hướng đến trang chủ
      });
    },
    onError: (error: AxiosError) => {
      console.error("Login failed:", error);
      if (error.response?.status === 401) {
        Swal.fire({
          icon: "error",
          title: "Lỗi",
          text: "Email hoặc mật khẩu không đúng. Vui lòng thử lại",
          allowOutsideClick: false,
        });
      }
    },
  });

  const email = watch("email");
  const password = watch("password");
  const isDisabled = !email || !password;

  return (
    <div className=" flex flex-col justify-center py-12 h-screen">
      <div>
        <div className="flex justify-center bg-gray-100">
          <img src={logo} width={150} alt="" />
        </div>

        <h2 className="mt-6 text-center text-3xl font-extrabold text-primary">
          Đăng Nhập
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Địa chỉ Email
              </label>
              <div className="mt-1">
                <input
                  {...register("email", {
                    required: "Email là bắt buộc",
                  })}
                  className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                />
                {errors.email && (
                  <span className="text-red-500 text-sm">
                    {errors.email.message}
                  </span>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                Mật khẩu
              </label>
              <div className="mt-1">
                <input
                  type="password"
                  {...register("password", {
                    required: "Mật khẩu là bắt buộc",
                  })}
                  className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                />

                {errors.password && (
                  <span className="text-red-500 text-sm">
                    {errors.password.message}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm">
                <a href="/forgot-password" className="font-medium text-primary">
                  Quên mật khẩu?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isDisabled}
                className={`${
                  isDisabled ? "opacity-50 cursor-not-allowed" : ""
                } group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500`}
              >
                Đăng Nhập
              </button>
            </div>

            <p className="text-sm">
              Bạn chưa có tài khoản?{" "}
              <a href="/register" className="text-primary">
                Tạo một tài khoản mới
              </a>
            </p>
          </form>
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-100 text-gray-500">Hoặc</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="cursor-pointer">
                <FacebookLogin
                  appId="1315447443610062"
                  onSuccess={handleFacebookLogin.handleSuccess}
                  onFail={handleFacebookLogin.handleFail}
                  className="w-full flex gap-3 items-center justify-center px-8 py-3 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  <img
                    className="h-6 w-6"
                    src="https://png.pngtree.com/element_our/sm/20180626/sm_5b321c969857d.jpg"
                    alt=""
                  />
                  <p>Facebook</p>
                </FacebookLogin>
              </div>

              <div
                className="cursor-pointer"
                onClick={() => handleGoogleLogin()}
              >
                <div className="w-full flex gap-3 items-center justify-center px-8 py-3 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                  <img
                    className="h-6 w-6"
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSJg75LWB1zIJt1VTZO7O68yKciaDSkk3KMdw&s"
                    alt=""
                  />
                  <p>Google</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
