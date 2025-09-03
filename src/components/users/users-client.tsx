
"use client";

import { useState, useMemo } from "react";
import type { User, Role } from "@/types";
import { UsersTable } from "./users-table";
import { Button } from "../ui/button";
import { Plus } from "lucide-react";
import { UserDialog } from "./user-dialog";
import { addUser, updateUser, getUsers } from "@/lib/users";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../ui/tabs";

interface UsersClientProps {
    initialUsers: User[];
}

export function UsersClient({ initialUsers }: UsersClientProps) {
    const [users, setUsers] = useState(initialUsers);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [activeTab, setActiveTab] = useState<Role | 'all'>('all');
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

    const handleSaveUser = async (data: Omit<User, "id">) => {
        if (selectedUser) {
            await updateUser({ ...data, id: selectedUser.id });
        } else {
            await addUser(data);
        }
        await refreshUsers();
    };

    const filteredUsers = useMemo(() => {
        if (activeTab === 'all') {
            return users;
        }
        return users.filter(user => user.role === activeTab);
    }, [users, activeTab]);


    return (
        <Card>
            <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>Add, edit, and manage all users in the system.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex justify-between items-center mb-4">
                    <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as Role | 'all')}>
                        <TabsList>
                            <TabsTrigger value="all">All</TabsTrigger>
                            <TabsTrigger value="staff">Staff</TabsTrigger>
                            <TabsTrigger value="student">Students</TabsTrigger>
                            <TabsTrigger value="parent">Parents</TabsTrigger>
                        </TabsList>
                    </Tabs>
                    <Button onClick={handleOpenNewUserDialog}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add User
                    </Button>
                </div>
                <UsersTable users={filteredUsers} onEditUser={handleOpenEditUserDialog} />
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
