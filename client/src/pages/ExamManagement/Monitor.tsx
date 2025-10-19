// ProctoringDashboard.react.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowPathIcon,
  BellAlertIcon,
  ArrowRightOnRectangleIcon,
  CpuChipIcon,
} from "@heroicons/react/24/outline";
import axios from "axios";
import { echo } from "../../echo";
import { User } from "../../types/User";
import { examServices } from "../../services/examServices";
import { useParams } from "react-router-dom";
import { Exam } from "../../types/Exam";
import { examAttemptService } from "../../services/examAttempt";
import { Attempt } from "../../types/Attempt";
import { set } from "react-hook-form";

type Props = {
  user: User;
};

export default function ProctoringDashboard({ user }: Props) {
  const [exam, setExam] = useState<Exam>({});
  const [attempt, setAttempt] = useState<Attempt[]>([]);

  const hasFetched = useRef(false);
  const { id } = useParams();

  const [messages, setMessages] = useState([]);

  const fetchExam = async () => {
    try {
      const res = await examServices.getExam(id);
      setExam(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchAttempt = async () => {
    try {
      const res = await examAttemptService.getAttemptsByExam(id);
      setAttempt(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchAttempt();
    fetchExam();
  }, []);

  useEffect(() => {
    echo.channel("chat").listen(".MessageSent", (data) => {
      hasFetched.current = true;
      console.log(data);
      fetchAttempt();
    });
    return () => echo.leave("chat");
  }, []);

  const makeStudents = () =>
    new Array(12).fill(0).map((_, i) => ({
      id: i + 1,
      name: [
        "Nguyễn Văn A",
        "Trần Thị B",
        "Lê Văn C",
        "Phạm Thị D",
        "Hoàng E",
        "Vũ F",
        "Đỗ G",
        "Bùi H",
        "Ngô I",
        "Mai J",
        "Trần K",
        "Lê L",
      ][i],
      avatar: `https://i.pravatar.cc/48?img=${10 + i}`,
      online: Math.random() > 0.12,
      progress: Math.floor(Math.random() * 100),
      warnings: Math.random() > 0.8 ? Math.ceil(Math.random() * 3) : 0,
      lastEvent: "--",
    }));

  const [students, setStudents] = useState(makeStudents);
  const [alerts, setAlerts] = useState([
    { id: 1, level: "critical", text: "Nguyễn Văn A rời tab", time: "09:12" },
    {
      id: 2,
      level: "warning",
      text: "Trần Thị B mất kết nối (5s)",
      time: "09:10",
    },
  ]);
  const [activities, setActivities] = useState([
    { id: 1, time: "09:12", text: "Nguyễn Văn A: rời tab" },
    { id: 2, time: "09:10", text: "Trần Thị B: disconnect" },
  ]);

  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [darkMode, setDarkMode] = useState(false);
  const [now, setNow] = useState(Date.now());

  // countdown
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // derived lists
  const filtered = useMemo(() => {
    return students
      .filter((s) => {
        if (filter === "all") return true;
        if (filter === "warnings") return s.warnings > 0;
        if (filter === "offline") return !s.online;
        return true;
      })
      .filter((s) => s.name.toLowerCase().includes(query.toLowerCase()));
  }, [students, filter, query]);

  const elapsedMin = Math.floor((now - exam.startedAt) / 60000);
  const remainingMin = Math.max(0, exam.durationMin - elapsedMin);

  // actions
  function warnStudent(id) {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, warnings: s.warnings + 1 } : s))
    );
  }

  function kickStudent(id) {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, online: false, lastEvent: "Bị loại" } : s
      )
    );
  }

  function px(n) {
    return n.toString().padStart(2, "0");
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-gray-100">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* TOP BAR */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">{exam.title}</h1>
            <div className="mt-2 text-sm flex items-center gap-3">
              <span className="px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200">
                {attempt.length} thí sinh
              </span>
              <span className="px-2 py-1 rounded bg-gray-100 dark:bg-slate-700">
                Đã chạy: {elapsedMin} phút
              </span>
              <span className="px-2 py-1 rounded bg-gray-100 dark:bg-slate-700">
                Còn lại: {px(Math.floor(remainingMin / 60))}:
                {px(remainingMin % 60)} (hh:mm)
              </span>
            </div>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* STUDENTS TABLE */}
          <section className="lg:col-span-2 space-y-4">
            <div className="bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg shadow-sm p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium">Danh sách thí sinh</h2>
                <div className="flex items-center gap-2">
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Tìm kiếm thí sinh..."
                    className="px-3 py-2 border rounded bg-white dark:bg-slate-700 text-sm"
                  />
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="px-3 py-2 border rounded bg-white dark:bg-slate-700 text-sm"
                  >
                    <option value="all">Tất cả</option>
                    <option value="warnings">Có cảnh báo</option>
                    <option value="offline">Offline</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="text-left text-gray-500 dark:text-gray-400">
                    <tr>
                      <th className="pr-2">ID</th>
                      <th className="pr-2">Thí sinh</th>
                      <th className="pr-2">Trạng thái</th>
                      <th className="pr-2">Tiến độ</th>
                      <th className="pr-2">Cảnh báo</th>
                      <th className="p-2">Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attempt &&
                      attempt.map((att) => (
                        <tr
                          key={att.id}
                          className="border-t  dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 transition"
                        >
                          <td>
                            <div className="font-medium">{att.user.id}</div>
                          </td>
                          <td>
                            <div className="font-medium">{att.user.name}</div>
                          </td>
                          <td className="py-3">
                            <span
                              className={`px-2 py-1 rounded text-xs font-medium ${
                                att.online
                                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                  : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                              }`}
                            >
                              {att.online ? "Online" : "Offline"}
                            </span>
                          </td>
                          <td className="py-3 w-56">
                            <div className="w-full bg-gray-200 dark:bg-slate-700 rounded h-3">
                              <div
                                className="h-3 rounded bg-indigo-600"
                                style={{ width: `${att.progress}%` }}
                              />
                            </div>
                            <div className="text-xs mt-1">{att.progress}%</div>
                          </td>
                          <td className="py-3">
                            <div className="text-sm font-semibold text-red-600 dark:text-red-300">
                              {/* {s.warnings} */} ok
                            </div>
                          </td>
                          <td className="py-3 flex gap-2">
                            <button
                              // onClick={() => setSelected(att)}
                              className="px-2 py-1 border rounded text-xs"
                            >
                              Chi tiết
                            </button>
                            <button
                              // onClick={() => warnStudent(att.id)}
                              className="px-2 py-1 border rounded text-xs"
                            >
                              Nhắc nhở
                            </button>
                            <button
                              // onClick={() => kickStudent(att.id)}
                              className="px-2 py-1 border rounded text-xs text-red-600"
                            >
                              Loại
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* RIGHT: Alerts + Controls */}
          <aside className="space-y-4">
            <div className="bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium">Cảnh báo gần đây</h3>
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-300">
                  <BellAlertIcon className="w-4 h-4" />
                  <span>{alerts.length}</span>
                </div>
              </div>
              <ul className="space-y-2 max-h-48 overflow-y-auto text-sm">
                {alerts.map((al) => (
                  <li
                    key={al.id}
                    className={`p-2 rounded ${
                      al.level === "critical"
                        ? "bg-red-50 dark:bg-red-900/30 border-l-4 border-red-500"
                        : al.level === "warning"
                        ? "bg-yellow-50 dark:bg-yellow-900/30 border-l-4 border-yellow-500"
                        : "bg-gray-50 dark:bg-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>{al.text}</div>
                      <div className="text-xs">{al.time}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg shadow-sm p-4">
              <h3 className="font-medium mb-2">Quick controls</h3>
              <div className="flex flex-col gap-2">
                <button className="px-3 py-2 bg-indigo-600 text-white rounded">
                  Gửi cảnh báo toàn bộ
                </button>
                <button className="px-3 py-2 border rounded text-red-600">
                  Dừng kỳ thi
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg shadow-sm p-4">
              <h3 className="font-medium mb-2">System</h3>
              <div className="flex items-center gap-2 text-sm">
                <CpuChipIcon className="w-5 h-5" />
                <div>
                  <div>CPU: 28% • Mem: 61%</div>
                  <div className="text-xs">Requests: 124/min</div>
                </div>
              </div>
            </div>
          </aside>
        </main>

        <footer className="text-xs text-gray-500 dark:text-gray-400">
          Mock data — tích hợp API / WebSocket để có dữ liệu thực.
        </footer>
      </div>

      {/* Modal: student detail */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-2xl w-full p-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-medium">{selected.name}</h3>
                <div className="text-sm">ID: {selected.id}</div>
              </div>
              <button
                // onClick={() => setSelected(null)}
                className="px-3 py-1 border rounded"
              >
                Đóng
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <img
                  src={selected.avatar}
                  alt="avatar"
                  className="w-32 h-32 rounded"
                />
                <div className="text-sm mt-2">
                  Trạng thái: {selected.online ? "Online" : "Offline"}
                </div>
                <div className="text-sm">Tiến độ: {selected.progress}%</div>
                <div className="text-sm">Cảnh báo: {selected.warnings}</div>
              </div>
              <div className="space-y-2 text-sm">
                <h4 className="font-medium">Logs</h4>
                <ul className="max-h-40 overflow-y-auto space-y-1">
                  {activities
                    .filter((a) => a.text.includes(selected.name))
                    .map((a) => (
                      <li key={a.id} className="text-xs">
                        {a.time} — {a.text}
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
