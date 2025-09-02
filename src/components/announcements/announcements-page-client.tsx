"use client";

import { useState } from 'react';
import type { Announcement } from '@/types';
import { useAuth } from '@/hooks/use-auth';
import { getAnnouncements } from '@/lib/announcements';
import { PostAnnouncementForm } from './post-announcement-form';
import { AnnouncementsList } from './announcements-list';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useRouter } from 'next/navigation';

interface AnnouncementsPageClientProps {
    initialAnnouncements: Announcement[];
}

export function AnnouncementsPageClient({ initialAnnouncements }: AnnouncementsPageClientProps) {
    const { user } = useAuth();
    const router = useRouter();
    const [announcements, setAnnouncements] = useState(initialAnnouncements);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleAnnouncementPosted = async () => {
        setIsDialogOpen(false);
        const updatedAnnouncements = await getAnnouncements();
        setAnnouncements(updatedAnnouncements);
        // This is a simple way to re-validate.
        // For more complex scenarios, consider using React Query or SWR.
        router.refresh();
    };

    return (
        <>
            <div className="flex justify-end mb-4">
                {user?.role === 'admin' && (
                     <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                New Announcement
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Post a New Announcement</DialogTitle>
                                <DialogDescription>
                                    This will be visible to all students and staff.
                                </DialogDescription>
                            </DialogHeader>
                            <PostAnnouncementForm onAnnouncementPosted={handleAnnouncementPosted} />
                        </DialogContent>
                    </Dialog>
                )}
            </div>
            <AnnouncementsList announcements={announcements} />
        </>
    );
}
