
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookCheck, FileText, Calendar, TrendingUp, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { TodaysMenuCard } from "./todays-menu-card";
import { HouseRaceCard } from "./house-race-card";
import { MessagesCard } from "./messages-card";

export function StudentDashboard() {
    const { user } = useAuth();

  return (
    <div className="p-4 md:p-8">
       <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">Hi, {user?.name.split(' ')[0]}!</h1>
      <p className="mb-8 text-muted-foreground">Ready for a great day of learning?</p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Calendar className="h-5 w-5 text-primary" />
              Today's Schedule
            </CardTitle>
            <CardDescription>Your classes and events for today.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
                <li className="flex items-start gap-3">
                    <div className="mt-1 h-2 w-2 rounded-full bg-green-500" />
                    <div>
                        <p className="font-medium">Math Class</p>
                        <p className="text-sm text-muted-foreground">9:00 AM - 10:00 AM</p>
                    </div>
                </li>
                 <li className="flex items-start gap-3">
                    <div className="mt-1 h-2 w-2 rounded-full bg-blue-500" />
                    <div>
                        <p className="font-medium">School Assembly</p>
                        <p className="text-sm text-muted-foreground">10:15 AM - 10:45 AM</p>
                    </div>
                </li>
            </ul>
            <Button asChild className="mt-4 w-full"><Link href="/calendar">View Full Calendar</Link></Button>
          </CardContent>
        </Card>
        
        <HouseRaceCard />
        
        <div className="lg:col-span-1 space-y-6">
            <MessagesCard />
            <TodaysMenuCard />
        </div>
      </div>
    </div>
  );
}
