import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000/api", // Thay đổi URL cơ sở nếu cần
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Nếu bạn cần gửi cookie cùng với yêu cầu
});

export default api;
