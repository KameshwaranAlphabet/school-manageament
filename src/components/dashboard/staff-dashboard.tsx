
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, Calendar, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { TodaysMenuCard } from "./todays-menu-card";
import type { SchoolClass } from '@/types';
import { getClasses } from '@/lib/classes';
import { Skeleton } from '../ui/skeleton';
import { MessagesCard } from './messages-card';

export function StaffDashboard() {
    const { user } = useAuth();
    const [classes, setClasses] = useState<SchoolClass[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!user) return;
            setLoading(true);
            const allClasses = await getClasses();
            const userClasses = allClasses.filter(c => c.teacherId === user.id);
            setClasses(userClasses);
            setLoading(false);
        };
        fetchData();
    }, [user]);

  return (
    <div className="p-4 md:p-8">
      <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">Welcome, {user?.name.split(' ')[0]}!</h1>
      <p className="mb-8 text-muted-foreground">Here's what's happening today.</p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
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
            <CardTitle className="flex items-center gap-2 text-xl">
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
        
        <MessagesCard />
      </div>

       <div className="mt-8">
            <TodaysMenuCard />
       </div>

    </div>
  );
}
