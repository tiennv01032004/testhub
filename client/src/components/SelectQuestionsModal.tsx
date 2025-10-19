import { XMarkIcon } from "@heroicons/react/24/outline";
import React, { useEffect, useState, useMemo } from "react";
import { Question } from "../types/Question";
import { questionServices } from "../services/questionServices";
import { User } from "../types/User";
import Loading from "./Loading";

type Props = {
  onClose: () => void;
  user: User;
  onSelected: (selectedQuestions: Question[]) => void;
};

export default function SelectQuestionsModal({
  onClose,
  user,
  onSelected,
}: Props) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchQuestions = async () => {
    try {
      // Giả sử bạn có API để lấy danh sách câu hỏi
      const res = await questionServices.getQuestionByCreatedBy(user.id);
      setQuestions(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Lỗi gọi API:", err);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) =>
      q.question_text.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, questions]);

  // ✅ Toggle chọn câu hỏi
  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    const selectedQuestions: Question[] = selectedIds.map((id) => {
      return questions.find((q) => q.id === id)!;
    });
    onSelected(selectedQuestions);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-800 w-[700px] max-h-[90vh] rounded-2xl shadow-lg p-6 relative flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center mb-4 border-b pb-2">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            Thêm câu hỏi vào kỳ thi
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full"
          >
            <XMarkIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 mb-3 border rounded-lg px-3 py-2 dark:border-gray-600">
          <input
            type="text"
            placeholder="Tìm kiếm câu hỏi..."
            className="w-full bg-transparent outline-none text-sm dark:text-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto border rounded-lg p-2 dark:border-gray-700">
          {loading && <Loading />}
          {!loading && filteredQuestions.length === 0 && (
            <p className="text-gray-500">Không tìm thấy câu hỏi nào</p>
          )}
          {!loading &&
            filteredQuestions.map((q) => (
              <label
                key={q.id}
                className="flex items-start gap-2 p-2 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(q.id)}
                  onChange={() => toggleSelect(q.id)}
                  className="mt-1"
                />
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-100">
                    {q.question_text}
                  </p>
                </div>
              </label>
            ))}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 mt-4">
          <button
            disabled={selectedIds.length === 0}
            onClick={handleConfirm}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300"
          >
            Thêm vào kỳ thi ({selectedIds.length})
          </button>
        </div>
      </div>
    </div>
  );
}
