import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<h2 className="p-4">Login page</h2>} />
      <Route path="/" element={<ProtectedRoute><h2 className="p-4">Dashboard</h2></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}