import { useForm } from "react-hook-form";
import logo from "../assets/img/logo.png";
import type { ResetPassword } from "../types/Auth";
import { useMutation } from "@tanstack/react-query";
import { authServices } from "../services/authServices";
import { AxiosError } from "axios";
import Swal from "sweetalert2";

function ResetPassword() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPassword>();

  const onSubmit = (data: ResetPassword) => {
    Swal.fire({
      title: "Đang xử lý...",
      didOpen: () => {
        Swal.showLoading();
      },
      allowOutsideClick: false,
    });
    mutation.mutate(data);
  };

  const mutation = useMutation({
    mutationFn: async (data: ResetPassword) => {
      // Replace with your actual API call
      const res = await authServices.resetPassword({
        ...data,
        token: new URLSearchParams(window.location.search).get("token"),
      });
      return res.data;
    },
    onSuccess: (data) => {
      console.log("Password reset successful:", data);
      Swal.fire({
        icon: "success",
        title: "Thành công",
        text: "Mật khẩu của bạn đã được đặt lại thành công.",
        allowOutsideClick: false,
      }).then(() => {
        window.location.href = "/login";
      });
    },
    onError: (error: AxiosError) => {
      console.error("Password reset failed:", error);
      if (error.response?.status === 404) {
        Swal.fire({
          icon: "error",
          title: "Lỗi",
          text: "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn. Vui lòng thử lại.",
          allowOutsideClick: false,
        });
        return;
      }
    },
  });

  return (
    <div className=" flex flex-col  justify-center  ">
      <div>
        <div className="flex justify-center bg-gray-100">
          <img src={logo} width={150} alt="" />
        </div>
      </div>
      <section className="bg-gray-50 dark:bg-gray-900">
        <div className="flex flex-col items-center justify-center px-6 py-8 mx-auto  lg:py-12">
          <div className="w-full p-6 bg-white rounded-lg shadow dark:border md:mt-0 sm:max-w-md dark:bg-gray-800 dark:border-gray-700 sm:p-8">
            <h2 className="mb-1 text-xl font-bold leading-tight tracking-tight text-primary md:text-2xl dark:text-white">
              Đổi Mật Khẩu
            </h2>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-4 space-y-4 lg:mt-5 md:space-y-5"
              action="#"
            >
              <div>
                <label
                  htmlFor="password"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Mật Khẩu Mới
                </label>
                <input
                  type="password"
                  {...register("password", {
                    required: "Mật khẩu mới là bắt buộc",
                    minLength: {
                      value: 6,
                      message: "Mật khẩu phải có ít nhất 6 ký tự",
                    },
                  })}
                  placeholder="••••••••"
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                />
                {errors.password && (
                  <p className="text-red-500 mt-1 text-sm">
                    {errors.password.message}
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor="confirm-password"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Xác Nhận Mật Khẩu Mới
                </label>
                <input
                  type="password"
                  {...register("confirmPassword", {
                    required: "Xác nhận mật khẩu là bắt buộc",
                    validate: (value, formValues) => {
                      if (value !== formValues.password) {
                        return "Mật khẩu xác nhận không khớp";
                      }
                      return true;
                    },
                  })}
                  placeholder="••••••••"
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                />
                {errors.confirmPassword && (
                  <p className="text-red-500 mt-1 text-sm">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full text-white bg-primary hover:brightness-90 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
              >
                Reset passwod
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
export default ResetPassword;
