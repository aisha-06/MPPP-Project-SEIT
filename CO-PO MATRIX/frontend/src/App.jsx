import React from "react";
import { Route, Routes } from "react-router-dom";
import "bootstrap-icons/font/bootstrap-icons.css";
import ProtectedRoute from "./components/ProtectedRoute";
import AboutUs from "./pages/AboutUs";
import Dashboard from "./pages/Dashboard";
import Export from "./pages/Export";
import ForgotPassword from "./pages/ForgotPassword";
import History from "./pages/History";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import MatrixBuilder from "./pages/MatrixBuilder";
import Profile from "./pages/Profile";
import Signup from "./pages/Signup";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";

const protectedPage = (element) => <ProtectedRoute>{element}</ProtectedRoute>;

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/about" element={<AboutUs />} />
      <Route path="/profile" element={protectedPage(<Profile />)} />
      <Route path="/dashboard" element={protectedPage(<Dashboard />)} />
      <Route path="/history" element={protectedPage(<History />)} />
      <Route path="/reports" element={protectedPage(<Export />)} />
      <Route path="/export" element={protectedPage(<Export />)} />
      <Route path="/notifications" element={protectedPage(<Notifications />)} />
      <Route path="/settings" element={protectedPage(<Settings />)} />
      <Route path="/matrix-builder" element={protectedPage(<MatrixBuilder />)} />
      <Route path="/matrix" element={protectedPage(<MatrixBuilder />)} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
    </Routes>
  );
}

export default App;
