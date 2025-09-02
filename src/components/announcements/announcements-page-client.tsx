"use client";

import { useState } from 'react';
import type { Announcement } from '@/types';
import { useAuth } from '@/hooks/use-auth';
import { getAnnouncements } from '@/lib/announcements';
import { PostAnnouncementForm } from './post-announcement-form';
import { AnnouncementsList } from './announcements-list';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Annoyed } from "lucide-react";
import { useRouter } from 'next/navigation';

interface AnnouncementsPageClientProps {
    initialAnnouncements: Announcement[];
}

export function AnnouncementsPageClient({ initialAnnouncements }: AnnouncementsPageClientProps) {
    const { user } = useAuth();
    const router = useRouter();
    const [announcements, setAnnouncements] = useState(initialAnnouncements);

    const handleAnnouncementPosted = async () => {
        const updatedAnnouncements = await getAnnouncements();
        setAnnouncements(updatedAnnouncements);
        // This is a simple way to re-validate.
        // For more complex scenarios, consider using React Query or SWR.
        router.refresh();
    };

    return (
        <>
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
                        <PostAnnouncementForm onAnnouncementPosted={handleAnnouncementPosted} />
                    </CardContent>
                </Card>
            )}
            <AnnouncementsList announcements={announcements} />
        </>
    );
}
