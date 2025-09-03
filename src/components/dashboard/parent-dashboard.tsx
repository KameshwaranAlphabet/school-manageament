
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { TodaysMenuCard } from "./todays-menu-card";
import { HouseRaceCard } from "./house-race-card";
import { MessagesCard } from "./messages-card";
import { AnnouncementsCard } from "./announcements-card";
import type { Announcement, SchoolEvent } from "@/types";
import { LeaderboardCard } from "./leaderboard-card";
import { UpcomingEventsCard } from "./upcoming-events-card";


interface ParentDashboardProps {
  announcements: Announcement[];
  events: SchoolEvent[];
}


export function ParentDashboard({ announcements, events }: ParentDashboardProps) {
    const { user } = useAuth();

  return (
    <div className="p-4 md:p-8">
       <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">Welcome, {user?.name.split(' ')[0]}!</h1>
      <p className="mb-8 text-muted-foreground">Your portal for staying connected with your child's education.</p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
            <UpcomingEventsCard events={events} />
            <LeaderboardCard />
        </div>
        <div className="space-y-6">
            <AnnouncementsCard announcements={announcements} />
            <MessagesCard />
        </div>
      </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <HouseRaceCard />
            <TodaysMenuCard />
       </div>
    </div>
  );
}
