import React, { useEffect, useState } from "react";
import "./style.css";
import RegisterAuthority from "./RegisterAuthority";
import AuthorityList from "./AuthorityList";
import { useNavigate } from "react-router-dom";


function Admin() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [activeSection, setActiveSection] = useState("registerAuthority");
  const navigate=useNavigate()

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleSidebar = () => {
    document.querySelector(".sidebar").classList.toggle("open");
  };

  const logout=()=>{
    sessionStorage.removeItem('token')
    navigate('/')
  }

  return (
    <div className="admin-container">
      <div className="sidebar pe-4 pb-3">
        <nav className="navbar ">
          <a href="#" className="navbar-brand mx-4 mb-3 mt-3">
            <h3  className="text-dark">Wrong Way</h3>
          </a>
          <h5 className="ms-5 py-2">Admin</h5>
          <div className="navbar-nav bg-transparent w-100">
            <a href="#" className={`nav-item nav-link ${activeSection === "registerAuthority" ? "active" : ""}`} onClick={() => setActiveSection("registerAuthority")}>
              <i className="fa fa-user-plus me-2"></i> Add Authority
            </a>
            <a href="#" className={`nav-item nav-link ${activeSection === "viewAuthority" ? "active" : ""}`} onClick={() => setActiveSection("viewAuthority")}>
              <i className="fa fa-users me-2"></i> View Authority
            </a>
            <a href="#" className={`nav-item nav-link`} onClick={logout}>
             <i class="fa-solid fa-right-from-bracket me-2"></i> Logout
            </a>
          </div>
        </nav>
      </div>
      <div className="main-content">
        <nav className="navbar navbar-expand sticky-top px-4 py-0 " style={{height:'60px'}}>
          <a href="#" className="sidebar-toggler flex-shrink-0" onClick={toggleSidebar}>
            <i className="fa fa-bars"></i>
          </a>
        </nav>
        <div className="content p-5">
          <div className="mt-5 p-5">{activeSection === "registerAuthority" && <RegisterAuthority />}</div>
          {activeSection === "viewAuthority" && <AuthorityList />}
        </div>
      </div>
      {showBackToTop && (
        <button className="back-to-top" onClick={scrollToTop}>
          &#8679;
        </button>
      )}
    </div>
  );
}

export default Admin;
