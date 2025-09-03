
import { MessagesClient } from "@/components/messages/messages-client";
import { getConversationsForUser } from "@/lib/messages";
import { getUsers } from "@/lib/users";
import { useAuth } from "@/hooks/use-auth";
import { redirect } from 'next/navigation';
import { getClasses } from "@/lib/classes";


export default async function MessagesPage() {
    // This is a server component, so we can't use the useAuth hook directly.
    // In a real app with server-side auth, you'd get the user from the session.
    // For this mock app, we'll just show a placeholder or redirect if no user concept is available.
    // The client component will handle the actual user-specific data fetching.
    
    const [initialUsers, initialClasses] = await Promise.all([
        getUsers(),
        getClasses()
    ]);

    return (
        <div className="h-full">
            <MessagesClient allUsers={initialUsers} allClasses={initialClasses}/>
        </div>
    );
}

