import { Navigate, Route, Routes } from "react-router-dom";
import "bootstrap-icons/font/bootstrap-icons.css";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Personal from "./pages/Personal";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Auth key="in" />} />
      <Route path="/register" element={<Auth key="up" signup />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/personal" element={<Personal />} />
        <Route path="/soon" element={<p>This module is coming in the next step.</p>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
