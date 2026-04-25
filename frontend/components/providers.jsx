"use client";

import { createContext, startTransition, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/services/api";

const AuthContext = createContext(null);
const ThemeContext = createContext(null);

export function AppProviders({ children }) {
  return (
    <ThemeProvider>
      <AuthProvider>{children}</AuthProvider>
    </ThemeProvider>
  );
}

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const stored = localStorage.getItem("pf_theme") || "light";
    setTheme(stored);
    document.documentElement.classList.toggle("dark", stored === "dark");
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("pf_theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedToken = localStorage.getItem("pf_token");
    const storedUser = localStorage.getItem("pf_user");

    if (storedToken) setToken(storedToken);
    if (storedUser) setUser(JSON.parse(storedUser));
    setLoading(false);
  }, []);

  const refreshProfile = async (overrideToken) => {
    const activeToken = overrideToken || token;
    if (!activeToken) return null;

    const data = await api.get("/auth/me", activeToken);
    setUser(data.user);
    localStorage.setItem("pf_user", JSON.stringify(data.user));
    return data.user;
  };

  const login = async (payload) => {
    const data = await api.post("/auth/login", payload);
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem("pf_token", data.token);
    localStorage.setItem("pf_user", JSON.stringify(data.user));
    startTransition(() => {
      router.replace("/dashboard");
    });
    return data;
  };

  const register = async (payload) => {
    const data = await api.post("/auth/register", payload);
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem("pf_token", data.token);
    localStorage.setItem("pf_user", JSON.stringify(data.user));
    startTransition(() => {
      router.replace("/dashboard");
    });
    return data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("pf_token");
    localStorage.removeItem("pf_user");
    startTransition(() => {
      router.replace("/login");
    });
  };

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      login,
      register,
      logout,
      refreshProfile,
      setUser,
    }),
    [token, user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AppProviders");
  return context;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside AppProviders");
  return context;
}
