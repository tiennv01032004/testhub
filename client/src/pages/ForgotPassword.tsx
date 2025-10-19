import { useState } from "react";
import logo from "../assets/img/logo.png";
import { useMutation } from "@tanstack/react-query";
import { authServices } from "../services/authServices";
import { AxiosError } from "axios";
import Swal from "sweetalert2";

function ForgotPassword() {
  const [email, setEmail] = useState("");

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    Swal.fire({
      title: "Đang xử lý...",
      didOpen: () => {
        Swal.showLoading();
      },
      allowOutsideClick: false,
    });
    mutation.mutate({ email });
  };

  const mutation = useMutation({
    mutationFn: async (data: { email: string }) => {
      const res = await authServices.forgotPassword(data);
      return res.data;
    },
    onSuccess: (data) => {
      console.log("Forgot password request successful:", data);
      Swal.fire({
        icon: "success",
        title: "Thành công",
        text: "Chúng tôi đã gửi một email với hướng dẫn để đặt lại mật khẩu của bạn.",
        allowOutsideClick: false,
      });
    },
    onError: (error: AxiosError) => {
      if (error.response?.status === 404) {
        Swal.fire({
          icon: "error",
          title: "Lỗi",
          text: "Email không tồn tại. Vui lòng thử lại",
          allowOutsideClick: false,
        });
        return;
      }
      console.error("Forgot password request failed:", error);
    },
  });

  return (
    <div className=" flex flex-col  justify-center  ">
      <div>
        <div className="flex justify-center bg-gray-100">
          <img src={logo} width={150} alt="" />
        </div>
      </div>

      <section className="bg-gray-50 dark:bg-gray-900 mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex flex-col items-center justify-center  py-8 mx-auto  ">
          <div className="w-full p-6 bg-white rounded-lg shadow dark:border md:mt-0 sm:max-w-md dark:bg-gray-800 dark:border-gray-700 sm:p-8">
            <h1 className="mb-1 text-xl font-bold leading-tight tracking-tight text-primary md:text-2xl dark:text-white">
              Quên Mật Khẩu
            </h1>
            <p className="font-light text-gray-500 dark:text-gray-400">
              Nhập email của bạn và chúng tôi sẽ gửi cho bạn mã để đặt lại mật
              khẩu
            </p>
            <form className="mt-4 space-y-4 lg:mt-5 md:space-y-5" action="#">
              <div>
                <label
                  htmlFor="email"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                  placeholder="name@company.com"
                />
              </div>

              <button
                type="submit"
                onClick={onSubmit}
                disabled={!email}
                className={`${
                  !email && "opacity-50 cursor-not-allowed"
                } w-full text-white bg-primary hover:brightness-90 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800`}
              >
                Xác Nhận
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ForgotPassword;
