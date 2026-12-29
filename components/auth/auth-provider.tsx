"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiFetch, getStoredAccessToken, setStoredAccessToken } from "@/lib/api";
import type { AuthUser } from "@/lib/permissions";

interface AuthResponsePayload {
  user: AuthUser;
  accessToken: string;
}

interface RegisterPayload {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const me = await apiFetch<{ user: AuthUser }>("/auth/me");
      setUser(me.data.user);
    } catch {
      try {
        const refreshed = await apiFetch<AuthResponsePayload>("/auth/refresh", {
          method: "POST",
        });
        setStoredAccessToken(refreshed.data.accessToken);
        setUser(refreshed.data.user);
      } catch {
        if (getStoredAccessToken()) {
          setStoredAccessToken(null);
        }
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      try {
        const me = await apiFetch<{ user: AuthUser }>("/auth/me");
        if (active) setUser(me.data.user);
      } catch {
        try {
          const refreshed = await apiFetch<AuthResponsePayload>("/auth/refresh", {
            method: "POST",
          });
          setStoredAccessToken(refreshed.data.accessToken);
          if (active) setUser(refreshed.data.user);
        } catch {
          if (getStoredAccessToken()) {
            setStoredAccessToken(null);
          }
          if (active) setUser(null);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload): Promise<AuthUser> => {
    const res = await apiFetch<AuthResponsePayload>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setStoredAccessToken(res.data.accessToken);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<AuthUser> => {
    const res = await apiFetch<AuthResponsePayload>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setStoredAccessToken(res.data.accessToken);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await apiFetch<null>("/auth/logout", { method: "POST" });
    } finally {
      setStoredAccessToken(null);
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
