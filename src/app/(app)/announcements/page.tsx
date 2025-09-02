import { AnnouncementsList } from "@/components/announcements/announcements-list";
import { PostAnnouncementForm } from "@/components/announcements/post-announcement-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { Annoyed } from "lucide-react";

export default function AnnouncementsPage() {
    const { user } = useAuth();
    return (
        <div className="p-4 md:p-8">
             <h1 className="mb-4 text-3xl font-bold tracking-tight">Announcements</h1>
             <p className="mb-8 text-muted-foreground">Stay updated with the latest news and announcements from the school.</p>
            {user?.role === 'admin' && (
                 <Card className="mb-8">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Annoyed className="h-5 w-5 text-primary" />
                            Post a New Announcement
                        </CardTitle>
                        <CardDescription>This will be visible to all students and staff.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <PostAnnouncementForm />
                    </CardContent>
                </Card>
            )}
           
            <AnnouncementsList />
        </div>
    )
}
