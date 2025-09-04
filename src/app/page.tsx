
"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import {
  Mail,
  Lock,
  Shield,
  User,
  GraduationCap,
  HeartHandshake,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import type { User as AppUser } from "@/types";
import { getUsers } from "@/lib/users";
import { useToast } from "@/hooks/use-toast";

type Role = "admin" | "staff" | "student" | "parent";

const roleIcons: Record<Role, JSX.Element> = {
  admin: <Shield className="mr-1 h-4 w-4" />,
  staff: <User className="mr-1 h-4 w-4" />,
  student: <GraduationCap className="mr-1 h-4 w-4" />,
  parent: <HeartHandshake className="mr-1 h-4 w-4" />,
};

// This should be in an environment variable in a real app
const FIREBASE_API_KEY = "AIzaSyBlKA38S0QKvNpTMeW25hG8gV9fqw7wahY";
const FIRESTORE_URL = "https://firestore.googleapis.com/v1/projects/myalphabet-app/databases/(default)/documents/Role";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (role) {
      const mockLogin = async () => {
        try {
          const allUsers = await getUsers();
          // Find a mock user that matches the fetched role
          const mockUser = allUsers.find((u) => u.role === role);
          if (mockUser) {
            login(mockUser);
          } else {
            throw new Error(`Could not find a mock user for role: ${role}`);
          }
        } catch (err) {
          setError("Failed to process login. Please try again.");
          setLoading(false);
        }
      };
      mockLogin();
    }
  }, [role, login]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 1. Firebase sign-in
      const res = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, returnSecureToken: true }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.error?.message === "INVALID_PASSWORD"
            ? "Invalid password"
            : data.error?.message === "EMAIL_NOT_FOUND"
            ? "Email not found"
            : "Login failed"
        );
      }

      const idToken = data.idToken;
      const uid = data.localId;

      // 2. Fetch role from Firestore
      const roleRes = await fetch(`${FIRESTORE_URL}/${uid}`, {
        method: "GET",
        headers: { Authorization: `Bearer ${idToken}` },
      });

      if (!roleRes.ok) {
        throw new Error("Could not fetch user role.");
      }
      const roleData = await roleRes.json();
      const userRole = roleData.fields?.role?.stringValue;

      if (!userRole || !["admin", "staff", "student", "parent"].includes(userRole)) {
        throw new Error("Invalid role assigned to user.");
      }

      setRole(userRole as Role);

    } catch (err: any) {
      setError(err.message);
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: err.message,
      });
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-2xl">
          <CardHeader className="text-center">
            <Image
              src="https://www.myalphabet.school/static/media/alphabet-logo.21fc2646e59947790315.png"
              alt="aLphabet School Logo"
              width={160}
              height={40}
              className="object-contain mx-auto mb-4"
            />
            <CardTitle className="text-2xl">Welcome Back</CardTitle>
            <CardDescription>
              Sign in to your personalized dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="name@alphabet.school"
                  className="pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  className="pl-10 pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <Eye className="h-5 w-5 text-muted-foreground" />
                  )}
                </button>
              </div>

              {error && (
                <p className="text-sm text-center text-destructive">{error}</p>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Sign In
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </main>
  );
}
