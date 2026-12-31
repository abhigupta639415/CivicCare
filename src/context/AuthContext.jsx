import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { loginApi, signupApi, getMeApi, USE_MOCK } from "../api";
import { normalizeUser } from "../utils/roles";

const AuthContext = createContext(null);

const USER_KEY = "civiccare_user";
const TOKEN_KEY = "civiccare_token";

function readStoredUser() {
  try {
    const stored = localStorage.getItem(USER_KEY);
    return stored ? normalizeUser(JSON.parse(stored)) : null;
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

function forget() {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

export function AuthProvider({ children }) {
  // Known users see their page at once. The server confirms who they are in the background, because
  // it can take most of a minute to answer when it has been asleep.
  const [user, setUser] = useState(readStoredUser);

  const remember = useCallback((next, token) => {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(next));
    setUser(next);
    return next;
  }, []);

  useEffect(() => {
    let active = true;
    // The API client sends this when the server answers 401, which is the only reason to sign
    // someone out. Being offline is not: reports are queued on the phone and sent later.
    const handleUnauthorized = () => setUser(null);
    window.addEventListener("civiccare:unauthorized", handleUnauthorized);

    if (!USE_MOCK) {
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) {
        getMeApi()
          // By now the person may have logged out or opened the demo
          .then((fresh) => active && localStorage.getItem(TOKEN_KEY) === token && remember(normalizeUser(fresh)))
          .catch(() => {});
      } else {
        forget();
        setUser(null);
      }
    }

    return () => {
      active = false;
      window.removeEventListener("civiccare:unauthorized", handleUnauthorized);
    };
  }, [remember]);

  const value = useMemo(
    () => ({
      user,
      // `welcome` runs once the server has said yes and before the next page opens
      login: async (details, welcome) => {
        const res = await loginApi(details);
        await welcome?.();
        return remember(normalizeUser(res.user || res), res.token);
      },
      signup: async (data, welcome) => {
        const res = await signupApi(data);
        await welcome?.();
        return remember(normalizeUser(res.user || res), res.token);
      },
      logout: () => {
        forget();
        setUser(null);
      },
    }),
    [user, remember]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
