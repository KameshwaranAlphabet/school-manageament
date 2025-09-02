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
import { Edit } from "lucide-react";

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
        return name.split(' ').map(n => n[0]).join('');
    }

  return (
    <div className="rounded-md border">
        <Table>
            <TableHeader>
                <TableRow>
                <TableHead>User</TableHead>
                <TableHead className="hidden md:table-cell">Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {users.map((user) => (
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
                    <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => onEditUser(user)}>
                            <Edit className="h-4 w-4" />
                            <span className="sr-only">Edit user</span>
                        </Button>
                    </TableCell>
                </TableRow>
                ))}
            </TableBody>
        </Table>
    </div>
  );
}
