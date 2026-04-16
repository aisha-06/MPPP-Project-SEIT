import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const getInitials = (name) => {
  if (!name) return "";
  const words = name.trim().split(" ").filter(Boolean);
  const first = words[0]?.charAt(0).toUpperCase() || "";
  const second = words[1]?.charAt(0).toUpperCase() || "";
  return first + second;
};

export default function Header() {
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
      <div className="app-topbar-inner" style={{ justifyContent: "flex-end" }}>
        <div className="app-topbar-actions">
          <button className="app-icon-btn" type="button" title="Notifications" onClick={() => navigate("/notifications")}>
            <i className="bi bi-bell" />
          </button>
          <button className="app-icon-btn" type="button" title="Settings" onClick={() => navigate("/settings")}>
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
              onClick={() => navigate("/settings")}
            >
              <div className="app-user-name">{user?.name || "Faculty User"}</div>
              <div className="app-user-role">{user?.role || "Faculty"}</div>
            </div>
            <div className="app-avatar" title={user?.name || "User"}>
              {initials || "AM"}
            </div>

            <button className="app-icon-btn " type="button" title="Logout" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right text-danger" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
