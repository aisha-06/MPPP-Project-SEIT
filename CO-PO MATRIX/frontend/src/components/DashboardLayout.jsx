import React from "react";
import { NavLink } from "react-router-dom";
import Header from "./Header";
import brandLogo from "../assets/brand-logo.png";

const SIDEBAR_WIDTH = 280;

const navItems = [
  { key: "dashboard", label: "Home", to: "/dashboard", icon: "bi-grid-1x2-fill" },
  { key: "matrix", label: "Create Matrix", to: "/matrix-builder", icon: "bi-intersect" },
  { key: "history", label: "History", to: "/history", icon: "bi-clock-history" },
  { key: "reports", label: "Reports", to: "/reports", icon: "bi-file-earmark-bar-graph" },
];

export default function DashboardLayout({ active, children }) {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(window.innerWidth > 992);
  const [isHovered, setIsHovered] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(window.innerWidth <= 992);

  React.useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 992;
      setIsMobile(mobile);
      if (mobile) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="app-shell" style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      {/* Overlay for mobile sidebar */}
      {isMobile && isSidebarOpen && (
        <div 
          onClick={() => setIsSidebarOpen(false)}
          style={{
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1040
          }}
        />
      )}

      {/* Sidebar */}
      <aside
        className="app-sidebar"
        style={{
          width: isMobile ? `${SIDEBAR_WIDTH}px` : isSidebarOpen ? `${SIDEBAR_WIDTH}px` : "0px",
          height: "100vh",
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          background: "var(--bg-sidebar)",
          borderRight: isMobile || isSidebarOpen ? "1px solid var(--border-color)" : "none",
          position: isMobile ? "fixed" : "relative",
          top: 0,
          left: 0,
          zIndex: 1050,
          overflow: "hidden",
          transform: isMobile ? `translateX(${isSidebarOpen ? "0" : `-${SIDEBAR_WIDTH}px`})` : "none",
          transition: isMobile ? "transform 0.3s ease" : "width 0.3s ease, border-color 0.3s ease",
          boxShadow: isMobile && isSidebarOpen ? "10px 0 30px rgba(2,6,23,0.42)" : "none",
          pointerEvents: isMobile && !isSidebarOpen ? "none" : "auto"
        }}
      >
          {/* Branding + Toggle Section */}
          <div
            className="app-sidebar-brand"
            style={{
              padding: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid var(--border-color)"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <img
                src={brandLogo}
                alt="MatrixHub logo"
                style={{ width: 30, height: 30, objectFit: "contain" }}
              />
              <span style={{ fontWeight: 900, fontSize: 16, letterSpacing: "-0.02em" }}>MatrixHub</span>
            </div>

            <button
              className="app-icon-btn"
              type="button"
              style={{ border: "none", background: "transparent", color: "var(--text-secondary)" }}
              onClick={() => setIsSidebarOpen(false)}
              title="Close sidebar"
            >
              <i className="bi bi-layout-sidebar-inset" style={{ fontSize: "1.2rem" }} />
            </button>
          </div>

          <div style={{ padding: "16px 12px" }}>
            <button
              type="button"
              className="app-new-analysis"
              style={{
                width: "100%",
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "0 14px",
                fontSize: "13px",
                height: "44px"
              }}
              onClick={() => window.location.href = "/matrix-builder"}
            >
              <i className="bi bi-plus-lg" style={{ fontSize: "16px" }} />
              <span>New Analysis</span>
            </button>
          </div>

          <nav className="app-nav" style={{ padding: "0 12px" }}>
            {navItems.map((item) => (
              <NavLink
                key={item.key}
                to={item.to}
                className={({ isActive }) =>
                  "app-nav-item" +
                  ((isActive && item.key !== "matrix") || active === item.key ? " is-active" : "")
                }
                style={{ borderRadius: "10px" }}
              >
                <i className={`bi ${item.icon}`} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
          <div style={{ flex: 1 }}></div>

          <div className="app-sidebar-footer" style={{ padding: "16px", borderTop: "1px solid var(--border-color)" }}>
            <div style={{ fontSize: "11px", color: "var(--text-secondary)", fontWeight: 700, textAlign: "center" }}>
              MatrixHub AI v1.0.0
            </div>
          </div>
        </aside>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", height: "100vh", background: "var(--bg-main)", overflow: "hidden", minWidth: 0 }}>
        <Header />

        {/* Floating Toggle if Sidebar is Hidden */}
        {!isSidebarOpen && (
          <button
            className="app-icon-btn"
            type="button"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
              position: "fixed",
              top: "14px",
              left: "14px",
              zIndex: 100,
              boxShadow: "0 10px 24px rgba(2,6,23,0.24)",
              border: "1px solid var(--border-color)",
              transition: "all 0.2s ease"
            }}
            onClick={() => setIsSidebarOpen(true)}
            title="Show sidebar"
          >
            {isHovered ? (
              <i className="bi bi-layout-sidebar" style={{ fontSize: "1.1rem" }} />
            ) : (
              <img 
                src={brandLogo} 
                alt="Logo" 
                style={{ width: 20, height: 20, objectFit: "contain" }} 
              />
            )}
          </button>
        )}

        <main className="app-content" style={{ flex: 1, overflowY: "auto", padding: "0 24px 24px" }}>
          {children}
        </main>
      </div>
    </div>
  );
}
