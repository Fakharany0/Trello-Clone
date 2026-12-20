/*
 * Authentication context.
 * Stores the currently logged-in user and provides the login and logout
 * functions to any component, so we don't pass user data through props.
 */

import { useEffect, useState } from "react";
import { clearToken, getMe, getToken, setToken } from "../services/api";
import { AuthContext } from "./authContextValue";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    async function loadUser() {
      if (!getToken()) {
        setLoading(false);
        return;
      }

      try {
        const data = await getMe();
        setUser(data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  useEffect(() => {
    const handleLogout = () => {
      setUser(null);
      setSessionExpired(true);
    };
    window.addEventListener("auth:logout", handleLogout);
    return () => window.removeEventListener("auth:logout", handleLogout);
  }, []);

  function login(token, userData) {
    setSessionExpired(false);
    setToken(token);
    setUser(userData);
  }

  function logout() {
    clearToken();
    setUser(null);
  }

  function updateUser(userData) {
    setUser(userData);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, sessionExpired, login, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}