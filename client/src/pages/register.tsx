import { useForm } from "react-hook-form";
import logo from "../assets/img/logo.png";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import Swal from "sweetalert2";
import { useEffect } from "react";
import { authServices } from "../services/authServices";
import { useNavigate } from "react-router-dom";

import type { Register } from "../types/Auth";

function Register() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    watch,
  } = useForm<Register>();

  const onSubmit = (user: Register) => {
    mutation.mutate(user);
  };

  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: async (user: Register) => {
      const res = await authServices.verifyEmail(user);
      return res.data;
    },
    onSuccess: (data) => {
      console.log("User registered:", data);
    },
    onError: (error: AxiosError) => {
      console.log(error);

      if (error.response?.status === 409) {
        setError("email", {
          type: "manual",
          message: "Email đã tồn tại",
        });
      }
    },
  });

  useEffect(() => {
    if (mutation.isPending) {
      Swal.fire({
        title: "Loading...",
        didOpen: () => {
          Swal.showLoading();
        },
        allowOutsideClick: false,
      });
    }

    if (mutation.isError) {
      Swal.close();
      Swal.fire({
        title: "Lỗi",
        text: "Đăng ký thất bại",
        icon: "error",
        allowOutsideClick: false, // không cho click ra ngoài
        allowEscapeKey: false, // không cho tắt bằng phím ESC
      });
    }

    if (mutation.isSuccess) {
      console.log(mutation.data);

      Swal.close();
      Swal.fire({
        text: "Đăng ký thành công! Vui lòng kiểm tra email để xác minh.",
        icon: "success",
        allowOutsideClick: false, // không cho click ra ngoài
        allowEscapeKey: false, // không cho tắt bằng phím ESC
      }).then(() => {
        navigate(`/otp?email=${mutation.data.data.email}`);
      });
    }
  }, [mutation.isPending, mutation.isSuccess, mutation.isError]);

  return (
    <div className=" flex flex-col justify-center ">
      <div>
        <div className="flex justify-center bg-gray-100">
          <img src={logo} width={150} alt="" />
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-primary">
          Đăng Ký
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700"
              >
                Họ tên
              </label>
              <div className="mt-1">
                <input
                  type="text"
                  {...register("name", { required: "Họ tên là bắt buộc" })}
                  className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                />
                {errors.name && (
                  <p className="mt-2 text-sm text-red-600">
                    {errors.name.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Địa chỉ Email
              </label>
              <div className="mt-1">
                <input
                  type="email"
                  {...register("email", {
                    required: "Email là bắt buộc",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Email không hợp lệ",
                    },
                  })}
                  className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                />
                {errors.email && (
                  <p className="mt-2 text-sm text-red-600">
                    {errors.email.message}
                  </p>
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
                    minLength: {
                      value: 6,
                      message: "Mật khẩu phải có ít nhất 6 ký tự",
                    },
                  })}
                  className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                />
                {errors.password && (
                  <p className="mt-2 text-sm text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm"
                className="block text-sm font-medium text-gray-700"
              >
                Xác Nhận Mật khẩu
              </label>
              <div className="mt-1">
                <input
                  type="password"
                  {...register("confirm", {
                    required: "Xác nhận mật khẩu là bắt buộc",
                    validate: (value) =>
                      value === watch("password") || "Mật khẩu không khớp",
                  })}
                  className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                />
                {errors.confirm && (
                  <p className="mt-2 text-sm text-red-600">
                    {errors.confirm.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="role"
                className="block text-sm font-medium text-gray-700"
              >
                Bạn là?
              </label>
              <div className="mt-1 flex gap-4 flex-col">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    value="student"
                    {...register("role", { required: "Vai trò là bắt buộc" })}
                    className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                  />
                  Học sinh
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    value="teacher"
                    {...register("role", { required: "Vai trò là bắt buộc" })}
                    className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                  />
                  Giáo viên
                </label>
                {errors.role && (
                  <p className="mt-2 text-sm text-red-600">
                    {errors.role.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <button
                type="submit"
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Đăng Ký
              </button>
            </div>

            <p className="text-sm">
              Bạn đã có tài khoản?{" "}
              <a href="/login" className="text-primary">
                Đăng nhập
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
              <div>
                <a
                  href="#"
                  className="w-full flex gap-3 items-center justify-center px-8 py-3 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  <img
                    className="h-6 w-6"
                    src="https://png.pngtree.com/element_our/sm/20180626/sm_5b321c969857d.jpg"
                    alt=""
                  />
                  <p>Facebook</p>
                </a>
              </div>

              <div>
                <a
                  href="#"
                  className="w-full flex gap-3 items-center justify-center px-8 py-3 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  <img
                    className="h-6 w-6"
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSJg75LWB1zIJt1VTZO7O68yKciaDSkk3KMdw&s"
                    alt=""
                  />
                  <p>Google</p>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
