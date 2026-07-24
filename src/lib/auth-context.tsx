"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { api, ApiError, setToken } from "./api";
import type { User } from "./types";

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  company_name?: string;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * ログイン状態をアプリ全体に配布するプロバイダー。
 *
 * マウント時に`/auth/me`を呼んでlocalStorageのトークンが有効かを確認し、
 * 各ページはuseAuth()経由でuser/isLoadingを参照するだけでよい設計にしている。
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /** ログイン中ユーザー情報をサーバーから再取得する（プロフィール更新後などに使用）。 */
  const refreshUser = useCallback(async () => {
    try {
      const response = await api.get<{ data: User }>("/auth/me");
      setUser(response.data);
    } catch {
      setUser(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    api
      .get<{ data: User }>("/auth/me")
      .then((response) => setUser(response.data))
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.post<{ user: User; token: string }>("/auth/login", {
      email,
      password,
    });
    setToken(response.token);
    setUser(response.user);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const response = await api.post<{ user: User; token: string }>(
      "/auth/register",
      payload,
    );
    setToken(response.token);
    setUser(response.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
    } finally {
      setToken(null);
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
