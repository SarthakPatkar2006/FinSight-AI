import { createContext, useContext, useEffect, useState } from "react";
import { api, setAccessToken } from "../api/client";

const AuthContext = createContext(null);
const errorMessage = (error) => error.response?.data?.message ?? "Something went wrong. Please try again.";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      try {
        const refreshed = await api.post("/auth/refresh");
        setAccessToken(refreshed.data.accessToken);
        const currentUser = await api.get("/auth/me");
        setUser(currentUser.data.user);
      } catch {
        setAccessToken(null);
      } finally {
        setIsLoading(false);
      }
    }
    restoreSession();
  }, []);

  async function authenticate(endpoint, payload) {
    try {
      const response = await api.post(endpoint, payload);
      setAccessToken(response.data.accessToken);
      setUser(response.data.user);
    } catch (error) {
      throw new Error(errorMessage(error));
    }
  }

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      register: (values) => authenticate("/auth/register", values),
      login: (values) => authenticate("/auth/login", values),
      logout: async () => {
        try { await api.post("/auth/logout"); } finally { setAccessToken(null); setUser(null); }
      },
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider.");
  return value;
}
