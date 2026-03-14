"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { fetchMe } from "@/lib/api";
import type { SessionUser } from "@/lib/types";

type AuthContextValue = {
  ready: boolean;
  token: string | null;
  user: SessionUser | null;
  setSession: (next: { token: string; user: SessionUser }) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    const storedToken = window.localStorage.getItem("discord-saas-token");
    const storedUser = window.localStorage.getItem("discord-saas-user");

    if (storedToken) {
      setToken(storedToken);
    }

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    setReady(true);
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }

    fetchMe(token).then((profile) => {
      if (profile) {
        setUser(profile);
        window.localStorage.setItem("discord-saas-user", JSON.stringify(profile));
      }
    });
  }, [token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ready,
      token,
      user,
      setSession: (next) => {
        setToken(next.token);
        setUser(next.user);
        window.localStorage.setItem("discord-saas-token", next.token);
        window.localStorage.setItem("discord-saas-user", JSON.stringify(next.user));
      },
      logout: () => {
        setToken(null);
        setUser(null);
        window.localStorage.removeItem("discord-saas-token");
        window.localStorage.removeItem("discord-saas-user");
      }
    }),
    [ready, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}

