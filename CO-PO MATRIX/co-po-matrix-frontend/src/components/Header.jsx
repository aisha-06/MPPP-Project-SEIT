// src/components/Header.jsx
import React, { useEffect, useState } from "react";
import { Navbar, Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    setUser(storedUser);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("selectedMatrix"); // clear opened history
    navigate("/");
  };

  const handleLogoClick = () => {
    localStorage.removeItem("selectedMatrix"); // new matrix start
    navigate("/dashboard", { replace: true });
  };

  const handleHistoryClick = () => {
    navigate("/history", { replace: true });
  };

  const getInitials = (name) => {
    if (!name) return "";
    const words = name.trim().split(" ");
    const first = words[0]?.charAt(0).toUpperCase() || "";
    const second = words[1]?.charAt(0).toUpperCase() || "";
    return first + second;
  };

  return (
    <Navbar bg="white" className="shadow-sm px-4 py-2">
      <Container fluid className="d-flex justify-content-between align-items-center">

        {/* 🔷 Logo */}
        <Navbar.Brand
          className="fw-bold text-dark"
          style={{ cursor: "pointer", fontSize: "18px" }}
          onClick={handleLogoClick}
        >
          CO–PO Mapping System
        </Navbar.Brand>

        {/* 🔷 Right Section */}
        <div className="d-flex align-items-center gap-4">

          {/* Action Icons */}
          <div className="d-flex align-items-center gap-3">
            <i
              className="bi bi-download fs-5 text-dark"
              style={{ cursor: "pointer" }}
              title="Export"
              onClick={() => navigate("/export")}
            ></i>

            <i
              className="bi bi-printer fs-5 text-dark"
              style={{ cursor: "pointer" }}
              title="Print"
              onClick={() => window.print()}
            ></i>

            <i
              className="bi bi-clock-history fs-5 text-dark"
              style={{ cursor: "pointer" }}
              title="History"
              onClick={handleHistoryClick}
            ></i>
          </div>

          {/* Divider */}
          <div style={{ width: "1px", height: "28px", background: "#ddd" }}></div>

          {/* Profile Section */}
          {user && (
            <div className="d-flex align-items-center gap-2">
              <div
                style={{
                  width: "38px",
                  height: "38px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #0d6efd, #6610f2)",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "600",
                  fontSize: "14px"
                }}
              >
                {getInitials(user.name)}
              </div>

              <div style={{ lineHeight: "1.1" }}>
                <div className="fw-semibold" style={{ fontSize: "14px" }}>
                  {user.name}
                </div>
                <div style={{ fontSize: "12px", color: "#6c757d" }}>
                  {user.role}
                </div>
              </div>
            </div>
          )}

          {/* Logout Icon */}
          <i
            className="bi bi-box-arrow-right fs-5 text-danger"
            style={{ cursor: "pointer" }}
            title="Logout"
            onClick={handleLogout}
          ></i>

        </div>
      </Container>
    </Navbar>
  );
};

export default Header;