
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, Annoyed, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ActivityFeed } from "./activity-feed";
import type { Activity, User } from "@/types";
import { TodaysMenuCard } from "./todays-menu-card";
import { useAuth } from "@/hooks/use-auth";

interface AdminDashboardProps {
  activities: Activity[];
}

export function AdminDashboard({ activities }: AdminDashboardProps) {
  const { user } = useAuth();
  return (
    <div className="p-4 md:p-8">
       <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">Hi, {user?.name.split(' ')[0]}!</h1>
      <p className="mb-8 text-muted-foreground">Here's the administrative overview of the school.</p>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              School Setup
            </CardTitle>
             <CardDescription>Manage users, classes, and parent mappings.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">The central place for all administrative tasks.</p>
            <Button asChild className="w-full">
              <Link href="/users">Go to School Setup</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              School Calendar
            </CardTitle>
             <CardDescription>View and manage all school-wide events.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">Check the calendar for holidays, exams, and special events.</p>
            <Button asChild className="w-full">
              <Link href="/calendar">View Full Calendar</Link>
            </Button>
          </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Annoyed className="h-5 w-5 text-primary" />
                    Manage Announcements
                </CardTitle>
                <CardDescription>Create and view announcements for the school.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground mb-4">Keep everyone informed about important news and updates.</p>
                 <Button asChild className="w-full">
                    <Link href="/announcements">Manage Announcements</Link>
                </Button>
            </CardContent>
        </Card>
      </div>
      <div className="grid gap-6 md:grid-cols-2 mt-8 md:items-stretch">
            <ActivityFeed activities={activities} />
            <TodaysMenuCard />
       </div>
    </div>
  );
}
