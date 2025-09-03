
"use client";

import { useState, useEffect } from 'react';
import type { Conversation, User as AppUser } from "@/types";
import { getConversationsForUser } from "@/lib/messages";
import { getUsers } from "@/lib/users";
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Skeleton } from '../ui/skeleton';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { Button } from '../ui/button';
import { MessageSquare } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

const getInitials = (name: string) => name ? name.split(' ').map(n => n[0]).join('') : '';

export function MessagesCard() {
    const { user } = useAuth();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [users, setUsers] = useState<AppUser[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!user) return;
            setLoading(true);
            const [allConversations, allUsers] = await Promise.all([
                getConversationsForUser(user.id),
                getUsers()
            ]);
            setConversations(allConversations);
            setUsers(allUsers);
            setLoading(false);
        };
        fetchData();
    }, [user]);

    const getUserById = (id: string) => users.find(u => u.id === id);

    return (
        <Card className="flex flex-col h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              Recent Messages
            </CardTitle>
            <CardDescription>Latest messages from your contacts.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
             {loading ? (
                <div className="space-y-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
             ) : conversations.length > 0 ? (
                <ul className="space-y-3">
                    {conversations.slice(0,3).map(convo => {
                        const otherParticipantId = convo.participantIds.find(id => id !== user?.id) || convo.participantIds[0];
                        const otherParticipant = getUserById(otherParticipantId);
                        return (
                             <li key={convo.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-muted">
                                <Avatar className="h-9 w-9">
                                    <AvatarImage src={otherParticipant?.avatarUrl} />
                                    <AvatarFallback>{getInitials(otherParticipant?.name || '')}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1 truncate">
                                    <p className="font-semibold text-sm">{otherParticipant?.name}</p>
                                    <p className="text-xs text-muted-foreground truncate">{convo.lastMessage.content}</p>
                                </div>
                                <p className="text-xs text-muted-foreground whitespace-nowrap">{formatDistanceToNow(convo.lastMessage.timestamp, { addSuffix: true })}</p>
                            </li>
                        )
                    })}
                </ul>
             ) : (
                <p className="text-sm text-center text-muted-foreground py-4">No new messages.</p>
             )}
          </CardContent>
           <div className="p-6 pt-0 mt-auto">
             <Button asChild className="w-full"><Link href="/messages">View All Messages</Link></Button>
           </div>
        </Card>
    );
}
