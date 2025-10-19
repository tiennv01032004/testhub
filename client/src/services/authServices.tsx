import api from "./api";

export const authServices = {
  register: (data: unknown) => api.post("/auth/register", data),
  verifyEmail: (data: unknown) => api.post("/auth/verify-email", data),
  verifyOtp: (data: unknown) => api.post("/auth/verify-otp", data),
  resendOtp: (data: unknown) => api.post("/auth/resend-otp", data),
  login: (data: unknown) => api.post("/auth/login", data),
  forgotPassword: (data: unknown) => api.post("/auth/forgot-password", data),
  resetPassword: (data: unknown) => api.post("/auth/reset-password", data),
  decodedToken: () => api.get("/auth/decoded-token"),
  logout: () => api.post("/auth/logout"),
  googleExchange: (data: unknown) => api.post("/auth/google-exchange", data),
  facebookExchange: (data: unknown) =>
    api.post("/auth/facebook-exchange", data),
};
