
"use client";

import type { User, Role } from "@/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Megaphone } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";
import { ScrollArea } from "../ui/scroll-area";

interface UsersTableProps {
  users: User[];
  onEditUser: (user: User) => void;
}

const roleColors: Record<Role, "default" | "secondary" | "destructive" | "outline"> = {
    admin: 'destructive',
    staff: 'secondary',
    student: 'default',
    parent: 'outline',
}

export function UsersTable({ users, onEditUser }: UsersTableProps) {
    const getInitials = (name: string) => {
        return name ? name.split(' ').map(n => n[0]).join('') : '';
    }

  return (
    <div className="rounded-md border">
        <TooltipProvider>
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead className="hidden md:table-cell">Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Permissions</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
            </Table>
            <ScrollArea className="h-[calc(100vh-350px)]">
                <Table>
                    <TableBody>
                        {users.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    No users found for this role.
                                </TableCell>
                            </TableRow>
                        ) : (
                            users.map((user) => (
                            <TableRow key={user.id}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <Avatar>
                                            <AvatarImage src={user.avatarUrl} alt={user.name} />
                                            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                                        </Avatar>
                                    <div>
                                        <span className="font-medium">{user.name}</span>
                                        <div className="md:hidden text-sm text-muted-foreground">{user.email}</div>
                                    </div>
                                    </div>
                                </TableCell>
                                <TableCell className="hidden md:table-cell">{user.email}</TableCell>
                                <TableCell>
                                    <Badge variant={roleColors[user.role]}>{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</Badge>
                                </TableCell>
                                <TableCell>
                                {user.role === 'staff' && user.canPostAnnouncements && (
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <Megaphone className="h-5 w-5 text-primary" />
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>Can post announcements</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    )}
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="icon" onClick={() => onEditUser(user)}>
                                        <Edit className="h-4 w-4" />
                                        <span className="sr-only">Edit user</span>
                                    </Button>
                                </TableCell>
                            </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </ScrollArea>
        </TooltipProvider>
    </div>
  );
}
