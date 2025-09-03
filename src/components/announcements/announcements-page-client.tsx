

"use client";

import { useState, useMemo, useEffect } from 'react';
import type { Announcement, SchoolClass } from '@/types';
import { useAuth } from '@/hooks/use-auth';
import { deleteAnnouncement, getAnnouncements } from '@/lib/announcements';
import { getClasses } from '@/lib/classes';
import { PostAnnouncementForm } from './post-announcement-form';
import { AnnouncementsList } from './announcements-list';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useRouter } from 'next/navigation';
import { AnnouncementDialog } from './announcement-dialog';
import { useToast } from '@/hooks/use-toast';

interface AnnouncementsPageClientProps {
    initialAnnouncements: Announcement[];
}

export function AnnouncementsPageClient({ initialAnnouncements }: AnnouncementsPageClientProps) {
    const { user } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const [announcements, setAnnouncements] = useState(initialAnnouncements);
    const [isPostDialogOpen, setIsPostDialogOpen] = useState(false);
    const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
    const [allClasses, setAllClasses] = useState<SchoolClass[]>([]);

    useEffect(() => {
        const fetchClasses = async () => {
            const classes = await getClasses();
            setAllClasses(classes);
        }
        fetchClasses();
    }, []);
    
    const canPostAnnouncement = useMemo(() => {
        if (!user) return false;
        if (user.role === 'admin') return true;
        if (user.role === 'staff' && user.canPostAnnouncements) return true;
        return false;
    }, [user]);

    const filteredAnnouncements = useMemo(() => {
        if (!user || user.role === 'admin') {
            return announcements;
        }

        const userClassIds = user.classIds || [];
        const userClasses = allClasses.filter(c => userClassIds.includes(c.id));
        const userGrades = userClasses.map(c => c.grade).filter(Boolean) as string[];
        const userDepartments = userClasses.map(c => c.department).filter(Boolean);

        return announcements.filter(ann => {
            if (ann.targetType === 'school') return true;
            if (ann.targetType === 'grade' && ann.targetValue && userGrades.includes(ann.targetValue)) return true;
            if (ann.targetType === 'department' && ann.targetValue && userDepartments.includes(ann.targetValue)) return true;
            return false;
        });

    }, [announcements, user, allClasses]);

    const refreshAnnouncements = async () => {
        const updatedAnnouncements = await getAnnouncements();
        setAnnouncements(updatedAnnouncements);
        router.refresh();
    }

    const handleAnnouncementPosted = async () => {
        setIsPostDialogOpen(false);
        await refreshAnnouncements();
    };

    const handleViewAnnouncement = (announcement: Announcement) => {
        setSelectedAnnouncement(announcement);
    }
    
    const closeViewDialog = () => {
        setSelectedAnnouncement(null);
    }

    const handleDelete = async (announcementId: string) => {
        try {
            await deleteAnnouncement(announcementId);
            await refreshAnnouncements();
            closeViewDialog();
            toast({
                title: "Announcement Deleted",
                description: "The announcement has been successfully removed.",
            })
        } catch (error) {
             toast({
                variant: "destructive",
                title: "Delete Failed",
                description: "Could not delete the announcement. Please try again.",
            })
        }
    }


    return (
        <>
            <div className="flex justify-end mb-4">
                {canPostAnnouncement && (
                     <Dialog open={isPostDialogOpen} onOpenChange={setIsPostDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                New Announcement
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-lg">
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
            <AnnouncementsList announcements={filteredAnnouncements} onReadMore={handleViewAnnouncement} />

            {selectedAnnouncement && (
                 <AnnouncementDialog 
                    announcement={selectedAnnouncement}
                    isOpen={!!selectedAnnouncement}
                    onClose={closeViewDialog}
                    onDelete={handleDelete}
                    userRole={user?.role}
                />
            )}
        </>
    );
}
