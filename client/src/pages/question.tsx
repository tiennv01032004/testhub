import React, { useState, useEffect, useMemo } from "react";
import AddQuestionModal from "../components/AddQuestionModal";
import { User } from "../types/User";
import { questionServices } from "../services/questionServices";
import type { Question } from "../types/Question";
import Swal from "sweetalert2";
import Loading from "../components/Loading";
import { PencilIcon, TrashIcon } from "@heroicons/react/24/outline";
import EditQuestionModal from "../components/EditQuestionModal";
import { AxiosError } from "axios";

type Props = {
  user: User;
};

export default function Question({ user }: Props) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const pageSize = 10; // số câu hỏi / trang
  const [loading, setLoading] = useState(true);

  const [questionToEdit, setQuestionToEdit] = useState<Question | undefined>();

  const fetchQuestions = async () => {
    try {
      const res = await questionServices.getQuestionByCreatedBy(user.id);
      if (res.status === 200) {
        setQuestions(res.data.reverse());
      }
    } catch (err) {
      console.error("Lỗi gọi API:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: "Bạn có chắc chắn muốn xóa câu hỏi này?",
      text: "Hành động này không thể hoàn tác!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy",
      allowOutsideClick: false,
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          Swal.fire({
            didOpen: () => {
              Swal.showLoading();
            },
            allowOutsideClick: false,
          });

          const res = await questionServices.deleteQuestion(id);
          if (res.status === 200) {
            Swal.fire("Đã xóa!", "Câu hỏi đã được xóa.", "success");
            fetchQuestions();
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
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const filtered = useMemo(() => {
    return questions.filter((q) =>
      q.question_text.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, questions]);

  if (loading) {
    return <Loading />;
  }

  // Lọc theo từ khóa
  //   const filtered = questions.filter((q) =>
  //     q.text.toLowerCase().includes(search.toLowerCase())
  //   );

  //   // Phân trang
  //   const totalPages = Math.ceil(filtered.length / pageSize);
  //   const paginated = filtered.slice(
  //     (currentPage - 1) * pageSize,
  //     currentPage * pageSize
  //   );

  return (
    <div className="   min-h-screen text-gray-900 dark:text-gray-100">
      {/* Tìm kiếm */}
      <div className="flex justify-between items-center mb-4">
        <input
          type="text"
          placeholder="Tìm kiếm câu hỏi..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-1/3 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
        />
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
        >
          + Thêm câu hỏi
        </button>
      </div>

      {/* Danh sách câu hỏi */}
      {/* {paginated.length === 0 ? ( */}
      {/* <p className="text-gray-500">Không tìm thấy câu hỏi nào</p> */}
      {/* ) : ( */}
      {
        <div className="space-y-4">
          {filtered.length === 0 && (
            <p className="text-gray-500">Không có câu hỏi nào</p>
          )}
          {filtered.map((q: Question) => (
            <div
              key={q.id}
              className="p-4 border rounded shadow-sm bg-white dark:bg-gray-800 dark:border-gray-600"
            >
              <div className="flex justify-between items-center">
                <p className="font-semibold">{q.question_text}</p>
                <div className="flex gap-2">
                  <button
                    className="p-2 rounded-full bg-green-50 hover:bg-green-100 text-green-600 
                 hover:text-green-700 transition transform hover:scale-110 
                 border border-green-200"
                  >
                    <PencilIcon
                      onClick={() => {
                        setQuestionToEdit(q);
                        setShowEditModal(true);
                      }}
                      className="h-5 w-5"
                    />
                  </button>
                  <button
                    onClick={() => handleDelete(q.id)}
                    className="p-2 rounded-full bg-red-50 hover:bg-red-100 text-red-600 
                 hover:text-red-700 transition transform hover:scale-110 
                 border border-red-200"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <ul className="mt-2 space-y-1">
                {q.options.map((opt, i) => (
                  <li
                    key={i}
                    className={`p-2 rounded ${
                      opt.is_correct === 1
                        ? "bg-green-100 dark:bg-green-800 border-l-4 border-green-600"
                        : "bg-gray-50 dark:bg-gray-700"
                    }`}
                  >
                    {String.fromCharCode(65 + i)}. {opt.option_text}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      }
      {/* )} */}

      {/* Pagination */}
      {/* <div className="flex justify-center mt-6 gap-2">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((p) => p - 1)}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          ⬅ Trước
        </button>
        {Array.from({ length: totalPages }).map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentPage(i + 1)}
            className={`px-3 py-1 border rounded ${
              currentPage === i + 1
                ? "bg-blue-600 text-white"
                : "bg-white dark:bg-gray-700"
            }`}
          >
            {i + 1}
          </button>
        ))}
        <button
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((p) => p + 1)}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Sau ➡
        </button>
      </div> */}

      {showModal && (
        <AddQuestionModal
          onAdded={() => fetchQuestions()}
          user={user}
          onClose={() => setShowModal(false)}
        />
      )}

      {showEditModal && (
        <EditQuestionModal
          question={questionToEdit}
          onClose={() => setShowEditModal(false)}
          onUpdated={() => fetchQuestions()}
        />
      )}
    </div>
  );
}
