"use client";

import { useState } from "react";
import type { User } from "@/types";
import { UsersTable } from "./users-table";
import { Button } from "../ui/button";
import { Plus } from "lucide-react";
import { UserDialog } from "./user-dialog";
import { addUser, updateUser, getUsers } from "@/lib/users";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";

interface UsersClientProps {
    initialUsers: User[];
}

export function UsersClient({ initialUsers }: UsersClientProps) {
    const [users, setUsers] = useState(initialUsers);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const router = useRouter();

    const refreshUsers = async () => {
        const updatedUsers = await getUsers();
        setUsers(updatedUsers);
        router.refresh();
    }
    
    const handleOpenNewUserDialog = () => {
        setSelectedUser(null);
        setIsDialogOpen(true);
    };

    const handleOpenEditUserDialog = (user: User) => {
        setSelectedUser(user);
        setIsDialogOpen(true);
    };

    const handleSaveUser = async (data: Omit<User, "id" | "avatarUrl">) => {
        if (selectedUser) {
            await updateUser({ ...data, id: selectedUser.id, avatarUrl: selectedUser.avatarUrl });
        } else {
            await addUser(data);
        }
        await refreshUsers();
    };


    return (
        <Card>
            <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>Add, edit, and manage all users in the system.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="mb-4 flex justify-end">
                    <Button onClick={handleOpenNewUserDialog}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add User
                    </Button>
                </div>
                <UsersTable users={users} onEditUser={handleOpenEditUserDialog} />
                {isDialogOpen && (
                    <UserDialog
                        isOpen={isDialogOpen}
                        onClose={() => setIsDialogOpen(false)}
                        onSave={handleSaveUser}
                        user={selectedUser}
                    />
                )}
            </CardContent>
        </Card>
    );
}
