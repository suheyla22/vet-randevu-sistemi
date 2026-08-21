import { createContext, useContext, useState, type ReactNode } from "react";
import { api } from "../api/client";

interface User {
  id: string;
  fullName: string;
  email: string;
  role: "pet_owner" | "vet_admin";
  isAdmin: boolean;
}

interface AuthContextValue {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    fullName: string;
    email: string;
    password: string;
    role: "pet_owner" | "vet_admin";
    licenseNumber?: string;
  }) => Promise<{ message: string; verificationLink?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });

  function saveSession(user: User, accessToken: string, refreshToken: string) {
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    setUser(user);
  }

  async function login(email: string, password: string) {
    const { data } = await api.post("/auth/login", { email, password });
    saveSession(data.user, data.accessToken, data.refreshToken);
  }

  async function register(payload: {
    fullName: string;
    email: string;
    password: string;
    role: "pet_owner" | "vet_admin";
    licenseNumber?: string;
  }) {
    // Kayıt artık hiçbir rol için otomatik giriş yapmıyor — önce email doğrulaması
    // (veteriner için ayrıca admin onayı) gerekiyor
    const { data } = await api.post("/auth/register", payload);
    return { message: data.message as string, verificationLink: data.verificationLink as string | undefined };
  }

  function logout() {
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth, AuthProvider içinde kullanılmalı");
  return ctx;
}
