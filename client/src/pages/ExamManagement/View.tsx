import React, { useEffect, useState } from "react";
import { NavLink, Route, Routes } from "react-router-dom";
import { examServices } from "../../services/examServices";
import { User } from "../../types/User";
import { Exam } from "../../types/Exam";
import dayjs from "dayjs";
import Swal from "sweetalert2";
import { AxiosError } from "axios";

function Filters({ onSearch, onFilter }) {
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("");

  function apply() {
    onSearch(keyword);
    onFilter(status);
  }

  return (
    <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow flex flex-wrap gap-4 items-end">
      <div className="flex flex-col">
        <label className="text-sm text-gray-700 dark:text-gray-300">
          Tìm kiếm
        </label>
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Tên kỳ thi, môn học..."
          className="border dark:border-slate-600 rounded px-3 py-2 w-64 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100"
        />
      </div>
      <div className="flex flex-col">
        <label className="text-sm text-gray-700 dark:text-gray-300">
          Trạng thái
        </label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border dark:border-slate-600 rounded px-3 py-2 w-40 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100"
        >
          <option value="">Tất cả</option>
          <option value="Sắp mở">Sắp mở</option>
          <option value="Đang diễn ra">Đang diễn ra</option>
          <option value="Đã kết thúc">Đã kết thúc</option>
        </select>
      </div>
      <button
        onClick={apply}
        className="px-4 py-2 bg-indigo-600 text-white rounded hover:brightness-95"
      >
        Lọc
      </button>
    </div>
  );
}

