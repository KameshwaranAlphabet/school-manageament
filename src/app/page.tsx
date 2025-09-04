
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
import { Shield, User, GraduationCap, HeartHandshake, Heart, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
        <title>Google</title>
        <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12.28s5.56 12.28 12.173 12.28c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.667-.053-1.333-.16-2z" />
    </svg>
);


export default function LoginPage() {
  const { login } = useAuth();
  const [role, setRole] = useState<Role>("staff");
  const [showPassword, setShowPassword] = useState(false);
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
        className="relative w-full max-w-lg rounded-xl border border-border/20 bg-background/60 shadow-2xl shadow-black/20 backdrop-blur-sm 
                   before:pointer-events-none before:absolute before:-inset-px before:rounded-xl before:opacity-0 before:transition-opacity 
                   before:content-[''] hover:before:opacity-100 before:bg-[radial-gradient(400px_at_var(--glow-x)_var(--glow-y),hsla(0,0%,100%,0.08),transparent)]
                   dark:before:bg-[radial-gradient(400px_at_var(--glow-x)_var(--glow-y),hsla(0,0%,100%,0.05),transparent)]"
      >
        <Card className="w-full bg-transparent shadow-none backdrop-blur-none">
          <CardHeader className="text-center">
              <div className="mb-2 flex justify-center">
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
                  <Label htmlFor="email">Email</Label>
                   <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input id="email" type="email" placeholder="name@alphabet.school" className="pl-10" />
                    </div>
                </div>
                <div className="grid gap-2">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="password">Password</Label>
                         <a href="#" className="text-sm font-medium text-primary hover:underline">Forgot password?</a>
                    </div>
                     <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input id="password" type={showPassword ? 'text' : 'password'} className="pl-10 pr-10" />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2">
                          {showPassword ? <EyeOff className="h-5 w-5 text-muted-foreground" /> : <Eye className="h-5 w-5 text-muted-foreground" />}
                        </button>
                    </div>
                </div>
                 <div className="grid gap-2">
                  <Label htmlFor="role">Select your role to simulate</Label>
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
                <div className="flex items-center">
                    <Checkbox id="remember-me" />
                    <Label htmlFor="remember-me" className="ml-2 font-normal">Remember me</Label>
                </div>
              <Button type="submit" className="w-full" onClick={handleLogin}>
                Sign In
              </Button>
               <div className="relative my-2">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                    OR
                    </span>
                </div>
                </div>
                <Button variant="outline" className="w-full" onClick={handleLogin}>
                    <GoogleIcon className="mr-2 h-4 w-4" />
                    Sign in with Google
                </Button>
          </CardContent>
          <CardFooter className="flex-col text-center text-xs text-muted-foreground">
             <p>&copy; {new Date().getFullYear()} aLphabet International School.</p>
             <p className="flex items-center gap-1">
                Crafted by aLphabet IT Dept <Heart className="h-3 w-3 text-red-500 fill-current" />
             </p>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
