import React from "react";
import { NavLink } from "react-router-dom";
import Header from "./Header";
import brandLogo from "../assets/brand-logo.png";

const navItems = [
  { key: "dashboard", label: "Home", to: "/dashboard", icon: "bi-grid-1x2-fill" },
  { key: "matrix", label: "Create Matrix", to: "/matrix-builder", icon: "bi-intersect" },
  { key: "history", label: "History", to: "/history", icon: "bi-clock-history" },
  { key: "reports", label: "Reports", to: "/reports", icon: "bi-file-earmark-bar-graph" },
];

export default function DashboardLayout({ active, children }) {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

  return (
    <div className="app-shell">
      <Header
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
      />
      <div className={`app-main ${isSidebarOpen ? "" : "is-sidebar-hidden"}`}>
        {isSidebarOpen && (
          <aside className="app-sidebar">
          <div className="app-sidebar-brand">
            <img
              className="app-logo"
              src={brandLogo}
              alt="MatrixHub logo"
              style={{ width: 44, height: 44, objectFit: "contain" }}
            />
          </div>

          <nav className="app-nav">
            {navItems.map((item) => (
              <NavLink
                key={item.key}
                to={item.to}
                className={({ isActive }) =>
                  "app-nav-item" +
                  ((isActive && item.key !== "matrix") || active === item.key ? " is-active" : "")
                }
              >
                <i className={`bi ${item.icon}`} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="app-sidebar-footer">
            <button
              type="button"
              className="app-new-analysis"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              <span>+ New Analysis</span>
            </button>
          </div>
          </aside>
        )}

        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}

