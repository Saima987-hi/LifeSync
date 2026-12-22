import { createContext, useEffect, useState } from "react";
import { getMe, loginUser, registerUser } from "../services/authService";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(sessionStorage.getItem("token")));

  useEffect(() => {
    if (!sessionStorage.getItem("token")) return;
    getMe()
      .then((data) => setUser(data.user))
      .catch((error) => {
        if (error.response?.status === 401) sessionStorage.removeItem("token");
      })
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (data) => {
    sessionStorage.setItem("token", data.token);
    setUser(data.user);
  };
  const login = async (form) => saveSession(await loginUser(form));
  const register = (form) => registerUser(form);
  const logout = () => {
    sessionStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}