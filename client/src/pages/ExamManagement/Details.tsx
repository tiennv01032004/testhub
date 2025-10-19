import React, { useEffect, useState } from "react";
import { examServices } from "../../services/examServices";
import { Exam } from "../../types/Exam";
import { useParams } from "react-router-dom";
import dayjs from "dayjs";
import Loading from "../../components/Loading";
import { AxiosError } from "axios";

export default function ExamDetail() {
  const [exam, setExam] = useState<Exam>();
  const { id } = useParams();

  const fetchExam = async () => {
    try {
      const res = await examServices.getExam(id);
      if (res.status === 200) {
        setExam(res.data);
        console.log(res.data);
      }
    } catch (error) {
      const err = error as AxiosError;
      if (err.status === 404) {
        window.location.href = "/404";
      }
    }
  };

  useEffect(() => {
    fetchExam();
  }, [id]);

  if (!exam) return <Loading />;

  return (
    <div className=" mx-auto ">
      {/* Header */}

      <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: exam info */}
        <section className="lg:col-span-1 space-y-4">
          <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl p-5 shadow hover:shadow-md transition">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-200 mb-4">
              📝 Thông tin kỳ thi
            </h2>
            <dl className="text-sm text-gray-700 dark:text-gray-300 space-y-3">
              <div className="flex justify-between">
                <dt className="font-medium">Tiêu đề:</dt>
                <dd className="text-right">{exam.title}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-medium">Mô tả:</dt>
                <dd className="text-right italic text-gray-500">
                  {exam.description || "—"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-medium">Bắt đầu:</dt>
                <dd>{dayjs(exam.time_start).format("DD-MM-YYYY HH:mm")}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-medium">Kết thúc:</dt>
                <dd>{dayjs(exam.time_end).format("DD-MM-YYYY HH:mm")}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-medium">Thời lượng:</dt>
                <dd>{exam.duration_minutes} phút</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-medium">Số câu hỏi:</dt>
                <dd>{exam.questions?.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-medium">Điểm đạt:</dt>
                <dd>{exam.total_marks}%</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Right: questions */}
        <section className="lg:col-span-2 space-y-4">
          <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl p-5 shadow hover:shadow-md transition">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                📚 Danh sách câu hỏi
              </h2>
              <span className="text-sm text-gray-500">
                Tổng cộng {exam.questions.length} câu
              </span>
            </div>

            <ul className="divide-y divide-gray-100 dark:divide-slate-700">
              {exam.questions.map((q, i) => (
                <li
                  key={q.id}
                  className="py-4 hover:bg-gray-50 dark:hover:bg-slate-700/40 rounded-lg transition"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-semibold">
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-900 dark:text-white font-medium mb-2">
                        {q.question_text}
                      </p>
                      <div className="space-y-2">
                        {q.options.map((opt, j) => (
                          <div
                            key={j}
                            className={`p-2 rounded border text-sm ${
                              opt.is_correct === 1
                                ? "bg-green-50 border-green-400 text-green-700 dark:bg-green-900/30 dark:text-green-200"
                                : "bg-gray-50 border-gray-200 dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200"
                            }`}
                          >
                            {String.fromCharCode(65 + j)}. {opt.option_text}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
