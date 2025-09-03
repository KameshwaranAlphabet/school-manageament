
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookCheck, FileText, Calendar, TrendingUp, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { Progress } from "@/components/ui/progress";
import { TodaysMenuCard } from "./todays-menu-card";
import type { Conversation, User } from '@/types';
import { getConversationsForUser } from '@/lib/messages';
import { getUsers } from '@/lib/users';
import { Skeleton } from '../ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { LeaderboardCard } from './leaderboard-card';

const getInitials = (name: string) => name ? name.split(' ').map(n => n[0]).join('') : '';

export function StudentDashboard() {
    const { user } = useAuth();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [users, setUsers] = useState<User[]>([]);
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
       <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">Hi, {user?.name.split(' ')[0]}!</h1>
      <p className="mb-8 text-muted-foreground">Ready for a great day of learning?</p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Today's Schedule
            </CardTitle>
            <CardDescription>Your classes and events for today.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
                <li className="flex items-start gap-3">
                    <div className="mt-1 h-2 w-2 rounded-full bg-event-green" />
                    <div>
                        <p className="font-medium">Math Class</p>
                        <p className="text-sm text-muted-foreground">9:00 AM - 10:00 AM</p>
                    </div>
                </li>
                 <li className="flex items-start gap-3">
                    <div className="mt-1 h-2 w-2 rounded-full bg-event-blue" />
                    <div>
                        <p className="font-medium">School Assembly</p>
                        <p className="text-sm text-muted-foreground">10:15 AM - 10:45 AM</p>
                    </div>
                </li>
            </ul>
            <Button asChild className="mt-4 w-full"><Link href="/calendar">View Full Calendar</Link></Button>
          </CardContent>
        </Card>
        
        <LeaderboardCard />
        
        <div className="lg:col-span-1 space-y-6">
            <Card className="flex flex-col h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  Recent Messages
                </CardTitle>
                <CardDescription>Latest messages from your teachers.</CardDescription>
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
            <TodaysMenuCard />
        </div>
      </div>
    </div>
  );
}
