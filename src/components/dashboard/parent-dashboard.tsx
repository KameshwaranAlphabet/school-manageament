
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, Annoyed, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { TodaysMenuCard } from "./todays-menu-card";

export function ParentDashboard() {
    const { user } = useAuth();
  return (
    <div className="p-4 md:p-8">
       <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">Welcome, {user?.name.split(' ')[0]}!</h1>
      <p className="mb-8 text-muted-foreground">Your portal for staying connected with your child's education.</p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              Your Children
            </CardTitle>
            <CardDescription>View your children's progress.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
                <li className="flex justify-between items-center"><span>Student Sam</span> <Button variant="outline" size="sm">View Dashboard</Button></li>
            </ul>
             <Button className="mt-4 w-full">Manage Children</Button>
          </CardContent>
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

       <div className="mt-8">
            <TodaysMenuCard />
       </div>
    </div>
  );
}
