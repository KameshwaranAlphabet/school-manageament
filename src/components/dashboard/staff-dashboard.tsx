
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { TodaysMenuCard } from "./todays-menu-card";
import type { SchoolClass, Announcement, SchoolEvent } from '@/types';
import { getClasses } from '@/lib/classes';
import { Skeleton } from '../ui/skeleton';
import { MessagesCard } from './messages-card';
import { AnnouncementsCard } from './announcements-card';
import { HouseRaceCard } from './house-race-card';
import { LeaderboardCard } from './leaderboard-card';
import { UpcomingEventsCard } from './upcoming-events-card';

interface StaffDashboardProps {
    announcements: Announcement[];
    events: SchoolEvent[];
}

export function StaffDashboard({ announcements, events }: StaffDashboardProps) {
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          <UpcomingEventsCard events={events} />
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
                          <li key={cls.id} className="flex justify-between items-center p-2 rounded-md hover:bg-muted">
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
            <CardFooter className="pt-6">
              <Button className="w-full" asChild>
                  <Link href="/my-classes">Manage Classes</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
        
        {/* Right column */}
        <div className="lg:col-span-1 space-y-6">
            <AnnouncementsCard announcements={announcements} />
            <MessagesCard />
        </div>
      </div>

      {/* Bottom row */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            <HouseRaceCard />
            <LeaderboardCard />
            <TodaysMenuCard />
       </div>

    </div>
  );
}
