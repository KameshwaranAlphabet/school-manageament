
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, Calendar, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { TodaysMenuCard } from "./todays-menu-card";
import type { SchoolClass, Conversation, User } from '@/types';
import { getClasses } from '@/lib/classes';
import { getConversationsForUser } from '@/lib/messages';
import { getUsers } from '@/lib/users';
import { Skeleton } from '../ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { formatDistanceToNow } from 'date-fns';

const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('');

export function StaffDashboard() {
    const { user } = useAuth();
    const [classes, setClasses] = useState<SchoolClass[]>([]);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!user) return;
            setLoading(true);
            const [allClasses, allConversations, allUsers] = await Promise.all([
                getClasses(),
                getConversationsForUser(user.id),
                getUsers()
            ]);
            const userClasses = allClasses.filter(c => c.teacherId === user.id);
            setClasses(userClasses);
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
      <p className="mb-8 text-muted-foreground">Here's what's happening today.</p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Your Classes
            </CardTitle>
            <CardDescription>An overview of the classes you teach.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            {loading ? (
                 <div className="space-y-2">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                </div>
            ) : (
                <ul className="space-y-2">
                    {classes.slice(0, 3).map(cls => (
                         <li key={cls.id} className="flex justify-between items-center">
                            <span>{cls.name}</span> 
                             <Button variant="outline" size="sm" asChild>
                                <Link href={`/my-classes?classId=${cls.id}`}>View</Link>
                            </Button>
                        </li>
                    ))}
                    {classes.length === 0 && <p className="text-sm text-muted-foreground">You are not assigned to any classes.</p>}
                </ul>
            )}
             
          </CardContent>
           <div className="p-6 pt-0">
             <Button className="w-full" asChild>
                <Link href="/my-classes">Manage Classes</Link>
             </Button>
            </div>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Upcoming Events
            </CardTitle>
            <CardDescription>Your schedule for this week.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            <ul className="space-y-3">
                <li className="flex items-start gap-3">
                    <div className="mt-1 h-2 w-2 rounded-full bg-blue-500" />
                    <div>
                        <p className="font-medium">Grade 10 Mid-term Exam</p>
                        <p className="text-sm text-muted-foreground">Tomorrow, 9:00 AM</p>
                    </div>
                </li>
                 <li className="flex items-start gap-3">
                    <div className="mt-1 h-2 w-2 rounded-full bg-green-500" />
                    <div>
                        <p className="font-medium">Parent-Teacher Meeting</p>
                        <p className="text-sm text-muted-foreground">Friday, 4:00 PM</p>
                    </div>
                </li>
            </ul>
          </CardContent>
           <div className="p-6 pt-0">
            <Button asChild className="w-full"><Link href="/calendar">View Full Calendar</Link></Button>
            </div>
        </Card>
        
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              Recent Messages
            </CardTitle>
            <CardDescription>Unread messages from students and parents.</CardDescription>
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
      </div>

       <div className="mt-8">
            <TodaysMenuCard />
       </div>

    </div>
  );
}
