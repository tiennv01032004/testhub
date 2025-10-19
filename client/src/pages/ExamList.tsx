import { useEffect, useState } from "react";
import { User } from "../types/User";
import {
  MagnifyingGlassIcon,
  ClockIcon,
  QuestionMarkCircleIcon,
  CalendarIcon,
  DocumentTextIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { Exam } from "../types/Exam";
import { examServices } from "../services/examServices";
import dayjs from "dayjs";
import { userServices } from "../services/userServices";
import Loading from "../components/Loading";
import { examAttemptService } from "../services/examAttempt";
import Swal from "sweetalert2";

type ExamItem = {
  id: number;
  title: string;
  subject: string;
  duration: number; // phút
  questions: number;
  deadline: string;
  status: "not_started" | "in_progress" | "completed" | "expired";
};

type Props = {
  user: User;
};

function ExamList({ user }: Props) {
  const [exams, setExams] = useState<Exam[]>([]);

  const handleExam = async (exam: Exam) => {
    Swal.fire({
      didOpen: () => {
        Swal.showLoading();
      },
      allowOutsideClick: false,
    });

    const { data: attempt } = await examAttemptService.check({
      user_id: user.id,
      exam_id: exam.id,
    });

    const isEmpty = !Object.keys(attempt).length;

    if (isEmpty) {
      const res = await examAttemptService.create({
        exam_id: exam.id,
        user_id: user.id,
        // started_at: dayjs().format(),
        // finished_at: dayjs().add(exam.duration_minutes, "minutes").format(),
        // score: 0,
        // status: "in_progress",
      });

      if (res.status === 201) {
        window.location.href = `/take-exam/${exam.id}`;
      }
      return;
    }

    switch (attempt.status) {
      case "in_progress":
        window.location.href = `/take-exam/${exam.id}`;
        break;

      case "time_expired":
        await Swal.fire({
          title: "Đã hết thời gian làm bài",
          icon: "warning",
          allowOutsideClick: false,
          confirmButtonText: "OK",
        });
        Swal.close();
        break;

      case "completed":
        await Swal.fire({
          title: "Bạn đã làm bài thi này rồi",
          icon: "warning",
          allowOutsideClick: false,
          confirmButtonText: "OK",
        });
        Swal.close();
        break;

      default:
        console.warn("Trạng thái bài thi không xác định:", attempt.status);
    }
  };

  const fetchExam = async () => {
    try {
      const res = await examServices.getExams();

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

  const getExamStatus = (startTime: string, endTime: string, exam: Exam) => {
    const now = dayjs();
    const start = dayjs(startTime);
    const end = dayjs(endTime);
    let status: { label: string; color: string } = {
      label: "",
      color: "",
    };

    if (now.isBefore(start)) {
      status = { label: "Sắp diễn ra", color: "bg-blue-500" };
    } else if (now.isAfter(start) && now.isBefore(end)) {
      status = { label: "Đang diễn ra", color: "bg-green-500" };
    } else if (now.isAfter(end)) {
      status = { label: "Đã kết thúc", color: "bg-gray-500" };
    }
    return (
      <button
        disabled={
          status.label === "Đã kết thúc" || status.label === "Sắp diễn ra"
        }
        onClick={() => handleExam(exam)}
        className={`w-full ${
          status.label === "Đã kết thúc" && "cursor-not-allowed"
        } py-2 px-4 ${status?.color} text-white  rounded-lg hover:brightness-110
 transition`}
      >
        {status?.label}
      </button>
    );
  };

  if (!exams.length) return <Loading></Loading>;

  return (
    <div className=" bg-white dark:bg-slate-900 ">
      {/* Search */}
      <div className="p-6 flex justify-center">
        <div className="relative w-full md:w-1/2">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
            <MagnifyingGlassIcon className="w-5 h-5 text-gray-400" />
          </span>
          <input
            type="text"
            placeholder="Tìm kiếm bài thi..."
            className="w-full pl-10 pr-4 py-3 rounded-full border border-gray-300 
                 bg-white dark:bg-slate-800 shadow-sm 
                 focus:outline-none focus:ring-2 focus:ring-blue-500 
                 text-gray-900 dark:text-gray-200 placeholder-gray-400"
          />
        </div>
      </div>

      {/* Exam list */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 p-6 max-w-6xl mx-auto">
        {exams.map((exam) => {
          const statusLabel: Record<ExamItem["status"], string> = {
            not_started: "Chưa làm",
            in_progress: "Đang làm",
            completed: "Hoàn thành",
            expired: "Hết hạn",
          };

          const statusColor: Record<ExamItem["status"], string> = {
            not_started:
              "bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-200",
            in_progress:
              "bg-yellow-200 text-yellow-800 dark:bg-yellow-600 dark:text-yellow-100",
            completed:
              "bg-green-200 text-green-800 dark:bg-green-600 dark:text-green-100",
            expired:
              "bg-red-200 text-red-800 dark:bg-red-600 dark:text-red-100",
          };

          return (
            <div
              key={exam.id}
              className="bg-white dark:bg-slate-800 rounded-xl shadow hover:shadow-lg transition p-5 flex flex-col justify-between"
            >
              <div>
                <h2 className="text-base md:text-lg font-semibold mb-2 text-gray-900 dark:text-white">
                  {exam.title}
                </h2>
                <div className="flex flex-col gap-5 mb-3">
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    <DocumentTextIcon className="inline-block w-4 h-4 mr-1" />
                    Mã đề thi: <span className="font-medium">{exam.id}</span>
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    <ClockIcon className="inline-block w-4 h-4 mr-1" />
                    Thời gian: {exam.duration_minutes} phút
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    <QuestionMarkCircleIcon className="inline-block w-4 h-4 mr-1" />
                    Số câu hỏi: {exam.questions.length}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    <UserIcon className="inline-block w-4 h-4 mr-1" />
                    Người tạo: {exam.creator.name}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    <CalendarIcon className="inline-block w-4 h-4 mr-1" />
                    Ngày bắt đầu:{" "}
                    {dayjs(exam.time_start).format("DD-MM-YYYY HH:mm:ss")}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 ">
                    <CalendarIcon className="inline-block w-4 h-4 mr-1" />
                    Ngày kết thúc:{" "}
                    {dayjs(exam.time_end).format("DD-MM-YYYY HH:mm:ss")}
                  </p>
                </div>

                {/* <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                    statusColor[exam.status]
                  }`}
                >
                  {statusLabel[exam.status]}
                </span> */}
              </div>

              <div className="mt-4">
                {getExamStatus(exam.time_start, exam.time_end, exam)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ExamList;
