import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import { TokenLogin, usercheck } from "../api/api";
import { motion } from "framer-motion";

function Login() {
    const [loginData, setLoginData] = useState({ username: "", password: "" });
    const navigate = useNavigate();

    const handleChange = (event) => {
        const { name, value } = event.target;
        setLoginData({ ...loginData, [name]: value });
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        TokenLogin(loginData)
            .then((res) => {
                const token = res.data.token;
                const uname = loginData.username;

                usercheck({ username: uname }).then((res) => {
                    sessionStorage.setItem("username", uname);
                    sessionStorage.setItem("token", token);
                    
                    if (res.data) {
                        navigate('/admin');
                    } else {
                        navigate('/authority');
                    }
                });
            })
            .catch(() => {
                toast.error("Invalid Username or Password");
            });
    };

    return (
        <div className="d-flex justify-content-center align-items-center vh-100" style={{
            background: "linear-gradient(to right, #FFEDBC, #ED4264)",
            minHeight: "100vh",
            fontFamily: "Poppins, sans-serif"
        }}>
        <ToastContainer/>
            <motion.div initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="card shadow-lg p-5 rounded-4 border-0" style={{ width: "400px", backgroundColor: "#ffffff", borderRadius: "12px", boxShadow: "0px 10px 30px rgba(0, 0, 0, 0.1)" }}>
                <h2 className="text-center text-dark fw-bold" style={{ fontSize: "24px" }}>Wrong Way Vehicle Detection</h2>
                <p className="text-center text-secondary" style={{ fontSize: "14px" }}>Login to your account</p>
                <motion.form  onSubmit={handleSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.5 }} className="mt-4">
                    <div className="text-start">
                        <div className="mb-3">
                            <label className="form-label fw-semibold" style={{ fontSize: "14px", color: "#333" }}>Username</label>
                            <input type="text" name="username" value={loginData.username} onChange={handleChange} className="form-control border-0 shadow-sm p-2" placeholder="Enter your username" style={{ borderRadius: "8px", backgroundColor: "#f8f9fa" }}/>
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-semibold" style={{ fontSize: "14px", color: "#333" }}>Password</label>
                            <input type="password" name="password" value={loginData.password} onChange={handleChange} className="form-control border-0 shadow-sm p-2" placeholder="Enter your password" style={{ borderRadius: "8px", backgroundColor: "#f8f9fa" }}/>
                        </div>
                    </div>
                    <div className="text-end mb-3">
                        <a href="/forgotpassword" className="text-decoration-none fw-semibold" style={{ fontSize: "14px", color: "#ED4264" }}>Forgot Password?</a>
                    </div>
                    <motion.button type="submit" className="btn w-100 fw-bold py-2" style={{ backgroundColor: "#ED4264", color: "#fff", borderRadius: "8px", fontSize: "16px" }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        Login
                    </motion.button>
                </motion.form>
            </motion.div>
        </div>
    );
}

export default Login;
