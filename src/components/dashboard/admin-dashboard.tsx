import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, Annoyed } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PostAnnouncementForm } from "../announcements/post-announcement-form";
import { useRouter } from "next/navigation";

export function AdminDashboard() {
  const router = useRouter();
  return (
    <div className="p-4 md:p-8">
      <h1 className="mb-4 text-3xl font-bold tracking-tight">Admin Dashboard</h1>
      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Upcoming Events
            </CardTitle>
             <CardDescription>View the school-wide calendar.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">Check the calendar for all upcoming school events, holidays, and exams.</p>
            <Button asChild className="w-full">
              <Link href="/calendar">View Full Calendar</Link>
            </Button>
          </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Annoyed className="h-5 w-5 text-primary" />
                    Post an Announcement
                </CardTitle>
                <CardDescription>This will be visible to all students and staff.</CardDescription>
            </CardHeader>
            <CardContent>
                <PostAnnouncementForm onAnnouncementPosted={() => router.push('/announcements')} />
            </CardContent>
        </Card>
      </div>
       <div className="mt-8">
            <Card>
                <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                     <p className="text-sm text-muted-foreground">Activity feed coming soon...</p>
                </CardContent>
            </Card>
       </div>
    </div>
  );
}
