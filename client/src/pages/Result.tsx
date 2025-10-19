import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { User } from "../types/User";
import { useEffect, useMemo, useState } from "react";
import { Attempt } from "../types/Attempt";
import { examAttemptService } from "../services/examAttempt";
import dayjs from "dayjs";
import { Answer } from "../types/Answer";

type Props = {
  user: User;
};

function Result({ user }: Props) {
  // const examResults: ExamResult[] = [
  //   { id: 1, subject: "Toán", score: 9, date: "01/03/2025" },
  //   { id: 2, subject: "Tiếng Anh", score: 8, date: "02/03/2025" },
  //   { id: 3, subject: "Vật Lý", score: 4, date: "03/03/2025" },
  //   { id: 4, subject: "Hóa Học", score: 6, date: "04/03/2025" },
  //   { id: 5, subject: "Sinh Học", score: 5, date: "05/03/2025" },
  //   { id: 6, subject: "Lịch Sử", score: 7, date: "06/03/2025" },
  //   { id: 7, subject: "Địa Lý", score: 3, date: "07/03/2025" },
  //   { id: 8, subject: "Địa Lý", score: 3, date: "07/03/2025" },
  // ];

  const [attempt, setAttempt] = useState<Attempt[]>([]);

  const fetchAttempt = async () => {
    try {
      const res = await examAttemptService.getAttemptsByUser(user.id);
      console.log(res.data);
      setAttempt(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  function formatTime(sec: number) {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  useEffect(() => {
    fetchAttempt();
  }, []);

  const [filter, setFilter] = useState<"all" | "pass" | "fail">("all");

  const filteredResults = useMemo(() => {
    return attempt.filter((att: Attempt) => {
      if (filter === "all") return true;
      if (filter === "pass") return +att.score >= 5;
      if (filter === "fail") return +att.score < 5;
    });
  }, [filter, attempt]);

  return (
    <div className=" overflow-y-auto ">
      <div className=" mx-auto">
        {/* Filter buttons */}
        <div className="mb-4 flex gap-2">
          <button
            className={`px-4 py-2 rounded-lg font-semibold ${
              filter === "all"
                ? "bg-blue-600 text-white"
                : "bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-gray-200"
            }`}
            onClick={() => setFilter("all")}
          >
            Tất cả
          </button>
          <button
            className={`px-4 py-2 rounded-lg font-semibold ${
              filter === "pass"
                ? "bg-green-600 text-white"
                : "bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-gray-200"
            }`}
            onClick={() => setFilter("pass")}
          >
            Đậu
          </button>
          <button
            className={`px-4 py-2 rounded-lg font-semibold ${
              filter === "fail"
                ? "bg-red-600 text-white"
                : "bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-gray-200"
            }`}
            onClick={() => setFilter("fail")}
          >
            Rớt
          </button>
        </div>

        <div className="overflow-x-auto bg-white dark:bg-slate-800 rounded-xl shadow-md">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-slate-900 sticky top-0">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Mã Kỳ thi
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Tên Kỳ thi
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Mô tả
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Ngày thi
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Thời gian hoàn thành / Thời gian làm bài (phút)
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Số câu đúng
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Điểm
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Kết quả
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredResults.map((att) => {
                const passed = +att.score >= 5;
                return (
                  <tr
                    key={att.id}
                    className="hover:bg-gray-100 dark:hover:bg-slate-700 transition"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900 dark:text-white font-medium">
                      {att.exam.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900 dark:text-white font-medium">
                      {att.exam.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900 dark:text-white font-medium">
                      {att.exam.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500 dark:text-gray-300">
                      {dayjs(att.exam.time_start).format("DD-MM-YYYY HH:mm:ss")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500 dark:text-gray-300">
                      {formatTime(
                        dayjs(att.finished_at).diff(att.started_at, "second")
                      )}{" "}
                      / {att.exam.duration_minutes}:00
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-bold text-gray-900 dark:text-gray-300">
                      {
                        att.answers.filter(
                          (a: Answer) => a.option?.is_correct === 1
                        ).length
                      }{" "}
                      / {att.answers.length}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-bold text-gray-900 dark:text-white">
                      {att.score}/10
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {passed ? (
                        <span className="flex items-center gap-1 text-green-600 dark:text-green-400 font-semibold">
                          <CheckCircleIcon className="w-5 h-5" /> Đậu
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-red-600 dark:text-red-400 font-semibold">
                          <XCircleIcon className="w-5 h-5" /> Rớt
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap dark:text-white">
                      <button className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg shadow hover:bg-blue-700 transition duration-200">
                        Xem bài thi
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredResults.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-4 text-center text-gray-500 dark:text-gray-300"
                  >
                    Không có kết quả nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Result;
