
"use client";

import { useState, useRef, useEffect } from "react";
import { MessagesClient } from "@/components/messages/messages-client";
import { getConversationsForUser } from "@/lib/messages";
import { getUsers } from "@/lib/users";
import { useAuth } from "@/hooks/use-auth";
import { redirect } from 'next/navigation';
import { getClasses } from "@/lib/classes";
import type { User, SchoolClass } from "@/types";

export default function MessagesPage() {
    const [initialUsers, setInitialUsers] = useState<User[]>([]);
    const [initialClasses, setInitialClasses] = useState<SchoolClass[]>([]);
    const cardRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchData = async () => {
            const [users, classes] = await Promise.all([getUsers(), getClasses()]);
            setInitialUsers(users);
            setInitialClasses(classes);
        };
        fetchData();
    }, []);

    useEffect(() => {
        const card = cardRef.current;
        if (!card) return;

        const handleMouseMove = (e: MouseEvent) => {
            const { clientX, clientY } = e;
            const { left, top, width, height } = card.getBoundingClientRect();
            const x = clientX - left;
            const y = clientY - top;
            const rotateX = (y / height - 0.5) * -10;
            const rotateY = (x / width - 0.5) * 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            
            const glowX = (x / width) * 100;
            const glowY = (y / height) * 100;
            card.style.setProperty('--glow-x', `${glowX}%`);
            card.style.setProperty('--glow-y', `${glowY}%`);
        };

        const handleMouseLeave = () => {
            if (card) {
                card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
            }
        };
        
        card.addEventListener('mousemove', handleMouseMove);
        card.addEventListener('mouseleave', handleMouseLeave);

        return () => {
            card.removeEventListener('mousemove', handleMouseMove);
            card.removeEventListener('mouseleave', handleMouseLeave);
        };
    }, []);

    return (
        <div 
            ref={cardRef} 
            style={{ transformStyle: 'preserve-3d', transition: 'transform 0.1s ease-out' }}
            className="h-full relative overflow-hidden rounded-lg border border-border/20 bg-background/60 shadow-lg
                       before:pointer-events-none before:absolute before:-inset-px before:rounded-lg before:opacity-0 before:transition-opacity 
                       before:content-[''] hover:before:opacity-100 before:bg-[radial-gradient(400px_at_var(--glow-x)_var(--glow-y),hsla(0,0%,100%,0.05),transparent)]
                       dark:before:bg-[radial-gradient(400px_at_var(--glow-x)_var(--glow-y),hsla(0,0%,100%,0.03),transparent)]"
        >
            <MessagesClient allUsers={initialUsers} allClasses={initialClasses} />
        </div>
    );
}
