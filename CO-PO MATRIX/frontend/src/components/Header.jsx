import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import brandLogo from "../assets/brand-logo.png";
import { useAuth } from "../context/AuthContext";

const getInitials = (name) => {
  if (!name) return "";
  const words = name.trim().split(" ").filter(Boolean);
  const first = words[0]?.charAt(0).toUpperCase() || "";
  const second = words[1]?.charAt(0).toUpperCase() || "";
  return first + second;
};

export default function Header({ isSidebarOpen, onToggleSidebar }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const initials = useMemo(() => getInitials(user?.name), [user?.name]);

  const handleLogout = () => {
    logout();
    localStorage.removeItem("selectedMatrix");
    navigate("/login");
  };

  return (
    <header className="app-topbar">
      <div className="app-topbar-inner">
        <div className="app-topbar-left">
          <button
            className="app-icon-btn"
            type="button"
            title={isSidebarOpen ? "Hide sidebar" : "Show sidebar"}
            onClick={onToggleSidebar}
          >
            <i className={`bi ${isSidebarOpen ? "bi-layout-sidebar-inset" : "bi-layout-sidebar"}`} />
          </button>
        </div>

        <div className="app-topbar-actions">
          <img
            src={brandLogo}
            alt="MatrixHub logo"
            style={{ width: 34, height: 34, objectFit: "contain", marginRight: 4 }}
          />
          <button className="app-icon-btn" type="button" title="Notifications" onClick={() => { }}>
            <i className="bi bi-bell" />
          </button>
          <button className="app-icon-btn" type="button" title="Settings" onClick={() => { }}>
            <i className="bi bi-gear" />
          </button>
          <button
            className="app-icon-btn"
            type="button"
            title="Reports"
            onClick={() => navigate("/reports")}
          >
            <i className="bi bi-file-earmark-text" />
          </button>

          <div className="app-user">
            <div
              className="app-user-meta"
              style={{ cursor: "pointer" }}
              role="button"
              tabIndex={0}
              onClick={() => navigate("/profile")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") navigate("/profile");
              }}
            >
              <div className="app-user-name">{user?.name || "Faculty User"}</div>
              <div className="app-user-role">{user?.role || ""}</div>
            </div>
            <div className="app-avatar" title={user?.name || "User"}>
              {initials || "AM"}
            </div>

            <button className="app-icon-btn" type="button" title="Logout" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
