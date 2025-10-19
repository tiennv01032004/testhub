import api from "./api";

export const questionServices = {
  getQuestions: () => api.get("/questions"),
  getQuestionById: (id: number) => api.get(`/questions/${id}`),
  createQuestion: (data: unknown) => api.post("/questions", data),
  updateQuestion: (data: unknown, id: number) =>
    api.put(`/questions/${id}`, data),
  deleteQuestion: (id: number) => api.delete(`/questions/${id}`),
  getQuestionByCreatedBy: (id: string) =>
    api.get(`/questions/created-by/${id}`),
};
