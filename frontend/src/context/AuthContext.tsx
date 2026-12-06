
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { AuthContextType, AuthUser } from "@/types/auth";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "upkaranhub_user";

// Demo session duration: 7 days
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

type StoredSession = {
  user: AuthUser;
  expiresAt: number;
};

type AuthProviderProps = {
  children: ReactNode;
};

function isValidUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== "object") {
    return false;
  }

  const user = value as Record<string, unknown>;

  return (
    typeof user.id === "string" &&
    typeof user.name === "string" &&
    typeof user.email === "string" &&
    (user.role === "student" || user.role === "manager")
  );
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore saved session
  useEffect(() => {
    try {
      const storedData = localStorage.getItem(STORAGE_KEY);

      if (!storedData) return;

      const session: unknown = JSON.parse(storedData);

      if (!session || typeof session !== "object") {
        localStorage.removeItem(STORAGE_KEY);
        return;
      }

      const savedSession = session as Partial<StoredSession>;

      if (
        !isValidUser(savedSession.user) ||
        typeof savedSession.expiresAt !== "number" ||
        savedSession.expiresAt <= Date.now()
      ) {
        localStorage.removeItem(STORAGE_KEY);
        return;
      }

      setUser(savedSession.user);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Login
  const login = (userData: AuthUser) => {
    const session: StoredSession = {
      user: userData,
      expiresAt: Date.now() + SESSION_DURATION,
    };

    setUser(userData);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      console.error("Unable to save the demo session.");
    }
  };

  // Logout
  const logout = () => {
    setUser(null);

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      console.error("Unable to clear the saved demo session.");
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
}
