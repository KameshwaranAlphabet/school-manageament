
"use client";

import type { ReactNode } from "react";
import React, { createContext, useState, useEffect, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { User, Role } from "@/types";
import { updateUser as updateMockUser, getUsers } from "@/lib/users";


interface AuthContextType {
  user: User | null;
  login: (role: Role) => void;
  logout: () => void;
  updateUser: (user: User) => Promise<void>;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

const MOCK_USER_IDS: Record<Role, string> = {
  admin: "user-admin-01",
  staff: "user-staff-01",
  student: "user-student-01",
  parent: "user-parent-01",
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let isMounted = true;
    const checkUser = async () => {
        try {
            const storedUser = localStorage.getItem("user");
            if (storedUser) {
                if(isMounted) setUser(JSON.parse(storedUser));
            }
        } catch (error) {
            console.error("Failed to parse user from localStorage", error);
            localStorage.removeItem("user");
        } finally {
            if(isMounted) setLoading(false);
        }
    }
    checkUser();
    return () => { isMounted = false; }
  }, []);

  const login = useCallback(
    async (role: Role) => {
      const allUsers = await getUsers();
      const mockUser = allUsers.find(u => u.id === MOCK_USER_IDS[role]);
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
  
  const isPublicPage = pathname === '/';
  if (loading && !isPublicPage) {
      return (
          <div className="flex h-screen w-full items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
      );
  }


  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
