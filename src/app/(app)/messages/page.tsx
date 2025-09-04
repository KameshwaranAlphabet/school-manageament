
"use client";

import { useState, useRef, useEffect } from "react";
import { MessagesClient } from "@/components/messages/messages-client";
import { getClasses } from "@/lib/classes";
import { getUsers } from "@/lib/users";
import type { User, SchoolClass } from "@/types";

export default function MessagesPage() {
    const [initialUsers, setInitialUsers] = useState<User[]>([]);
    const [initialClasses, setInitialClasses] = useState<SchoolClass[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            const [users, classes] = await Promise.all([getUsers(), getClasses()]);
            setInitialUsers(users);
            setInitialClasses(classes);
        };
        fetchData();
    }, []);

    return (
        <div className="h-[calc(100vh-theme(spacing.16))]">
            <MessagesClient allUsers={initialUsers} allClasses={initialClasses} />
        </div>
    );
}
