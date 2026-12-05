"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getLicenseState, saveLicenseState } from "@/lib/db";
import type { SafeUser } from "@/lib/userAuth";

interface AuthContextValue {
  user: SafeUser | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  refreshUser: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      const u: SafeUser | null = data?.user ?? null;
      setUser(u);

      // Automatically sync account-bound Pro subscription into client license state
      if (u && u.plan !== "free") {
        const cur = getLicenseState();
        saveLicenseState({
          ...cur,
          key: u.licenseKey || `ACCOUNT-${u.plan.toUpperCase()}`,
          plan: u.plan,
          activatedAt: Date.now(),
        });
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