function ExamsTable({ exams, onView, onEdit, onMonitor, onDelete }) {
  const getStatusBadge = (e: Exam) => {
    const now = dayjs();

    if (dayjs(e.time_start).isAfter(now)) {
      return (
        <span className="px-3 py-1 text-sm font-medium rounded-full bg-yellow-100 text-yellow-800">
          Sắp diễn ra
        </span>
      );
    } else if (
      dayjs(e.time_start).isBefore(now) &&
      dayjs(e.time_end).isAfter(now)
    ) {
      return (
        <span className="px-3 py-1 text-sm font-medium rounded-full bg-green-100 text-green-800">
          Đang diễn ra
        </span>
      );
    } else {
      return (
        <span className="px-3 py-1 text-sm font-medium rounded-full bg-gray-100 text-gray-800">
          Đã kết thúc
        </span>
      );
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300">
          <tr>
            <th className="p-2 text-left">Mã</th>
            <th className="p-2 text-left">Tên kỳ thi</th>
            <th className="p-2 text-left">Thời gian</th>
            <th className="p-2 text-left">Ngày bắt đầu</th>
            <th className="p-2 text-left">Ngày kết thúc</th>
            <th className="p-2 text-left">Trạng thái</th>
            <th className="p-2">Hành động</th>
          </tr>
        </thead>
        <tbody>
          {exams.length === 0 && (
            <tr>
              <td
                colSpan={8}
                className="p-4 text-center text-slate-500 dark:text-slate-400"
              >
                Không có kỳ thi nào.
              </td>
            </tr>
          )}
          {exams.map((e: Exam) => (
            <tr
              key={e.id}
              className="border-t border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              <td className="p-2 text-gray-900 dark:text-gray-100">{e.id}</td>
              <td className="p-2 text-gray-900 dark:text-gray-100">
                {e.title}
              </td>
              <td className="p-2 text-gray-900 dark:text-gray-100">
                {e.duration_minutes} phút
              </td>
              <td className="p-2 text-gray-900 dark:text-gray-100">
                {dayjs(e.time_start).format("DD-MM-YYYY HH:mm:ss")}
              </td>
              <td className="p-2 text-gray-900 dark:text-gray-100">
                {dayjs(e.time_end).format("DD-MM-YYYY HH:mm:ss")}
              </td>
              <td className="p-2 text-gray-900 dark:text-gray-100">
                {getStatusBadge(e)}
              </td>
              <td className="p-2 flex gap-2">
                <NavLink
                  to={`/home/exam-management/details/${e.id}`}
                  className="px-2 py-1 border dark:border-slate-600 rounded text-xs text-gray-700 dark:text-gray-200"
                >
                  Xem
                </NavLink>
                <NavLink
                  to={`/home/exam-management/edit/${e.id}`}
                  className="px-2 py-1 bg-yellow-100 dark:bg-yellow-600/30 rounded text-xs"
                >
                  Sửa
                </NavLink>
                <NavLink
                  to={`/home/exam-management/monitor/${e.id}`}
                  className="px-2 py-1 bg-blue-100 dark:bg-blue-600/30 rounded text-xs"
                >
                  Giám sát
                </NavLink>
                <NavLink
                  to={`/home/exam-management/result/${e.id}`}
                  className="px-2 py-1 bg-green-100 dark:bg-green-600/30 rounded text-xs"
                >
                  Kết quả
                </NavLink>
                <button
                  onClick={() => onDelete(e)}
                  className="px-2 py-1 bg-red-100 dark:bg-red-600/30 rounded text-xs"
                >
                  Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type Props = {
  user: User;
};

export default function ViewExam({ user }: Props) {
  const [exams, setExams] = useState<Exam[]>([]);

  const fetchExam = async () => {
    try {
      const res = await examServices.getExamByCreatedBy(user.id);
      if (res.status === 200) {
        setExams(res.data);
        console.log(res.data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchExam();
  }, []);

  function handleSearch(keyword) {
    // chỉ demo filter client-side
    setExams((prev) =>
      prev.filter(
        (e) => e.title.includes(keyword) || e.subject.includes(keyword)
      )
    );
  }

  function handleFilter(status) {
    // chỉ demo filter client-side
    if (!status) return;
    setExams((prev) => prev.filter((e) => e.status === status));
  }

  function handleEdit(e) {
    alert("Sửa kỳ thi: " + e.title);
  }
  function handleMonitor(e) {
    alert("Giám sát kỳ thi: " + e.title);
  }
  async function handleDelete(e) {
    Swal.fire({
      title: "Bạn có chắc chắn muốn xóa khong?",
      text: "Hành động này không thể hoàn tác!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy",
    }).then(async (result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: "Đang thực hiện...",
          didOpen: () => {
            Swal.showLoading();
          },
          allowOutsideClick: false,
        });

        try {
          const res = await examServices.deleteExam(e.id);
          if (res.status === 200) {
            Swal.fire("Đã xóa!", "Kỳ thi đã được xóa.", "success");
            fetchExam();
          }
        } catch (error) {
          const err = error as AxiosError<{ message: string }>;

          if (err.response) {
            const { status, data } = err.response;

            if (status === 400) {
              Swal.fire({
                text: data.message,
                icon: "warning",
                allowOutsideClick: false,
              }).then((result) => {
                if (result.isConfirmed) {
                  Swal.close();
                }
              });
            }
          }
        }
      }
    });
  }

  return (
    <div className=" bg-white dark:bg-slate-900 p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
          Danh sách kỳ thi đã tạo
        </h1>
        <NavLink
          to={"/home/exam-management/create"}
          className="px-4 py-2 bg-indigo-600 text-white rounded shadow hover:brightness-95"
        >
          + Tạo kỳ thi mới
        </NavLink>
      </div>

      <Filters onSearch={handleSearch} onFilter={handleFilter} />

      <ExamsTable
        exams={exams}
        onEdit={handleEdit}
        onMonitor={handleMonitor}
        onDelete={handleDelete}
      />

      <div className="flex justify-end mt-4">
        <nav className="flex gap-2">
          <button className="px-3 py-1 border dark:border-slate-700 rounded text-gray-700 dark:text-gray-200">
            1
          </button>
          <button className="px-3 py-1 border dark:border-slate-700 rounded bg-slate-200 dark:bg-slate-700 text-gray-700 dark:text-gray-200">
            2
          </button>
          <button className="px-3 py-1 border dark:border-slate-700 rounded text-gray-700 dark:text-gray-200">
            3
          </button>
        </nav>
      </div>
    </div>
  );
}
