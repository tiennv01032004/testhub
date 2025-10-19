import React, { useState } from "react";
import { Option, Question } from "../types/Question";
import { questionServices } from "../services/questionServices";
import Swal from "sweetalert2";
import { useForm } from "react-hook-form";
import { examServices } from "../services/examServices";
import { AxiosError, AxiosResponse } from "axios";

type Props = {
  question: Question; // câu hỏi cần sửa
  onUpdated: () => void; // callback khi sửa thành công
  onClose: () => void; // đóng modal
};

export default function EditQuestionModal({
  question,
  onClose,
  onUpdated,
}: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    Swal.fire({
      title: "Đang lưu...",
      didOpen: () => {
        Swal.showLoading();
      },
      allowOutsideClick: false,
    });

    try {
      const res = await questionServices.updateQuestion(
        {
          ...data,
          created_by: question.created_by,
          options: data.options.map((opt: Option, idx: number) => ({
            option_text: opt.option_text,
            is_correct: idx === Number(data.is_correct),
          })),
        },
        question.id
      );

      if (res.status === 200) {
        onUpdated();

        Swal.fire({
          icon: "success",
          title: "Thành công",
          text: "Câu hỏi đã được cập nhật",
          allowOutsideClick: false,
        }).then(() => {
          onClose();
        });
      }
    } catch (error) {
      console.log(error);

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
              onClose();
            }
          });
        }
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Sửa câu hỏi</h3>
        <textarea
          defaultValue={question.question_text}
          {...register("question_text", { required: "Vui lòng nhập câu hỏi" })}
          className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white mb-4"
          placeholder="Nhập nội dung câu hỏi"
        />
        <div className="space-y-2 mb-4">
          {question.options.map((opt, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="radio"
                defaultValue={idx}
                defaultChecked={opt.is_correct === 1}
                {...register("is_correct", {
                  required: "Vui lòng chọn đáp án đúng",
                })}
              />
              <input
                type="text"
                defaultValue={opt.option_text}
                {...register(`options.${idx}.option_text`, { required: true })}
                className="flex-1 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                placeholder={`Đáp án ${String.fromCharCode(65 + idx)}`}
              />
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded dark:border-gray-600"
          >
            Hủy
          </button>
          <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded">
            Lưu câu hỏi
          </button>
        </div>
      </div>
    </form>
  );
}
