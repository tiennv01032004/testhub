import { useForm } from "react-hook-form";
import { User } from "../types/User";
import { Option } from "../types/Question";
import { questionServices } from "../services/questionServices";
import Swal from "sweetalert2";

type Props = {
  onClose: () => void;
  onAdded: () => void;
  user: User;
};

export default function AddQuestionModal({ onClose, user, onAdded }: Props) {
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

    const question = {
      ...data,
      created_by: user.id,
      options: data.options.map((opt: Option, idx: number) => ({
        option_text: opt.option_text,
        is_correct: idx === Number(data.is_correct),
      })),
    };
    delete question.is_correct;

    const res = await questionServices.createQuestion(question);
    if (res.status === 201) {
      onAdded();
      Swal.fire({
        icon: "success",
        title: "Thành công",
        text: "Câu hỏi đã được thêm thành công",
        allowOutsideClick: false,
      }).then(() => {
        onClose();
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Thêm câu hỏi</h3>
        <textarea
          {...register("question_text", { required: "Vui lòng nhập câu hỏi" })}
          className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white mb-4"
          placeholder="Nhập nội dung câu hỏi"
        />
        <div className="space-y-2 mb-4">
          {[1, 2, 3, 4].map((opt, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="radio"
                value={idx}
                {...register("is_correct", {
                  required: "Vui lòng chọn đáp án đúng",
                })}
              />
              <input
                type="text"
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
