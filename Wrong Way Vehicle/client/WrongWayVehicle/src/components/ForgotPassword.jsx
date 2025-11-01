import React, { useState, useRef } from "react";
import { toast, ToastContainer } from "react-toastify";
import { resetPassword, sendOtp } from "../api/api";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState(Array(4).fill(""));
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const otpInputs = useRef([]);
  const navigate = useNavigate();

  const handleGetOtp = (e) => {
    e.preventDefault();
    sendOtp({ email: email }).then((res) => {
      setOtpSent(true);
      toast.success("OTP sent successfully");
    });
  };

  const handleOtpChange = (e, index) => {
    const { value } = e.target;
    if (!/^[0-9]*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (value && index < otp.length - 1) {
      otpInputs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputs.current[index - 1].focus();
    }
  };

  const handleResetPassword = () => {
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    const otpString = otp.join("");
    resetPassword({ email, otp: otpString, new_password: newPassword })
      .then(() => {
        toast.success("Password reset successful! Redirecting...");
        navigate("/");
      })
      .catch((err) => {
        toast.error(err.response?.data?.error || "Failed to reset password");
      });
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100"style={{ background: "linear-gradient(to right, #FFEDBC, #ED4264)", minHeight: "100vh", fontFamily: "Poppins, sans-serif",}}>
      <ToastContainer />
      <motion.div initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="card shadow-lg p-5 rounded-4 border-0"
        style={{ width: "400px", backgroundColor: "#ffffff", borderRadius: "12px", boxShadow: "0px 10px 30px rgba(0, 0, 0, 0.1)",}}>
        <h2 className="text-center text-dark fw-bold"style={{ fontSize: "24px" }}>
          Forgot Password
        </h2>
        <p className="text-center text-secondary" style={{ fontSize: "14px" }}>
          Enter your email to receive an OTP
        </p>
        {!otpSent ? (
          <>
            <div className="mb-3 text-start">
              <label className="form-label fw-semibold" style={{ fontSize: "14px", color: "#333" }} >
                Email Address
              </label>
              <input type="email" className="form-control border-0 shadow-sm p-2" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ borderRadius: "8px", backgroundColor: "#f8f9fa" }}/>
            </div>
            <button className="btn w-100 fw-bold py-2" style={{ backgroundColor: "#ED4264", color: "#fff", borderRadius: "8px", fontSize: "16px", }} onClick={handleGetOtp} disabled={loading}>
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </>
        ) : (
          <>
            <label className="form-label fw-semibold" style={{ fontSize: "14px", color: "#333" }} >
              Enter OTP
            </label>
            <div className="d-flex justify-content-center mb-3">
              {otp.map((digit, index) => (
                <input key={index} type="text" className="form-control text-center mx-1 border-0 shadow-sm"
                  style={{ width: "50px",borderRadius: "8px", backgroundColor: "#f8f9fa", }} maxLength="1" value={digit}
                  onChange={(e) => handleOtpChange(e, index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  ref={(el) => (otpInputs.current[index] = el)}/>
              ))}
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold" style={{ fontSize: "14px", color: "#333" }}>
                New Password
              </label>
              <input type="password" className="form-control border-0 shadow-sm p-2" placeholder="New Password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={{ borderRadius: "8px", backgroundColor: "#f8f9fa" }}/>
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold" style={{ fontSize: "14px", color: "#333" }}>
                Confirm Password
              </label>
              <input type="password" className="form-control border-0 shadow-sm p-2" placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={{ borderRadius: "8px", backgroundColor: "#f8f9fa" }}/>
            </div>

            <button className="btn w-100 fw-bold py-2" style={{ backgroundColor: "#ED4264", color: "#fff", borderRadius: "8px", fontSize: "16px", }} onClick={handleResetPassword}>
              Reset Password
            </button>
          </>
        )}
        <p className="text-center mt-3">
          <a href="/" className="text-decoration-none fw-semibold " style={{ color: "#ED4264", fontSize: "14px" }}>
            Back to Login
          </a>
        </p>
      </motion.div>
    </div>
  );
}

export default ForgotPassword;
