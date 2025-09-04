
"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Loader2,
  Users,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Role } from "@/types";
import { addUser } from "@/lib/users";

const FIREBASE_API_KEY = "AIzaSyBlKA38S0QKvNpTMeW25hG8gV9fqw7wahY";
const FIRESTORE_URL = "https://firestore.googleapis.com/v1/projects/myalphabet-app/databases/(default)/documents";

const registerSchema = z.object({
    name: z.string().min(3, "Name must be at least 3 characters."),
    email: z.string().email("Please enter a valid email address."),
    password: z.string().min(6, "Password must be at least 6 characters."),
    role: z.enum(["admin", "staff", "student", "parent"], { required_error: "Please select a role."}),
});

type RegisterFormData = z.infer<typeof registerSchema>;


export default function RegisterPage() {
  const { toast } = useToast();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    setError("");
    setLoading(true);

    try {
        // Step 1: Create user in Firebase Auth
        const authRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: data.email,
                password: data.password,
                returnSecureToken: true
            })
        });

        const authData = await authRes.json();
        if (!authRes.ok) {
            const message = authData.error?.message === 'EMAIL_EXISTS'
                ? 'This email address is already in use.'
                : 'Could not create account.';
            throw new Error(message);
        }

        const idToken = authData.idToken;
        const uid = authData.localId;

        // Step 2: Save role and name to Firestore
        const firestoreUrl = `${FIRESTORE_URL}/Role/${uid}`;
        const firestoreBody = {
            fields: {
                role: { stringValue: data.role },
                name: { stringValue: data.name },
                createdAt: { timestampValue: new Date().toISOString() }
            }
        };

        const roleRes = await fetch(firestoreUrl, {
            method: 'PATCH', // Use PATCH to create or update
            headers: {
                'Authorization': `Bearer ${idToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(firestoreBody)
        });

        if (!roleRes.ok) {
            throw new Error("Could not save user role information.");
        }

        // Step 3: Add user to local mock data and log them in
        const newUser = await addUser({
            name: data.name,
            email: data.email,
            role: data.role,
        });

        login(newUser);

    } catch (err: any) {
        setError(err.message);
        toast({
            variant: "destructive",
            title: "Registration Failed",
            description: err.message,
        });
        setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader className="text-center">
             <Image
              src="https://www.myalphabet.school/static/media/alphabet-logo.21fc2646e59947790315.png"
              alt="aLphabet School Logo"
              width={160}
              height={40}
              className="object-contain mx-auto mb-4"
            />
            <CardTitle className="text-2xl">Create an Account</CardTitle>
            <CardDescription>
              Join the aLphabet community.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                            <div className="relative">
                               <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                               <Input placeholder="Your full name" {...field} className="pl-10" />
                            </div>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                            <div className="relative">
                               <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                               <Input type="email" placeholder="name@alphabet.school" {...field} className="pl-10" />
                            </div>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                           <div className="relative">
                                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                className="pl-10 pr-10"
                                {...field}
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
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                        <FormLabel>I am a...</FormLabel>
                         <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                               <div className="relative">
                                 <Users className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                                 <SelectTrigger className="pl-10">
                                    <SelectValue placeholder="Select your role" />
                                 </SelectTrigger>
                               </div>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="admin">Admin</SelectItem>
                                <SelectItem value="staff">Staff</SelectItem>
                                <SelectItem value="student">Student</SelectItem>
                                <SelectItem value="parent">Parent</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                  )}
                />

                {error && (
                    <p className="text-sm text-center text-destructive">{error}</p>
                )}

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Account
                </Button>
              </form>
            </Form>
          </CardContent>
           <CardFooter className="flex justify-center text-sm">
                <p className="text-muted-foreground">
                    Already have an account?{' '}
                    <Link href="/" className="font-semibold text-primary hover:underline">
                        Sign In
                    </Link>
              </p>
          </CardFooter>
        </Card>
    </main>
  );
}
