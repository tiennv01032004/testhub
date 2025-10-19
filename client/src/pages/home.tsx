import { useMutation } from "@tanstack/react-query";
import logo from "../assets/img/logo.png";

import {
  UserIcon,
  MoonIcon,
  MagnifyingGlassIcon,
  BellIcon,
  SunIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import { User } from "../types/User";
import { AxiosError } from "axios";
import { authServices } from "../services/authServices";
import Swal from "sweetalert2";
import {
  Routes,
  Route,
  Outlet,
  useParams,
  useLocation,
} from "react-router-dom";
import Profile from "./Profile";
import StudentSideBar from "../components/StudentSideBar";
import TeacherSideBar from "../components/TeacherSideBar";
import ChangePassword from "./ChangePassword";
import Result from "./Result";
import Exam from "./ExamList";
import RoleGuard from "../guards/RoleGuard";
import ViewExam from "./ExamManagement/View";
import CreateExam from "./ExamManagement/Create";
import DetailsExam from "./ExamManagement/Details";
import MonitorExam from "./ExamManagement/Monitor";
import EditExam from "./ExamManagement/Edit";
import ThongKe from "./Thongke";
import Question from "./question";
import Loading from "../components/Loading";
import ResultExam from "./ExamManagement/Result";

function Home() {
  const [theme, setTheme] = useState("light");
  const [users, setUsers] = useState<User>();
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;

    if (path === "/") return "Trang chủ";
    if (path.includes("exam-management/create")) return "Tạo kỳ thi";
    if (path.includes("exam-management/edit")) return "Chỉnh sửa kỳ thi";
    if (path.includes("exam-management/details")) return "Chi tiết kỳ thi";
    if (path.includes("exam-management/result")) return "Kết quả kỳ thi";
    if (path.includes("exam-management")) return "Quản lý kỳ thi";
    if (path.includes("question")) return "Ngân hàng câu hỏi";
    if (path.includes("statistics")) return "Thống kê";
    if (path.includes("profile")) return "Thông tin cá nhân";
    if (path.includes("password")) return "Đổi mật khẩu";
    if (path.includes("result")) return "Kết quả học tập";

    return "Trang chủ";
  };

  const mutation = useMutation({
    mutationFn: async () => {
      // Giả sử bạn có một API để lấy dữ liệu
      const response = await authServices.decodedToken();
      return response.data;
    },
    onSuccess: (data) => {
      console.log(data);

      setUsers(data);
    },
    onError: (error: AxiosError) => {
      // if (error.status === 401) {
      //   window.location.href = "/login";
      // }
      console.log(error);
    },
  });

  const handleLogout = async () => {
    Swal.fire({
      icon: "question",
      title: "Bạn có chắc muốn đăng xuất không?",
      showCancelButton: true,
      cancelButtonText: "Hủy",
      allowOutsideClick: false,
    }).then(async ({ isConfirmed }) => {
      if (isConfirmed) {
        const res = await authServices.logout();
        if (res.status === 200) {
          window.location.href = "/login";
        }
      }
    });
  };

  const toggleDarkMode = () => {
    if (theme === "light") {
      setTheme("dark");
    } else {
      setTheme("light");
    }
    document.documentElement.classList.toggle("dark");
  };

  useEffect(() => {
    mutation.mutate();
  }, []);

  if (!users) return <Loading></Loading>;

  return (
    <div className="flex min-h-screen font-sans bg-gray-100 dark:bg-black">
      {/* Sidebar */}
      <aside className="w-1/5 bg-white dark:bg-slate-900 dark:border-gray-800 text-black flex flex-col items-center border border-gray-200">
        <img src={logo} width={150} alt="Logo" />
        {users?.role === "student" ? (
          <StudentSideBar onLogout={handleLogout}></StudentSideBar>
        ) : (
          <TeacherSideBar onLogout={handleLogout}></TeacherSideBar>
        )}
      </aside>
      {/* Main Content */}
      <main className="flex-1 px-5 h-screen overflow-y-auto ">
        <header className="flex justify-between items-center sticky top-0 z-10 mb-6 bg-white p-6 rounded-lg border border-gray-200 dark:bg-slate-900 dark:border-gray-800">
          <h1 className="text-3xl font-bold text-blue-900 dark:text-white">
            {/* Trang chủ */}
            {getPageTitle()}
          </h1>
          <div className="text-lg text-gray-700 font-medium  flex gap-3">
            <button className="flex justify-center items-center w-12 h-12 p-2 rounded-full border border-gray-300   text-gray-800 dark:text-gray-300  transition dark:border-gray-700">
              <BellIcon className="h-4 w-4 inline-block" />
            </button>
            <button className="flex justify-center items-center w-12 h-12 p-2 rounded-full border border-gray-300   text-gray-800 dark:text-gray-300   transition dark:border-gray-700">
              <MagnifyingGlassIcon className="h-4 w-4 inline-block" />
            </button>
            <button
              onClick={toggleDarkMode}
              className="flex justify-center items-center w-12 h-12 p-2 rounded-full border border-gray-300   text-gray-800 dark:text-gray-300  transition dark:border-gray-700"
            >
              {theme === "light" ? (
                <MoonIcon className="h-4 w-4 inline-block" />
              ) : (
                <SunIcon className="h-4 w-4 inline-block" />
              )}
            </button>
            <button className="flex justify-center gap-2 border border-gray-300 items-center p-2 rounded-full   text-gray-800 dark:text-gray-300  transition dark:border-gray-700">
              <UserIcon className="h-4 w-4 inline-block" />
              <span className="text-sm text-gray-700 font-medium dark:text-gray-300">
                Xin chào, {users.name}!
              </span>
            </button>
          </div>
        </header>
        <Routes>
          <Route
            path="/"
            element={
              <section className="flex gap-6 w-full">
                {users?.role === "student" ? (
                  <>
                    <div className="bg-white rounded-lg border border-gray-200 p-6 flex-1 dark:bg-slate-900 dark:border-gray-800">
                      <h3 className="text-xl dark:text-white font-semibold mb-2 text-blue-900">
                        Kỳ thi sắp tới
                      </h3>
                      <p className="text-gray-700 dark:text-gray-400">
                        Toán học - 01/09/2025
                      </p>
                    </div>
                    <div className="bg-white rounded-lg border border-gray-200 p-6 flex-1 dark:bg-slate-900 dark:border-gray-800 ">
                      <h3 className="text-xl font-semibold mb-2 text-blue-900 dark:text-white">
                        Kết quả gần đây
                      </h3>
                      <p className="text-gray-700 dark:text-gray-400">
                        Tiếng Anh: 8.5/10
                      </p>
                    </div>
                    <div className="bg-white rounded-lg border border-gray-200 p-6 flex-1 dark:bg-slate-900 dark:border-gray-800 ">
                      <h3 className="text-xl font-semibold mb-2 text-blue-900 dark:text-white">
                        Thông báo
                      </h3>
                      <p className="text-gray-700 dark:text-gray-400">
                        Hệ thống sẽ bảo trì vào 30/08/2025
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="bg-white rounded-lg shadow-lg p-6 flex-1 dark:bg-slate-900 dark:border-gray-800 ">
                      <h3 className="text-xl font-semibold mb-2 text-blue-900 dark:text-white">
                        Quản lý kỳ thi
                      </h3>
                      <p className="text-gray-700 dark:text-gray-400">
                        Tạo, chỉnh sửa, xóa kỳ thi
                      </p>
                    </div>
                    <div className="bg-white rounded-lg shadow-lg p-6 flex-1 dark:bg-slate-900 dark:border-gray-800 ">
                      <h3 className="text-xl font-semibold mb-2 text-blue-900 dark:text-white">
                        Thống kê kết quả
                      </h3>
                      <p className="text-gray-700 dark:text-gray-400">
                        Xem điểm và tiến độ học sinh
                      </p>
                    </div>
                    <div className="bg-white rounded-lg shadow-lg p-6 flex-1 dark:bg-slate-900 dark:border-gray-800 ">
                      <h3 className="text-xl font-semibold mb-2 text-blue-900 dark:text-white">
                        Thông báo
                      </h3>
                      <p className="text-gray-700 dark:text-gray-400">
                        Hệ thống sẽ bảo trì vào 30/08/2025
                      </p>
                    </div>
                  </>
                )}
              </section>
            }
          />
          <Route path="profile" element={<Profile user={users} />} />
          <Route path="password" element={<ChangePassword user={users} />} />
          <Route
            path="result"
            element={
              <RoleGuard user={users} allowedRoles={["student"]}>
                <Result user={users} />
              </RoleGuard>
            }
          />
          <Route
            path="exam-list"
            element={
              <RoleGuard user={users} allowedRoles={["student"]}>
                <Exam user={users} />
              </RoleGuard>
            }
          />

          <Route
            path="statistics"
            element={
              <RoleGuard user={users} allowedRoles={["teacher"]}>
                <ThongKe user={users} />
              </RoleGuard>
            }
          />

          <Route
            path="exam-management/*"
            element={
              <RoleGuard user={users} allowedRoles={["teacher"]}>
                <Outlet />
              </RoleGuard>
            }
          >
            <Route index element={<ViewExam user={users} />} />
            <Route path="view" element={<ViewExam user={users} />} />
            <Route path="create" element={<CreateExam user={users} />} />
            <Route path="details/:id" element={<DetailsExam />} />
            <Route path="monitor/:id" element={<MonitorExam user={users} />} />
            <Route path="edit/:id" element={<EditExam user={users} />} />
            <Route path="result/:id" element={<ResultExam user={users} />} />
          </Route>

          <Route
            path="question"
            element={
              <RoleGuard user={users} allowedRoles={["teacher"]}>
                <Question user={users} />
              </RoleGuard>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default Home;
