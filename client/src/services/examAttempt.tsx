import api from "./api";

export const examAttemptService = {
  create: (data: unknown) => api.post("/exam_attempt", data),
  show: (id: string) => api.get(`/exam_attempt/${id}`),
  check: (data) =>
    api.get(
      `/exam_attempt/check?user_id=${data.user_id}&exam_id=${data.exam_id}`
    ),
  update: (data: unknown, id: string) => api.put(`/exam_attempt/${id}`, data),
  getAttemptsByUser: (id: string) => api.get(`/exam_attempt/userid/${id}`),
  getAttemptsByExam: (id: string | undefined) =>
    api.get(`/exam_attempt/examid/${id}`),
};
