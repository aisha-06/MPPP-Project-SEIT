import React, { useState } from "react";
import DashboardLayout from "../components/DashboardLayout";

export default function Notifications() {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "New Analysis Completed",
      description: "Your matrix for Software Engineering has been generated successfully.",
      time: "2 hours ago",
      read: false,
      icon: "bi-check-circle-fill",
      color: "#22c55e",
    },
    {
      id: 2,
      title: "System Update",
      description: "MatrixHub AI model has been updated to version 1.1 for better accuracy.",
      time: "1 day ago",
      read: true,
      icon: "bi-info-circle-fill",
      color: "#3b82f6",
    },
    {
      id: 3,
      title: "Export Failed",
      description: "Failed to export PDF for Computer Networks. Please try again.",
      time: "2 days ago",
      read: true,
      icon: "bi-exclamation-triangle-fill",
      color: "#ef4444",
    },
  ]);

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  return (
    <DashboardLayout active="notifications">
      <div className="app-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <div style={{ fontWeight: 950, fontSize: 18 }}>Notifications</div>
            <div className="app-page-subtitle">
              Stay updated with your matrix generation and system alerts.
            </div>
          </div>
          <button className="auth-secondary" type="button" onClick={markAllAsRead}>
            Mark all as read
          </button>
        </div>

        <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 12 }}>
          {notifications.length === 0 ? (
            <div className="app-empty-state">No notifications yet.</div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                className={`app-notification ${notif.read ? "is-read" : ""}`}
              >
                <div style={{ color: notif.color, fontSize: 20, marginTop: 2 }}>
                  <i className={`bi ${notif.icon}`} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                    <div className="app-notification-title">
                      {notif.title}
                    </div>
                    <div className="app-notification-time" style={{ fontSize: 11, fontWeight: 700 }}>
                      {notif.time}
                    </div>
                  </div>
                  <div className="app-notification-description" style={{ fontSize: 13, marginTop: 4, lineHeight: 1.5 }}>
                    {notif.description}
                  </div>
                </div>
                <button
                  className="app-notification-close"
                  onClick={() => deleteNotification(notif.id)}
                  title="Remove"
                >
                  <i className="bi bi-x-lg" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
