
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, Annoyed, User, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { TodaysMenuCard } from "./todays-menu-card";
import { HouseRaceCard } from "./house-race-card";
import { MessagesCard } from "./messages-card";

export function ParentDashboard() {
    const { user } = useAuth();

  return (
    <div className="p-4 md:p-8">
       <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">Welcome, {user?.name.split(' ')[0]}!</h1>
      <p className="mb-8 text-muted-foreground">Your portal for staying connected with your child's education.</p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <MessagesCard />

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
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
            <CardTitle className="flex items-center gap-2 text-xl">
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
