import { PencilIcon } from "@heroicons/react/24/outline";
import { User } from "../types/User";

type Props = {
  user: User;
};

function Profile({ user }: Props) {
  return (
    <div className="p-6 ">
      <div className="max-w-3xl mx-auto bg-white dark:bg-slate-800 p-8 rounded-xl shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-blue-900 dark:text-white">
            Thông tin cá nhân
          </h1>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
            <PencilIcon className="w-5 h-5" /> Chỉnh sửa
          </button>
        </div>
        {/* Avatar + Info */}
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <div className="w-32 h-32 rounded-full bg-primary  flex items-center justify-center text-4xl font-bold text-white ">
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>

          {/* Thông tin */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-gray-50 dark:bg-slate-900 p-4 rounded-lg shadow-sm hover:shadow-md transition">
              <label className="block text-gray-500 dark:text-gray-400 font-medium mb-1">
                Họ và tên
              </label>
              <p className="text-gray-900 dark:text-white font-semibold">
                {user.name}
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-slate-900 p-4 rounded-lg shadow-sm hover:shadow-md transition">
              <label className="block text-gray-500 dark:text-gray-400 font-medium mb-1">
                Email
              </label>
              <p className="text-gray-900 dark:text-white font-semibold">
                {user.email}
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-slate-900 p-4 rounded-lg shadow-sm hover:shadow-md transition">
              <label className="block text-gray-500 dark:text-gray-400 font-medium mb-1">
                Vai trò
              </label>
              <p className="capitalize text-gray-900 dark:text-white font-semibold">
                {user.role}
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-slate-900 p-4 rounded-lg shadow-sm hover:shadow-md transition">
              <label className="block text-gray-500 dark:text-gray-400 font-medium mb-1">
                Mã học sinh
              </label>
              <p className="text-gray-900 dark:text-white font-semibold">
                {user.id}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
