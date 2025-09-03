
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, Calendar, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { TodaysMenuCard } from "./todays-menu-card";

export function StaffDashboard() {
    const { user } = useAuth();
  return (
    <div className="p-4 md:p-8">
      <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">Welcome, {user?.name.split(' ')[0]}!</h1>
      <p className="mb-8 text-muted-foreground">Here's what's happening today.</p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Your Classes
            </CardTitle>
            <CardDescription>View and manage your classes.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
                <li className="flex justify-between items-center"><span>Grade 10 - Math</span> <Button variant="outline" size="sm">View</Button></li>
                <li className="flex justify-between items-center"><span>Grade 8 - Science</span> <Button variant="outline" size="sm">View</Button></li>
                <li className="flex justify-between items-center"><span>Grade 12 - History</span> <Button variant="outline" size="sm">View</Button></li>
            </ul>
             <Button className="mt-4 w-full">Manage Classes</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Upcoming Events
            </CardTitle>
            <CardDescription>Your schedule for this week.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
                <li className="flex items-start gap-3">
                    <div className="mt-1 h-2 w-2 rounded-full bg-event-red" />
                    <div>
                        <p className="font-medium">Grade 10 Mid-term Exam</p>
                        <p className="text-sm text-muted-foreground">Tomorrow, 9:00 AM</p>
                    </div>
                </li>
                 <li className="flex items-start gap-3">
                    <div className="mt-1 h-2 w-2 rounded-full bg-event-blue" />
                    <div>
                        <p className="font-medium">Parent-Teacher Meeting</p>
                        <p className="text-sm text-muted-foreground">Friday, 4:00 PM</p>
                    </div>
                </li>
            </ul>
            <Button asChild className="mt-4 w-full"><Link href="/calendar">View Full Calendar</Link></Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              Recent Messages
            </CardTitle>
            <CardDescription>Unread messages from students and parents.</CardDescription>
          </CardHeader>
          <CardContent>
             <p className="text-sm text-muted-foreground">No new messages.</p>
          </CardContent>
        </Card>
      </div>

       <div className="mt-8">
            <TodaysMenuCard />
       </div>

    </div>
  );
}
