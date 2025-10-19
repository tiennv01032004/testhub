import api from "./api";

export const examServices = {
  getExams: () => api.get("/exams"),
  createExam: (data: unknown) => api.post("/exams", data),
  getExamByCreatedBy: (id: string) => api.get(`/exams/created-by/${id}`),
  getExam: (id: string | undefined) => api.get(`/exams/${id}`),
  updateExam: (data: unknown, id: string) => api.put(`/exams/${id}`, data),
  deleteExam: (id: string) => api.delete(`/exams/${id}`),
};
