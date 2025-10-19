import React, { useMemo, useState } from "react";

// ExamStats.react.jsx
// React + Tailwind UI for "Thống kê kết quả" (mock data, no external chart library)
// Features:
// - Summary cards (avg/max/min, #taken)
// - Score distribution bar chart (SVG)
// - Trend line chart (average score over time) (SVG)
// - Table of results with search + filter
// - Export CSV and Print (PDF via window.print)

export default function ExamStats() {
  // mock results
  const [results] = useState(
    new Array(28).fill(0).map((_, i) => ({
      id: i + 1,
      name: [
        "An",
        "Bình",
        "Chi",
        "Dũng",
        "Em",
        "Giao",
        "Hà",
        "Hưng",
        "Kiên",
        "Lan",
        "Minh",
        "Nam",
        "Oanh",
        "Phúc",
        "Quỳnh",
        "Sơn",
        "Trang",
        "Út",
        "Vy",
        "Xuân",
        "Yến",
        "Zara",
        "Anh",
        "Bích",
        "Cường",
        "Diệp",
        "Giang",
        "Hải",
      ][i % 28],
      score: Math.max(
        0,
        Math.min(100, Math.round(40 + Math.random() * 60 - (i % 6) * 2))
      ),
      submittedAt: new Date(
        Date.now() - Math.floor(Math.random() * 10) * 24 * 3600 * 1000
      )
        .toISOString()
        .split("T")[0],
    }))
  );

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const filtered = useMemo(() => {
    return results.filter((r) => {
      if (filter === "pass" && r.score < 50) return false;
      if (filter === "fail" && r.score >= 50) return false;
      if (
        !r.name.toLowerCase().includes(query.toLowerCase()) &&
        !String(r.id).includes(query)
      )
        return false;
      return true;
    });
  }, [results, query, filter]);

  const stats = useMemo(() => {
    const taken = results.length;
    const avg =
      Math.round((results.reduce((s, r) => s + r.score, 0) / taken) * 10) / 10;
    const max = Math.max(...results.map((r) => r.score));
    const min = Math.min(...results.map((r) => r.score));
    return { taken, avg, max, min };
  }, [results]);

  // distribution buckets 0-9,10-19..90-100
  const distribution = useMemo(() => {
    const buckets = new Array(11).fill(0);
    results.forEach((r) => {
      const idx = Math.min(10, Math.floor(r.score / 10));
      buckets[idx]++;
    });
    return buckets;
  }, [results]);

  // trend: average by day (mock) - group by submittedAt
  const trend = useMemo(() => {
    const map = {};
    results.forEach((r) => {
      map[r.submittedAt] = map[r.submittedAt] || [];
      map[r.submittedAt].push(r.score);
    });
    const rows = Object.keys(map)
      .sort()
      .map((date) => ({
        date,
        avg:
          Math.round(
            (map[date].reduce((s, x) => s + x, 0) / map[date].length) * 10
          ) / 10,
      }));
    return rows;
  }, [results]);

  // export csv
  function exportCSV() {
    const headers = ["id", "name", "score", "submittedAt"];
    const lines = [
      headers.join(","),
      ...results.map((r) => `${r.id},"${r.name}",${r.score},${r.submittedAt}`),
    ];
    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "exam-results.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  // print
  function handlePrint() {
    window.print();
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Thống kê kết quả</h1>
          <p className="text-sm text-gray-500">
            Xem báo cáo điểm, biểu đồ và xuất file
          </p>
        </div>

        <div className="flex gap-2 items-center">
          <button
            onClick={exportCSV}
            className="px-3 py-2 bg-white border rounded shadow-sm text-sm"
          >
            Xuất CSV
          </button>
          <button
            onClick={handlePrint}
            className="px-3 py-2 bg-indigo-600 text-white rounded text-sm"
          >
            In / Xuất PDF
          </button>
        </div>
      </header>

      {/* summary cards */}
      <section className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-white dark:bg-slate-800 border rounded-lg">
          <div className="text-sm text-gray-500">Đã thi</div>
          <div className="text-2xl font-bold">{stats.taken}</div>
        </div>
        <div className="p-4 bg-white dark:bg-slate-800 border rounded-lg">
          <div className="text-sm text-gray-500">Điểm trung bình</div>
          <div className="text-2xl font-bold">{stats.avg}</div>
        </div>
        <div className="p-4 bg-white dark:bg-slate-800 border rounded-lg">
          <div className="text-sm text-gray-500">Cao nhất</div>
          <div className="text-2xl font-bold">{stats.max}</div>
        </div>
        <div className="p-4 bg-white dark:bg-slate-800 border rounded-lg">
          <div className="text-sm text-gray-500">Thấp nhất</div>
          <div className="text-2xl font-bold">{stats.min}</div>
        </div>
      </section>

      <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* charts */}
        <section className="lg:col-span-2 space-y-4">
          <div className="bg-white dark:bg-slate-800 border rounded-lg p-4">
            <h3 className="font-medium mb-2">Phân bố điểm</h3>
            <div className="w-full h-40 flex items-end gap-2">
              {distribution.map((c, i) => {
                const maxCount = Math.max(...distribution);
                const h = maxCount === 0 ? 0 : (c / maxCount) * 100;
                return (
                  <div key={i} className="flex-1 flex items-end justify-center">
                    <div
                      className="w-8 bg-indigo-600 rounded-t"
                      style={{ height: `${h}%` }}
                    />
                    <div className="text-xs mt-1 text-center">
                      {i * 10}
                      {i === 10 ? "+" : ""}
                    </div>
                    <div className="text-xs text-gray-500">{c}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 border rounded-lg p-4">
            <h3 className="font-medium mb-2">Xu hướng điểm theo ngày</h3>
            <div className="w-full h-40">
              <svg viewBox="0 0 300 80" className="w-full h-full">
                {/* axes */}
                <line x1="20" y1="10" x2="20" y2="70" stroke="#e5e7eb" />
                <line x1="20" y1="70" x2="290" y2="70" stroke="#e5e7eb" />

                {/* polyline */}
                {trend.length > 1 &&
                  (() => {
                    const xs = trend.map(
                      (t, idx) => 20 + idx * (270 / (trend.length - 1))
                    );
                    const maxY = 100; // score
                    const points = trend
                      .map((t, idx) => {
                        const x = xs[idx];
                        const y = 70 - (t.avg / maxY) * 60;
                        return `${x},${y}`;
                      })
                      .join(" ");
                    return (
                      <>
                        <polyline
                          points={points}
                          fill="none"
                          stroke="#4f46e5"
                          strokeWidth="2"
                        />
                        {trend.map((t, idx) => {
                          const x = xs[idx];
                          const y = 70 - (t.avg / 100) * 60;
                          return (
                            <circle
                              key={t.date}
                              cx={x}
                              cy={y}
                              r="2.5"
                              fill="#4f46e5"
                            />
                          );
                        })}
                      </>
                    );
                  })()}

                {/* x labels */}
                {trend.map((t, idx) => {
                  const x = 20 + idx * (270 / Math.max(1, trend.length - 1));
                  return (
                    <text
                      key={t.date}
                      x={x}
                      y={78}
                      fontSize="8"
                      fill="#6b7280"
                      textAnchor="middle"
                    >
                      {t.date.slice(5)}
                    </text>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* table */}
          <div className="bg-white dark:bg-slate-800 border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium">Danh sách kết quả</h3>
              <div className="flex items-center gap-2">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm kiếm"
                  className="border rounded px-3 py-1 text-sm"
                />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="border rounded px-2 py-1 text-sm"
                >
                  <option value="all">Tất cả</option>
                  <option value="pass">Đậu (=50)</option>
                  <option value="fail">Rớt (&lt;50)</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="text-left text-gray-500">
                  <tr>
                    <th className="pb-2">#</th>
                    <th className="pb-2">Họ tên</th>
                    <th className="pb-2">Ngày</th>
                    <th className="pb-2">Điểm</th>
                    <th className="pb-2">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => (
                    <tr key={r.id} className="border-t">
                      <td className="py-2">{r.id}</td>
                      <td className="py-2">{r.name}</td>
                      <td className="py-2">{r.submittedAt}</td>
                      <td className="py-2 font-bold">{r.score}</td>
                      <td className="py-2">
                        {r.score >= 50 ? (
                          <span className="text-green-600">Đậu</span>
                        ) : (
                          <span className="text-red-600">Rớt</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* right column: quick stats + filters */}
        <aside className="space-y-4">
          <div className="bg-white dark:bg-slate-800 border rounded-lg p-4">
            <h4 className="font-medium mb-2">Bộ lọc nhanh</h4>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setFilter("all")}
                className="px-3 py-2 border rounded text-sm"
              >
                Tất cả
              </button>
              <button
                onClick={() => setFilter("pass")}
                className="px-3 py-2 border rounded text-sm"
              >
                Đậu
              </button>
              <button
                onClick={() => setFilter("fail")}
                className="px-3 py-2 border rounded text-sm"
              >
                Rớt
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 border rounded-lg p-4">
            <h4 className="font-medium mb-2">Xếp hạng nhanh</h4>
            <ol className="list-decimal pl-5 text-sm">
              {results
                .slice()
                .sort((a, b) => b.score - a.score)
                .slice(0, 5)
                .map((r) => (
                  <li key={r.id}>
                    {r.name} — {r.score}
                  </li>
                ))}
            </ol>
          </div>
        </aside>
      </main>
    </div>
  );
}
