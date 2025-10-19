import React, { useEffect, useRef, useState } from "react";
import { Exam } from "../types/Exam";
import { examServices } from "../services/examServices";
import { useParams } from "react-router-dom";
import Loading from "../components/Loading";
import { User } from "../types/User";
import { authServices } from "../services/authServices";
import { Option, Question } from "../types/Question";
import dayjs from "dayjs";
import { examAttemptService } from "../services/examAttempt";
import { useForm } from "react-hook-form";
import { answerService } from "../services/answerServices";
import { Attempt } from "../types/Attempt";

export default function CandidateExamPage() {
  const [exam, setExam] = useState<Exam>();
  const [user, setUser] = useState<User>();
  const [attempt, setAttempt] = useState<Attempt>();
  const { id } = useParams();
  const hasFetched = useRef(false);
  const timerRef = useRef<number | null>(null);

  // state
  const [remainingSec, setRemainingSec] = useState(0);
  const [answers, setAnswers] = useState({});

  const fetchData = async () => {
    try {
      const [examResponse, userResponse] = await Promise.all([
        examServices.getExam(id),
        authServices.decodedToken(),
      ]);

      const { data } = await examAttemptService.check({
        user_id: userResponse.data.id,
        exam_id: examResponse.data.id,
      });

      setRemainingSec(data.remaining_seconds);
      setAttempt(data);
      setExam(examResponse.data);
      setUser(userResponse.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchData().then(() => {
        timerRef.current = setInterval(() => {
          setRemainingSec((prev) => {
            if (prev === 0) {
              alert("Da het thoi gian lam bai");
              window.location.href = "/home";
            }
            return prev - 1;
          });
        }, 1000);
      });
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  function formatTime(sec: number) {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  function handleSelect(qId: number, optIdx: number, opt: Option) {
    setAnswers((prev) => ({ ...prev, [qId]: opt.id }));
  }

  async function handleAutoSubmit() {
    if (!exam || !attempt) return;
    const keys = Object.keys(answers).map((item) => item);
    const values = Object.values(answers).map((item) => item);

    const t = keys.map((item, index) => {
      return {
        question_id: item,
        option_id: values[index],
        marks_obtained: exam?.total_marks / exam?.questions.length,
        attempt_id: attempt.id,
      };
    });

    const create = await Promise.all(
      t.map((item) => {
        return answerService.store(item);
      })
    );

    const score = create
      .filter((item) => item.data.option.is_correct === 1)
      .reduce((init, item) => init + item.data.marks_obtained, 0);

    const updateScore = await examAttemptService.update(
      {
        score,
        status: "completed",
        finished_at: dayjs().format("DD-MM-YYYY HH:mm:ss"),
      },
      attempt.id
    );

    if (updateScore.status === 200) {
      alert("Thanh cong");
    }
  }

  if (!exam || !user) return <Loading />;

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-[1200px] mx-auto grid grid-cols-12 gap-6">
        {/* Main panel */}
        <main className="col-span-8 bg-white rounded-2xl shadow p-6 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold">Bài thi: {exam.title}</h2>
              <p className="text-sm text-slate-500">
                Thí sinh: {user.name} • ID: {user.id}
              </p>
            </div>

            <div className="text-right">
              <div className="text-sm text-slate-500">Thời gian còn lại</div>
              <div
                className={`mt-1 inline-block px-3 py-1 rounded-full font-mono text-lg ${
                  remainingSec <= 60
                    ? "bg-red-100 text-red-700"
                    : "bg-slate-100 text-slate-800"
                }`}
              >
                {formatTime(remainingSec)}
              </div>
            </div>
          </div>

          <hr className="my-4" />

          {/* Show all questions */}
          {exam.questions.map((q: Question, idx: number) => (
            <article
              key={q.id}
              className="p-4 rounded-lg border border-slate-200 space-y-4"
            >
              <h3 className="text-lg font-medium">
                Câu {idx + 1}: {q.question_text}
              </h3>

              <ul className="space-y-2">
                {q.options?.map((opt, i) => {
                  const isSelected = answers[q.id] === opt.id;
                  return (
                    <li key={i}>
                      <button
                        onClick={() => handleSelect(q.id, i, opt)}
                        className={`w-full text-left p-3 rounded-lg border transition-all duration-200 flex items-center gap-3 ${
                          isSelected
                            ? "border-blue-600 bg-blue-50 text-blue-700 shadow-sm"
                            : "border-slate-300 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <div
                          className={`w-6 h-6 flex items-center justify-center rounded-full border ${
                            isSelected
                              ? "bg-blue-600 text-white border-blue-600"
                              : "border-slate-300 text-slate-500"
                          }`}
                        >
                          {String.fromCharCode(65 + i)}
                        </div>
                        <div className="flex-1">{opt.option_text}</div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </article>
          ))}

          <div className="flex justify-end">
            <button
              onClick={() => handleAutoSubmit()}
              className="px-5 py-2 rounded bg-primary text-white"
            >
              Nộp bài
            </button>
          </div>
        </main>

        {/* Side panel */}
        <aside className="col-span-4">
          <div className="bg-white p-4 rounded-2xl shadow sticky top-6">
            <h4 className="font-medium">Tổng quan</h4>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="p-3 rounded border">
                <div className="text-xs text-slate-400">Câu hỏi</div>
                <div className="text-lg font-semibold">
                  {exam.questions.length}
                </div>
              </div>
              <div className="p-3 rounded border">
                <div className="text-xs text-slate-400">Thời gian</div>
                <div className="text-lg font-semibold">
                  {formatTime(remainingSec)}
                </div>
              </div>
            </div>

            <hr className="my-3" />

            <div>
              <div className="text-sm text-slate-500 mb-2">Bảng câu hỏi</div>
              <div className="grid grid-cols-6 gap-2">
                {exam.questions.map((q, i) => {
                  const answered = answers[q.id] !== undefined;
                  return (
                    <button
                      key={q.id}
                      className={`p-2 rounded border text-sm ${
                        answered
                          ? "bg-primary border-primary text-white"
                          : "bg-white"
                      }`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
