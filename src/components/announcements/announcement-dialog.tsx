import type { Announcement } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { format } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';

interface AnnouncementDialogProps {
    announcement: Announcement;
    isOpen: boolean;
    onClose: () => void;
}

export function AnnouncementDialog({ announcement, isOpen, onClose }: AnnouncementDialogProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="text-2xl">{announcement.title}</DialogTitle>
                    <DialogDescription as="div" className="flex items-center gap-2 pt-2 text-sm">
                         <Avatar className="h-8 w-8">
                            <AvatarImage src="https://i.pravatar.cc/150?u=admin" />
                            <AvatarFallback>AD</AvatarFallback>
                        </Avatar>
                        <div>
                            <span className="font-semibold text-foreground">{announcement.author}</span>
                            <p>{format(announcement.createdAt, 'PPP')}</p>
                        </div>
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <p className="whitespace-pre-wrap text-foreground/90">{announcement.content}</p>
                </div>
            </DialogContent>
        </Dialog>
    );
}
