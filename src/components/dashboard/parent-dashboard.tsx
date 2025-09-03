
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, Annoyed, User, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { TodaysMenuCard } from "./todays-menu-card";
import { useState, useEffect } from "react";
import type { Conversation, User as AppUser } from "@/types";
import { getConversationsForUser } from "@/lib/messages";
import { getUsers } from "@/lib/users";
import { Skeleton } from "../ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { HouseRaceCard } from "./house-race-card";

const getInitials = (name: string) => name ? name.split(' ').map(n => n[0]).join('') : '';

export function ParentDashboard() {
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
    <div className="p-4 md:p-8">
       <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">Welcome, {user?.name.split(' ')[0]}!</h1>
      <p className="mb-8 text-muted-foreground">Your portal for staying connected with your child's education.</p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              Recent Messages
            </CardTitle>
            <CardDescription>Latest messages from teachers.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
             {loading ? (
                <div className="space-y-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
             ) : conversations.length > 0 ? (
                <ul className="space-y-3">
                    {conversations.slice(0,2).map(convo => {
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
           <div className="p-6 pt-0">
             <Button asChild className="w-full"><Link href="/messages">View All Messages</Link></Button>
           </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              School Calendar
            </CardTitle>
            <CardDescription>Stay informed about school events.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4 text-sm">Check for upcoming holidays, exams, and parent-teacher meetings.</p>
            <Button asChild className="mt-4 w-full"><Link href="/calendar">View Full Calendar</Link></Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Annoyed className="h-5 w-5 text-primary" />
              Announcements
            </CardTitle>
            <CardDescription>Latest news from the school.</CardDescription>
          </CardHeader>
          <CardContent>
             <p className="text-sm text-muted-foreground mb-4">Stay up-to-date with important information from the administration.</p>
             <Button asChild className="mt-4 w-full"><Link href="/announcements">View Announcements</Link></Button>
          </CardContent>
        </Card>
      </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <HouseRaceCard />
            <TodaysMenuCard />
       </div>
    </div>
  );
}
