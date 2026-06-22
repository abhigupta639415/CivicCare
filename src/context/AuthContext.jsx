import { createContext, useContext, useState, useEffect } from "react";
import { loginApi, signupApi } from "../api/mockApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("civiccare_user");
    if (stored) setUser(JSON.parse(stored));
    setLoading(false);
  }, []);

  async function login(email, password) {
    const u = await loginApi(email, password);
    setUser(u);
    localStorage.setItem("civiccare_user", JSON.stringify(u));
    return u;
  }

  async function signup(data) {
    const u = await signupApi(data);
    setUser(u);
    localStorage.setItem("civiccare_user", JSON.stringify(u));
    return u;
  }

  function logout() {
    setUser(null);
    localStorage.removeItem("civiccare_user");
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
