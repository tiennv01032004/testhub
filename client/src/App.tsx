import { Route, Routes, BrowserRouter } from "react-router-dom";
import "./App.css";
import Login from "./pages/login";
import Register from "./pages/register";
import Home from "./pages/home";
import OTP from "./pages/otp";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import { useEffect, useRef, useState } from "react";
import { authServices } from "./services/authServices";
import AuthGuard from "./guards/AuthGuard";
import Profile from "./pages/Profile";
import TakeExam from "./pages/TakeExam";
import Loading from "./components/Loading";
import NotFound from "./pages/NotFound";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const hasFetched = useRef(false);

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      authServices
        .decodedToken()
        .then(() => {
          setIsAuthenticated(true);
        })
        .catch(() => {
          setIsAuthenticated(false);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, []);

  if (isLoading) {
    return <Loading />; // chờ kiểm tra token xong mới render routes
  }

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login></Login>}></Route>
          <Route path="/login" element={<Login></Login>}></Route>
          <Route path="/register" element={<Register></Register>}></Route>

          <Route path="/otp" element={<OTP></OTP>}></Route>
          <Route
            path="/forgot-password"
            element={<ForgotPassword></ForgotPassword>}
          ></Route>
          <Route
            path="/reset-password"
            element={<ResetPassword></ResetPassword>}
          ></Route>
          <Route path="/404" element={<NotFound></NotFound>}></Route>

          <Route
            element={<AuthGuard isAuthenticated={isAuthenticated}></AuthGuard>}
          >
            <Route path="/take-exam/:id" element={<TakeExam></TakeExam>} />
            <Route path="/home/*" element={<Home></Home>}></Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
