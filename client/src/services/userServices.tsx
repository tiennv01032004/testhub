import api from "./api";

export const userServices = {
  getUser: () => api.get("/users"),
  updateUser: (data: unknown, id: string) => api.put(`/users/${id}`, data),
  getOneUser: (id: string) => api.get(`/users/${id}`),
};
