
"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useAuth } from "@/hooks/use-auth";
import type { Role } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Shield, User, GraduationCap, HeartHandshake } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const { login } = useAuth();
  const [role, setRole] = useState<Role>("staff");
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const { left, top, width, height } = card.getBoundingClientRect();
      const x = clientX - left;
      const y = clientY - top;
      const rotateX = (y / height - 0.5) * -15; // Invert for natural feel
      const rotateY = (x / width - 0.5) * 15;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      
      const glowX = (x / width) * 100;
      const glowY = (y / height) * 100;
      card.style.setProperty('--glow-x', `${glowX}%`);
      card.style.setProperty('--glow-y', `${glowY}%`);
    };

    const handleMouseLeave = () => {
      if (card) {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
      }
    };
    
    card.addEventListener('mousemove', handleMouseMove);
    card.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      card.removeEventListener('mousemove', handleMouseMove);
      card.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const handleLogin = () => {
    login(role);
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-background p-4 overflow-hidden">
      <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] dark:bg-[radial-gradient(#ffffff20_1px,transparent_1px)]"></div>
        
      <div 
        ref={cardRef} 
        style={{ transformStyle: 'preserve-3d', transition: 'transform 0.1s ease-out' }}
        className="relative w-full max-w-sm rounded-xl border border-border/20 bg-background/60 shadow-2xl shadow-black/20 backdrop-blur-sm 
                   before:pointer-events-none before:absolute before:-inset-px before:rounded-xl before:opacity-0 before:transition-opacity 
                   before:content-[''] hover:before:opacity-100 before:bg-[radial-gradient(400px_at_var(--glow-x)_var(--glow-y),hsla(0,0%,100%,0.08),transparent)]
                   dark:before:bg-[radial-gradient(400px_at_var(--glow-x)_var(--glow-y),hsla(0,0%,100%,0.05),transparent)]"
      >
        <Card className="w-full bg-transparent shadow-none backdrop-blur-none">
          <CardHeader className="text-center">
              <div className="mb-4 flex justify-center">
                  <Image 
                    src="https://www.myalphabet.school/static/media/alphabet-logo.21fc2646e59947790315.png" 
                    alt="aLphabet School Logo"
                    width={160}
                    height={40}
                    className="object-contain"
                  />
              </div>
              <CardTitle className="text-2xl">Welcome back</CardTitle>
              <CardDescription>Sign in to access your dashboard</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
               <div className="grid gap-2">
                  <Label htmlFor="role">Select your role</Label>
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
                  <p className="text-xs text-muted-foreground">Select a role to simulate login.</p>
              </div>
              <Button type="submit" className="w-full" onClick={handleLogin}>
                Sign In
              </Button>
          </CardContent>
          <CardFooter className="flex-col text-center text-xs text-muted-foreground">
             <p>&copy; {new Date().getFullYear()} aLphabet International School.</p>
             <p>All rights reserved.</p>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
