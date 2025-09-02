import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookCheck, FileText, Calendar, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { Progress } from "@/components/ui/progress";

export function StudentDashboard() {
    const { user } = useAuth();
  return (
    <div className="p-4 md:p-8">
       <h1 className="mb-4 text-3xl font-bold tracking-tight">Hi, {user?.name.split(' ')[0]}!</h1>
      <p className="mb-8 text-muted-foreground">Ready for a great day of learning?</p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Upcoming Assignments
            </CardTitle>
            <CardDescription>Deadlines approaching this week.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
                <li className="flex justify-between items-center">
                    <div>
                        <p className="font-medium">Math Homework 5.2</p>
                        <p className="text-sm text-muted-foreground">Due Tomorrow</p>
                    </div>
                    <span className="text-sm font-semibold">Math</span>
                </li>
                <li className="flex justify-between items-center">
                    <div>
                        <p className="font-medium">History Essay</p>
                        <p className="text-sm text-muted-foreground">Due in 3 days</p>
                    </div>
                     <span className="text-sm font-semibold">History</span>
                </li>
            </ul>
             <Button variant="outline" className="mt-4 w-full">View All Assignments</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookCheck className="h-5 w-5 text-primary" />
              Recent Grades
            </CardTitle>
            <CardDescription>Your latest assessment results.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
                <p className="font-medium">Science Quiz</p>
                <p className="font-bold text-lg text-green-600">A-</p>
            </div>
             <div className="flex justify-between items-center">
                <p className="font-medium">Math Homework 5.1</p>
                <p className="font-bold text-lg text-blue-600">100%</p>
            </div>
            <Button variant="outline" className="mt-4 w-full">View All Grades</Button>
          </CardContent>
        </Card>
        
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
            <Link href="/calendar" legacyBehavior passHref><Button asChild className="mt-4 w-full"><a href="/calendar">View Full Calendar</a></Button></Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
