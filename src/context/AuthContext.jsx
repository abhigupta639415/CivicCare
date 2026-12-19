import { createContext, useContext, useState, useEffect } from "react";
import { loginApi, signupApi } from "../api";
import { normalizeUser } from "../utils/roles";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("civiccare_user");
    if (stored) {
      try {
        setUser(normalizeUser(JSON.parse(stored)));
      } catch {
        localStorage.removeItem("civiccare_user");
      }
    }
    setLoading(false);
  }, []);

  async function login(email, password) {
    const res = await loginApi(email, password);
    const u = normalizeUser(res.user || res);
    if (res.token) localStorage.setItem("civiccare_token", res.token);
    setUser(u);
    localStorage.setItem("civiccare_user", JSON.stringify(u));
    return u;
  }

  async function signup(data) {
    const res = await signupApi(data);
    const u = normalizeUser(res.user || res);
    if (res.token) localStorage.setItem("civiccare_token", res.token);
    setUser(u);
    localStorage.setItem("civiccare_user", JSON.stringify(u));
    return u;
  }

  function logout() {
    setUser(null);
    localStorage.removeItem("civiccare_user");
    localStorage.removeItem("civiccare_token");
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
