import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/flatpickr.min.css";
import { Exam } from "../../types/Exam";
import { examServices } from "../../services/examServices";
import { User } from "../../types/User";
import dayjs from "dayjs";
import Swal from "sweetalert2";
import SelectQuestionsModal from "../../components/SelectQuestionsModal";
import { Question } from "../../types/Question";

type Props = {
  user: User;
};

export default function CreateExam({ user }: Props) {
  // Questions
  const [questions, setQuestions] = useState([]);
  const [qText, setQText] = useState("");
  const [qOptions, setQOptions] = useState(["", "", "", ""]);
  const [qCorrect, setQCorrect] = useState(0);
  const [date, setDate] = useState<Date | null>(null);
  const [showModal, setShowModal] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    control,
    reset,
  } = useForm();

  const title = watch("title");
  const description = watch("description");
  const duration = watch("duration_minutes");
  const totalMarks = watch("total_marks");
  const timeStart = watch("time_start");
  const timeEnd = watch("time_end");

  const isDisabled =
    !title ||
    !description ||
    !duration ||
    !totalMarks ||
    !timeStart ||
    !timeEnd ||
    questions.length === 0;

  async function onSubmit(data: Exam) {
    Swal.fire({
      title: "Đang lưu...",
      didOpen: () => {
        Swal.showLoading();
      },
      allowOutsideClick: false,
    });

    const formattedData = {
      ...data,
      created_by: user.id,
      time_start: dayjs(data.time_start).format("YYYY-MM-DD HH:mm:ss"),
      time_end: dayjs(data.time_end).format("YYYY-MM-DD HH:mm:ss"),
      question_ids: questions.map((q: Question) => q.id),
    };

    const res = await examServices.createExam(formattedData);

    if (res.status === 201) {
      Swal.fire({
        icon: "success",
        title: "Thành công",
        text: "Kỳ thi đã được tạo thành công",
        allowOutsideClick: false,
      }).then(() => {
        reset();
        setQuestions([]);
      });
    } else {
      Swal.fire({
        icon: "error",
        title: "Lỗi",
        text: "Đã có lỗi xảy ra, vui lòng thử lại",
        allowOutsideClick: false,
      });
    }
  }

  return (
    <div className="bg-gray-100 dark:bg-slate-900  text-gray-900 dark:text-gray-100">
      <div className=" mx-auto bg-white dark:bg-slate-900 shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-4">Tạo kỳ thi mới</h1>

        {/* Form thông tin kỳ thi */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Tên kỳ thi</label>
            <input
              type="text"
              className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="Nhập tên kỳ thi"
              {...register("title", { required: true })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Mô tả</label>
            <textarea
              {...register("description", { required: true })}
              className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="Nhập mô tả cho kỳ thi"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Thời lượng (phút)
              </label>
              <input
                type="number"
                className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                {...register("duration_minutes", {
                  required: true,
                  valueAsNumber: true,
                })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Điểm đạt (%)
              </label>
              <input
                type="number"
                className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                {...register("total_marks", {
                  required: true,
                  valueAsNumber: true,
                })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Ngày bắt đầu
            </label>
            <Controller
              name="time_start"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <Flatpickr
                  className="dark:bg-gray-700 dark:border-gray-600 dark:text-white w-full p-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  options={{
                    enableTime: true,
                    dateFormat: "d-m-Y H:i", // format: 2025-10-01 21:30
                    time_24hr: true,
                  }}
                  onChange={(date) => field.onChange(date[0])}
                  placeholder="Chọn ngày giờ bắt đầu"
                />
              )}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Ngày kết thúc
            </label>
            <Controller
              name="time_end"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <Flatpickr
                  className="dark:bg-gray-700 dark:border-gray-600 dark:text-white w-full p-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  options={{
                    enableTime: true,
                    dateFormat: "d-m-Y H:i", // format: 2025-10-01 21:30
                    time_24hr: true,
                  }}
                  onChange={(date) => field.onChange(date[0])}
                  placeholder="Chọn ngày giờ bắt đầu"
                />
              )}
            />
          </div>

          <div className="mt-8 border-t pt-4">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-lg font-semibold">Câu hỏi trong kỳ thi</h2>
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
              >
                + Thêm ngân hàng câu hỏi
              </button>
            </div>

            {questions.length === 0 ? (
              <p className="text-gray-500 text-sm">
                Chưa có câu hỏi nào được chọn
              </p>
            ) : (
              <ul className="space-y-4 rounded-lg p-4">
                {questions.map((q: Question, i) => (
                  <li
                    key={q.id}
                    className="pb-3 text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <div className="font-semibold">
                        {i + 1}. {q.question_text}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setQuestions((prev) =>
                            prev.filter((x: Question) => x.id !== q.id)
                          )
                        }
                        className="text-red-500 hover:text-red-700 text-sm font-medium"
                      >
                        Xóa
                      </button>
                    </div>

                    <ul className="space-y-1">
                      {q.options.map((opt, idx) => (
                        <li
                          key={opt.id}
                          className={`p-2 rounded ${
                            opt.is_correct
                              ? "bg-green-200 dark:bg-green-900/100"
                              : "bg-gray-50 dark:bg-slate-800"
                          }`}
                        >
                          <span className="font-medium text-sm">
                            {String.fromCharCode(65 + idx)}.
                          </span>{" "}
                          {opt.option_text}
                          {opt.is_correct && (
                            <span className="ml-2 text-green-600 dark:text-green-400 font-medium">
                              ✓
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              className="px-4 py-2 border rounded dark:border-gray-600"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isDisabled}
              className={`${
                isDisabled ? "opacity-50 cursor-not-allowed" : ""
              } px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded`}
            >
              Lưu kỳ thi
            </button>
          </div>
        </form>
      </div>

      {showModal && (
        <SelectQuestionsModal
          user={user}
          onClose={() => setShowModal(false)}
          onSelected={(selectedQuestions: Question[]) => {
            setQuestions(selectedQuestions);
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
}
