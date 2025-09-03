

"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import type { User, Role } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { Loader2, KeyRound } from "lucide-react";
import { useState, useEffect } from "react";
import { Checkbox } from "../ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

const userSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  email: z.string().email("Please enter a valid email"),
  role: z.custom<Role>(),
  canPostAnnouncements: z.boolean().optional(),
  avatarUrl: z.string().url({ message: "Please enter a valid URL." }).or(z.literal("")).optional(),
});

type UserFormData = z.infer<typeof userSchema>;

interface UserDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (user: Omit<User, "id">) => void;
  user?: User | null;
}

const getInitials = (name: string) => name ? name.split(' ').map(n => n[0]).join('') : '';

export function UserDialog({ isOpen, onClose, onSave, user }: UserDialogProps) {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  
  const roles: Role[] = ["admin", "staff", "student", "parent"];

  const form = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      role: user?.role || "student",
      canPostAnnouncements: user?.canPostAnnouncements || false,
      avatarUrl: user?.avatarUrl || "",
    },
  });
  
  useEffect(() => {
    form.reset({
      name: user?.name || "",
      email: user?.email || "",
      role: user?.role || "student",
      canPostAnnouncements: user?.canPostAnnouncements || false,
      avatarUrl: user?.avatarUrl || "",
    });
  }, [user, form, isOpen]);


  const role = useWatch({ control: form.control, name: "role" });
  const avatarUrl = useWatch({ control: form.control, name: "avatarUrl" });
  const name = useWatch({ control: form.control, name: "name" });


  const onSubmit = async (data: UserFormData) => {
    setIsSaving(true);
    try {
      const finalData: Omit<User, 'id'> = {
        ...data,
        avatarUrl: data.avatarUrl || undefined,
        canPostAnnouncements: role === 'staff' ? data.canPostAnnouncements : undefined
      };
      await onSave(finalData);
      toast({
        title: user ? "User updated!" : "User created!",
        description: `The user details have been saved successfully.`,
      });
      onClose();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to save",
        description: "Could not save user details. Please try again.",
      });
    } finally {
        setIsSaving(false);
    }
  };

  const handleGenerateTempPassword = () => {
    if (!user) return;
    const tempPassword = Math.random().toString(36).slice(-8);
    toast({
        title: "Temporary Password Generated",
        description: `Password for ${user.name}: ${tempPassword}. The user will be required to change this on next login.`,
        duration: 10000,
    })
  }
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{user ? "Edit User" : "Create New User"}</DialogTitle>
          <DialogDescription>
            Fill in the details for the user. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            
             <div className="flex flex-col sm:flex-row items-center gap-4">
                <Avatar className="h-16 w-16 shrink-0">
                    <AvatarImage src={avatarUrl || undefined} alt={name} />
                    <AvatarFallback className="text-xl">{getInitials(name)}</AvatarFallback>
                </Avatar>
                <div className="w-full">
                    <FormField
                    control={form.control}
                    name="avatarUrl"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Avatar URL</FormLabel>
                        <FormControl>
                            <Input placeholder="https://example.com/image.png" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
            </div>

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., John Doe" {...field} />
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
                    <Input type="email" placeholder="e.g., john.doe@example.com" {...field} />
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
                  <FormLabel>Role</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {roles.map((role) => (
                        <SelectItem key={role} value={role}>
                          {role.charAt(0).toUpperCase() + role.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {role === 'staff' && (
              <FormField
                control={form.control}
                name="canPostAnnouncements"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                        <FormLabel>Permissions</FormLabel>
                        <p className="text-sm text-muted-foreground">
                            Allow this staff member to post announcements.
                        </p>
                    </div>
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            )}

            <DialogFooter className="flex-col-reverse sm:flex-row sm:justify-between pt-4 gap-2">
                <div>
                  {user && (
                    <Button type="button" variant="secondary" onClick={handleGenerateTempPassword} className="w-full sm:w-auto">
                      <KeyRound className="mr-2 h-4 w-4" />
                      Temp Password
                    </Button>
                  )}
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {user ? "Save Changes" : "Create User"}
                  </Button>
                </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
