"use client";

import type { ReactNode } from "react";
import React, { createContext, useState, useEffect, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { User, Role } from "@/types";
import { updateUser as updateMockUser } from "@/lib/users";


interface AuthContextType {
  user: User | null;
  login: (role: Role) => void;
  logout: () => void;
  updateUser: (user: User) => Promise<void>;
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
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem("user");
    } finally {
      setLoading(false);
    }
  }, []);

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
  
  const updateUser = useCallback(async (updatedUserData: User) => {
      // In a real app, this would be an API call.
      // Here we simulate it and update our mock data and localStorage.
      const updatedUser = await updateMockUser(updatedUserData);
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
  }, []);

  useEffect(() => {
    if (loading) return;

    const isPublicPage = pathname === '/';

    if (!user && !isPublicPage) {
      router.push('/');
    }

    if (user && isPublicPage) {
      router.push('/dashboard');
    }
  }, [user, loading, pathname, router]);

  const value = { user, login, logout, updateUser, loading };

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const isPublicPage = pathname === '/';
  if ((!user && !isPublicPage) || (user && isPublicPage)) {
    return (
       <div className="flex h-screen w-full items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
