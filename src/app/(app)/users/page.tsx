import { getUsers } from "@/lib/users";
import { UsersClient } from "@/components/users/users-client";

export default async function UsersPage() {
    const initialUsers = await getUsers();

    return (
        <div className="p-4 md:p-8">
            <h1 className="mb-4 text-3xl font-bold tracking-tight">User Management</h1>
            <p className="mb-8 text-muted-foreground">
                Manage all users in the system. You can add, edit, and view user details.
            </p>
            <UsersClient initialUsers={initialUsers} />
        </div>
    );
}
