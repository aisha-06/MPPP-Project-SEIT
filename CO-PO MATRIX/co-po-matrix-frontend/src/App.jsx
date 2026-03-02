import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import Export from "./pages/Export";
import React from "react";
import Matrix from "./components/Matrix";
import "bootstrap-icons/font/bootstrap-icons.css";
function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/history" element={<History />} />
      <Route path="/export" element={<Export />} />
      <Route path="/matrix" element={<Matrix />} />
    </Routes>
  );
}

export default App;
