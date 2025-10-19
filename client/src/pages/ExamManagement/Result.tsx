import { useEffect, useState } from "react";
import { User } from "../../types/User";
import { Attempt } from "../../types/Attempt";
import { examAttemptService } from "../../services/examAttempt";
import { useParams } from "react-router-dom";
import dayjs from "dayjs";
import { Option } from "../../types/Question";
import { XMarkIcon } from "@heroicons/react/24/outline";

type Props = {
  user: User;
};

export default function ResultExam({ user }: Props) {
  const [search, setSearch] = useState("");
  const [attempts, setAttempt] = useState<Attempt[]>([]);
  const { id } = useParams();
  const [selectedAttempt, setSelectedAttempt] = useState<Attempt | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchAttempt = async () => {
    try {
      const res = await examAttemptService.getAttemptsByExam(id);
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

  const filtered = attempts.filter((a) =>
    a.user.name.toLowerCase().includes(search.toLowerCase())
  );

  const viewAttempt = (attempt: Attempt) => {
    setIsModalOpen(true);
    setSelectedAttempt(attempt);
    console.log(attempt);
  };

  return (
    <div className="p-6 bg-gray-50 dark:bg-slate-900  text-gray-800 dark:text-gray-100 transition-colors duration-300">
      {/* Search */}
      <div className="flex items-center gap-3 mb-5">
        <input
          type="text"
          placeholder="🔍 Tìm theo tên thí sinh..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-1/3 px-3 py-2 border border-gray-300 dark:border-slate-700 dark:bg-slate-800 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <button className="px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition">
          ⚙️ Lọc
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl shadow hover:shadow-md transition">
        <table className="min-w-full text-sm text-left text-gray-700 dark:text-gray-200">
          <thead className="bg-gray-100 dark:bg-slate-700 uppercase text-xs">
            <tr>
              <th className="px-6 py-3">#</th>
              <th className="px-6 py-3">Thí sinh</th>
              <th className="px-6 py-3">Email</th>
              <th className="px-6 py-3">Bắt đầu</th>
              <th className="px-6 py-3">Kết thúc</th>
              <th className="px-6 py-3">Thời gian</th>
              <th className="px-6 py-3">Điểm</th>
              <th className="px-6 py-3">Trạng thái</th>
              <th className="px-6 py-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((att, i) => (
              <tr
                key={att.id}
                className="border-b border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700/40 transition"
              >
                <td className="px-6 py-4">{i + 1}</td>
                <td className="px-6 py-4 font-medium">{att.user.name}</td>
                <td className="px-6 py-4">{att.user.email}</td>
                <td className="px-6 py-4">
                  {dayjs(att.started_at).format("DD-MM-YYYY HH:mm:ss")}
                </td>
                <td className="px-6 py-4">
                  {dayjs(att.finished_at).format("DD-MM-YYYY HH:mm:ss")}
                </td>
                <td className="px-6 py-4">
                  {formatTime(
                    dayjs(att.finished_at).diff(att.started_at, "second")
                  )}
                </td>
                <td className="px-6 py-4 font-semibold text-blue-600 dark:text-blue-400">
                  {att.score}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      att.status === "Hoàn thành"
                        ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                        : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300"
                    }`}
                  >
                    {att.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => viewAttempt(att)}
                    className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    Xem bài thi
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={9}
                  className="text-center py-6 text-gray-500 dark:text-gray-400 italic"
                >
                  Không tìm thấy thí sinh nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && selectedAttempt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg w-11/12 md:w-2/3 lg:w-1/2 max-h-[90vh] overflow-y-auto animate-fade-in">
            {/* Header */}
            <div className="flex justify-end items-center border-b border-gray-200 dark:border-slate-700 p-4">
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-red-500 transition"
              >
                <XMarkIcon className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-3">
              {/* Nếu bạn có dữ liệu chi tiết câu hỏi */}
              {selectedAttempt.exam.questions &&
              selectedAttempt.exam.questions.length > 0 ? (
                <div className="space-y-4">
                  {selectedAttempt.exam.questions.map((q, index) => (
                    <div
                      key={q.id}
                      className="border border-gray-200 dark:border-slate-700 rounded-lg p-3"
                    >
                      <p className="font-semibold mb-2">
                        {index + 1}. {q.question_text}
                      </p>
                      <ul className="space-y-1">
                        {q.options.map((opt: Option, i: number) => (
                          <li
                            key={i}
                            className={`p-2 rounded ${
                              opt.is_correct
                                ? "bg-green-100 dark:bg-green-900/30"
                                : selectedAttempt.answers[i]?.option_id ===
                                  opt.id
                                ? "bg-red-100 dark:bg-red-900/30"
                                : ""
                            }`}
                          >
                            {String.fromCharCode(65 + i)}. {opt.option_text}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 italic text-sm">
                  Chưa có dữ liệu chi tiết bài thi.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
