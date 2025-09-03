
"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import type { Role } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Logo } from "@/components/logo";
import { User, Shield, GraduationCap, HeartHandshake } from "lucide-react";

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
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] dark:bg-[radial-gradient(#ffffff20_1px,transparent_1px)]"></div>
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="items-center text-center">
          <Logo className="mb-2 h-12 w-12 text-primary" />
          <CardTitle className="font-headline text-2xl">
            Alphabet School Hub
          </CardTitle>
          <CardDescription>
            Sign in to access your dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Tabs
            defaultValue={role}
            onValueChange={(value) => setRole(value as Role)}
          >
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="admin">
                <Shield className="mr-1 h-4 w-4" />
                Admin
              </TabsTrigger>
              <TabsTrigger value="staff">
                <User className="mr-1 h-4 w-4" />
                Staff
              </TabsTrigger>
              <TabsTrigger value="student">
                <GraduationCap className="mr-1 h-4 w-4" />
                Student
              </TabsTrigger>
              <TabsTrigger value="parent">
                <HeartHandshake className="mr-1 h-4 w-4" />
                Parent
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <p className="text-center text-sm text-muted-foreground">
            Select a role to simulate login.
          </p>
          <Button onClick={handleLogin} className="w-full">
            {roleIcons[role]}
            Login as {role.charAt(0).toUpperCase() + role.slice(1)}
          </Button>
        </CardContent>
      </Card>
      <footer className="absolute bottom-4 text-sm text-muted-foreground">
        © aLphabet international schooL All the right reserved and all
      </footer>
    </main>
  );
}

