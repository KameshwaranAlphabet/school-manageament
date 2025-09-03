
import { MyClassesClient } from "@/components/my-classes/my-classes-client";
import { getClasses } from "@/lib/classes";
import { getUsers } from "@/lib/users";

export default async function MyClassesPage() {
    const [initialClasses, initialUsers] = await Promise.all([
        getClasses(),
        getUsers()
    ]);
    
    return (
        <div className="p-4 md:p-8">
            <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">My Classes</h1>
            <p className="mb-8 text-muted-foreground">View details about your assigned classes and enrolled students.</p>
            <MyClassesClient initialClasses={initialClasses} initialUsers={initialUsers} />
        </div>
    )
}
