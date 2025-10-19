import React, { useEffect, useState } from "react";
import { User } from "../../types/User";
import { Controller, useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import { examServices } from "../../services/examServices";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/flatpickr.min.css";
import { Exam } from "../../types/Exam";
import dayjs from "dayjs";
import Swal from "sweetalert2";

type Props = {
  user: User;
};

export default function EditExam({ user }: Props) {
  const [exam, setExam] = useState<Exam>({});
  const { id } = useParams();

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
  } = useForm();

  const onSubmit = async (data: Exam) => {
    Swal.fire({
      title: "Đang lưu...",
      didOpen: () => {
        Swal.showLoading();
      },
      allowOutsideClick: false,
    });

    const formattedData = {
      title: data.title,
      description: data.description,
      total_marks: data.total_marks,
      duration_minutes: data.duration_minutes,
      time_start: dayjs(data.time_start).format("YYYY-MM-DD HH:mm:ss"),
      time_end: dayjs(data.time_end).format("YYYY-MM-DD HH:mm:ss"),
    };

    const res = await examServices.updateExam(formattedData, data.id);
    if (res.status === 200) {
      Swal.fire({
        icon: "success",
        title: "Thành công",
        text: "Kỳ thi đã được cập nhật",
        allowOutsideClick: false,
      }).then(() => {
        fetchExam();
      });
    }
  };

  const fetchExam = async () => {
    try {
      const res = await examServices.getExam(id);
      if (res.status === 200) {
        // setExam(res.data);
        reset(res.data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchExam();
  }, [id]);

  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-white dark:bg-slate-900 shadow rounded-lg p-6 space-y-4  dark:border-slate-700"
    >
      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
        📝 Chỉnh sửa kỳ thi
      </h2>

      <input
        className="w-full border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Tên kỳ thi"
        {...register("title", { required: true })}
      />

      <textarea
        className="w-full border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Mô tả"
        {...register("description", { required: true })}
      />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm text-gray-700 dark:text-gray-300">
            Ngày bắt đầu
          </label>
          <Controller
            name="time_start"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <Flatpickr
                value={field.value ?? ""}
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
          <label className="text-sm text-gray-700 dark:text-gray-300">
            Ngày kết thúc
          </label>
          <Controller
            name="time_end"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <Flatpickr
                value={field.value ?? ""}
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
      </div>

      <div>
        <label className="text-sm text-gray-700 dark:text-gray-300">
          Thời lượng (phút)
        </label>
        <input
          type="number"
          className="w-full border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          {...register("duration_minutes", {
            required: true,
            valueAsNumber: true,
          })}
        />
      </div>

      <div>
        <label className="text-sm text-gray-700 dark:text-gray-300">
          Điểm đạt (%)
        </label>
        <input
          type="number"
          className="w-full border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          {...register("total_marks", {
            required: true,
            valueAsNumber: true,
          })}
        />
      </div>

      <div className="flex gap-3">
        <button className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition">
          💾 Lưu thay đổi
        </button>
      </div>
    </form>
  );
}
