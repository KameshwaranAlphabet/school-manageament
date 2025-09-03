
"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import type { Role } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Logo } from "@/components/logo";
import { Shield, User, GraduationCap, HeartHandshake } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  const { login } = useAuth();
  const [role, setRole] = useState<Role>("staff");

  const handleLogin = () => {
    login(role);
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] dark:bg-[radial-gradient(#ffffff20_1px,transparent_1px)]"></div>
        
      <Card className="w-full max-w-sm">
         <CardHeader className="text-center">
            <div className="mb-4 flex justify-center">
                <Logo className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="text-2xl">Welcome Back</CardTitle>
            <CardDescription>Select a role and sign in to continue.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="your.email@alphabet.school"
                defaultValue={`${role}@alphabet.school`}
                readOnly
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">Password</Label>
                <Link
                  href="#"
                  className="ml-auto inline-block text-sm underline"
                >
                  Forgot your password?
                </Link>
              </div>
              <Input id="password" type="password" defaultValue="password" readOnly />
            </div>
             <div className="grid gap-2">
                <Label htmlFor="role">Role</Label>
                 <Select value={role} onValueChange={(value) => setRole(value as Role)}>
                    <SelectTrigger id="role">
                        <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                         <SelectItem value="admin">
                            <div className="flex items-center gap-2"><Shield className="h-4 w-4" /> Admin</div>
                        </SelectItem>
                        <SelectItem value="staff">
                            <div className="flex items-center gap-2"><User className="h-4 w-4" /> Staff</div>
                        </SelectItem>
                        <SelectItem value="student">
                            <div className="flex items-center gap-2"><GraduationCap className="h-4 w-4" /> Student</div>
                        </SelectItem>
                        <SelectItem value="parent">
                             <div className="flex items-center gap-2"><HeartHandshake className="h-4 w-4" /> Parent</div>
                        </SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <Button type="submit" className="w-full" onClick={handleLogin}>
              Sign In
            </Button>
        </CardContent>
        <CardFooter>
            <p className="w-full text-center text-xs text-muted-foreground">
                © aLphabet international schooL. All the right reserved and all
            </p>
        </CardFooter>
      </Card>
    </main>
  );
}
