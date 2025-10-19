import {
  HomeIcon,
  ChartBarIcon,
  UserIcon,
  ArrowRightOnRectangleIcon,
  ClipboardDocumentListIcon,
  PencilSquareIcon,
  LockClosedIcon,
} from "@heroicons/react/24/outline";

import { NavLink } from "react-router-dom";

type Props = {
  onLogout: () => void;
};

function TeacherSideBar({ onLogout }: Props) {
  return (
    <ul className="flex flex-col gap-4 w-full px-6">
      <NavLink
        to={"/home"}
        end
        className={({ isActive }) =>
          `flex gap-3 items-center p-3 transition cursor-pointer dark:text-white 
            ${
              isActive
                ? "bg-gray-200 dark:bg-gray-700 font-semibold"
                : "hover:bg-gray-100 dark:hover:bg-gray-800"
            }`
        }
      >
        <HomeIcon className="h-5 w-5 inline-block" /> Trang chủ
      </NavLink>
      <NavLink
        to={"/home/exam-management"}
        end={false}
        className={({ isActive }) =>
          `flex gap-3 items-center p-3 transition cursor-pointer dark:text-white 
            ${
              isActive
                ? "bg-gray-200 dark:bg-gray-700 font-semibold"
                : "hover:bg-gray-100 dark:hover:bg-gray-800"
            }`
        }
      >
        <ClipboardDocumentListIcon className="h-5 w-5 inline-block" />
        Quản lý kỳ thi
      </NavLink>

      <NavLink
        to={"/home/question"}
        end={false}
        className={({ isActive }) =>
          `flex gap-3 items-center p-3 transition cursor-pointer dark:text-white 
            ${
              isActive
                ? "bg-gray-200 dark:bg-gray-700 font-semibold"
                : "hover:bg-gray-100 dark:hover:bg-gray-800"
            }`
        }
      >
        <PencilSquareIcon className="h-5 w-5 inline-block" />
        Quản lý đề thi
      </NavLink>
      {/* <li className="cursor-pointer hover:bg-gray-100 transition flex justify-start gap-3 items-center dark:text-white dark:hover:bg-gray-800 p-3">
        <UserGroupIcon className="h-5 w-5 inline-block" />
        Quản lý học sinh
      </li> */}
      <NavLink
        to={"/home/statistics"}
        className={({ isActive }) =>
          `flex gap-3 items-center p-3 transition cursor-pointer dark:text-white 
            ${
              isActive
                ? "bg-gray-200 dark:bg-gray-700 font-semibold"
                : "hover:bg-gray-100 dark:hover:bg-gray-800"
            }`
        }
      >
        <ChartBarIcon className="h-5 w-5 inline-block" />
        Thống kê kết quả
      </NavLink>
      <NavLink
        to={"/home/profile"}
        className={({ isActive }) =>
          `flex gap-3 items-center p-3 transition cursor-pointer dark:text-white 
            ${
              isActive
                ? "bg-gray-200 dark:bg-gray-700 font-semibold"
                : "hover:bg-gray-100 dark:hover:bg-gray-800"
            }`
        }
      >
        <UserIcon className="h-5 w-5 inline-block" />
        Thông tin cá nhân
      </NavLink>
      <NavLink
        to={"/home/password"}
        className={({ isActive }) =>
          `flex gap-3 items-center p-3 transition cursor-pointer dark:text-white 
            ${
              isActive
                ? "bg-gray-200 dark:bg-gray-700 font-semibold"
                : "hover:bg-gray-100 dark:hover:bg-gray-800"
            }`
        }
      >
        <LockClosedIcon className="h-5 w-5 inline-block" />
        Đổi mật khẩu
      </NavLink>
      <li
        onClick={onLogout}
        className="cursor-pointer hover:bg-gray-100 transition flex justify-start gap-3 items-center dark:text-white dark:hover:bg-gray-800 p-3"
      >
        <ArrowRightOnRectangleIcon className="h-5 w-5 inline-block" />
        Đăng xuất
      </li>
    </ul>
  );
}

export default TeacherSideBar;
