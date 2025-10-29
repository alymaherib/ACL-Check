import React, { createContext, useContext, useEffect, useState } from "react";
import { apiLogin, apiSignup, apiMe } from "../api/auth";
import { setToken } from "../api/http";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  async function loadMe() {
    try {
      const data = await apiMe();
      setUser(data?.user || null);
    } catch {
      setUser(null);
    } finally {
      setReady(true);
    }
  }

  useEffect(() => {
    loadMe();
  }, []);

  const login = async (email, password) => {
    const data = await apiLogin(email, password);
    if (data?.token) setToken(data.token);
    await loadMe();
    return data;
  };

  const signup = async (payload) => {
    const data = await apiSignup(payload);
    if (data?.token) setToken(data.token);
    await loadMe();
    return data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, ready, login, signup, logout, reload: loadMe }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
