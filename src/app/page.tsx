
"use client";

import { useState } from "react";
import Image from "next/image";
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

export default function LoginPage() {
  const { login } = useAuth();
  const [role, setRole] = useState<Role>("staff");

  const handleLogin = () => {
    login(role);
  };

  const roleIcons: Record<Role, React.ReactNode> = {
    admin: <Shield className="mr-2 h-4 w-4" />,
    staff: <User className="mr-2 h-4 w-4" />,
    student: <GraduationCap className="mr-2 h-4 w-4" />,
    parent: <HeartHandshake className="mr-2 h-4 w-4" />,
  };

  return (
    <div className="w-full lg:grid lg:min-h-screen lg:grid-cols-2">
      <div className="relative hidden h-full bg-muted lg:block">
         <Image
          src="https://picsum.photos/1200/1800"
          alt="Image"
          width="1200"
          height="1800"
          className="h-full w-full object-cover"
          data-ai-hint="school building"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background to-background/30" />
        <div className="absolute bottom-8 left-8 z-10">
          <div className="flex items-center gap-2 text-primary-foreground">
            <Logo className="h-8 w-8" />
            <h1 className="text-2xl font-bold">aLphabet International School</h1>
          </div>
          <p className="mt-2 text-primary-foreground/80">The future of education, today.</p>
        </div>
      </div>
      <div className="flex items-center justify-center py-12">
        <div className="mx-auto grid w-[350px] gap-6">
          <div className="grid gap-2 text-center">
            <h1 className="text-3xl font-bold">Welcome Back</h1>
            <p className="text-balance text-muted-foreground">
              Select a role and sign in to continue
            </p>
          </div>
          <div className="grid gap-4">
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
          </div>
           <div className="mt-4 text-center text-xs">
              © aLphabet international schooL. All the right reserved and all
          </div>
        </div>
      </div>
    </div>
  );
}
