
"use client";

import type { ReactNode } from "react";
import React, { createContext, useState, useEffect, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { User, Role } from "@/types";
import { updateUser as updateMockUser } from "@/lib/users";


interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  updateUser: (user: User) => Promise<void>;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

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
    (loggedInUser: User) => {
      setUser(loggedInUser);
      localStorage.setItem("user", JSON.stringify(loggedInUser));
      router.push("/dashboard");
    },
    [router]
  );

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("user");
    router.push("/");
  }, [router]);
  
  const updateUser = useCallback(async (updatedUserData: User) => {
      const updatedUser = await updateMockUser(updatedUserData);
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
  }, []);

  useEffect(() => {
    if (loading) return;

    const publicPages = ['/', '/register'];
    const isPublicPage = publicPages.includes(pathname);

    if (!user && !isPublicPage) {
      router.push('/');
    }

    if (user && isPublicPage) {
      router.push('/dashboard');
    }
  }, [user, loading, pathname, router]);

  const value = { user, login, logout, updateUser, loading };
  
  const publicPages = ['/', '/register'];
  const isPublicPage = publicPages.includes(pathname);
  if (loading && !isPublicPage) {
      return (
          <div className="flex h-screen w-full items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
      );
  }


  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
