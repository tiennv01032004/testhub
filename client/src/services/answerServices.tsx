import api from "./api";

export const answerService = {
  index: () => api.get("/answers"),
  store: (data: unknown) => api.post("/answers", data),
};
