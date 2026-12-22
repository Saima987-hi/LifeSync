import { Navigate, Route, Routes } from "react-router-dom";
import "bootstrap-icons/font/bootstrap-icons.css";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Personal from "./pages/Personal";
import Module from "./pages/Module";
import Goals from "./pages/Goals";
import Health from "./pages/Health";
import Religious from "./pages/Religious";
import Academic from "./pages/Academic";
import Career from "./pages/Career";
import AIPlanner from "./pages/AIPlanner";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Auth key="in" />} />
      <Route path="/register" element={<Auth key="up" signup />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/personal" element={<Personal />} />
        {["_none"].map((m) => (
          <Route key={m} path={`/${m}`} element={<Module key={m} name={m} />} />
        ))}
        <Route path="/academic" element={<Academic />} />
        <Route path="/career" element={<Career />} />
        <Route path="/health" element={<Health />} />
        <Route path="/religious" element={<Religious />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/ai" element={<AIPlanner />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
