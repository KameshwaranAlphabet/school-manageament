"use client";

import type { ReactNode } from "react";
import React, { createContext, useState, useEffect, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { User, Role } from "@/types";

interface AuthContextType {
  user: User | null;
  login: (role: Role) => void;
  logout: () => void;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

const MOCK_USERS: Record<Role, User> = {
  admin: {
    id: "user-admin-01",
    name: "Admin User",
    email: "admin@alphabetschool.edu",
    role: "admin",
    avatarUrl: "https://i.pravatar.cc/150?u=admin",
  },
  staff: {
    id: "user-staff-01",
    name: "Teacher Jane",
    email: "jane.doe@alphabetschool.edu",
    role: "staff",
    avatarUrl: "https://i.pravatar.cc/150?u=staff",
  },
  student: {
    id: "user-student-01",
    name: "Student Sam",
    email: "sam.smith@alphabetschool.edu",
    role: "student",
    avatarUrl: "https://i.pravatar.cc/150?u=student",
  },
  parent: {
    id: "user-parent-01",
    name: "Parent Pat",
    email: "pat.jones@example.com",
    role: "parent",
    avatarUrl: "https://i.pravatar.cc/150?u=parent",
  },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsedUser: User = JSON.parse(storedUser);
        setUser(parsedUser);
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem("user");
    } finally {
      setLoading(false);
    }
  }, []);

  const publicPages = ['/'];
  const isPublicPage = publicPages.includes(pathname);

  useEffect(() => {
    if (loading) return;

    if (!user && !isPublicPage) {
      router.push("/");
    } else if (user && isPublicPage) {
      router.push("/dashboard");
    }
  }, [user, loading, isPublicPage, pathname, router]);


  const login = useCallback(
    (role: Role) => {
      const mockUser = MOCK_USERS[role];
      if (mockUser) {
        setUser(mockUser);
        localStorage.setItem("user", JSON.stringify(mockUser));
        router.push("/dashboard");
      }
    },
    [router]
  );

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("user");
    router.push("/");
  }, [router]);

  const value = { user, login, logout, loading };
  
  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  // If we are on a protected page and have no user, we show a loader until the redirect kicks in
  if (!user && !isPublicPage) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
