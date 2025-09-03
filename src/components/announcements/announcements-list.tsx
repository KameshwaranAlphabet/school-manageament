
"use client";

import type { Announcement } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Skeleton } from '../ui/skeleton';
import { memo } from 'react';
import { Button } from '../ui/button';

interface AnnouncementsListProps {
    announcements: Announcement[];
    loading?: boolean;
    onReadMore: (announcement: Announcement) => void;
}

function AnnouncementsListComponent({ announcements, loading, onReadMore }: AnnouncementsListProps) {

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                    <Card key={i}>
                        <CardHeader>
                            <Skeleton className="h-6 w-3/4" />
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-2/3" />
                            </div>
                        </CardContent>
                        <CardFooter className="flex justify-between items-center">
                             <div className="flex items-center gap-2">
                                <Skeleton className="h-8 w-8 rounded-full" />
                                <div className="space-y-1">
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-3 w-16" />
                                </div>
                            </div>
                            <Skeleton className="h-10 w-24" />
                        </CardFooter>
                    </Card>
                ))}
            </div>
        )
    }

    if (announcements.length === 0) {
        return (
             <Card className="text-center col-span-full">
                <CardContent className="p-8">
                    <p className="text-muted-foreground">There are no announcements yet.</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {announcements.map((announcement) => (
                <Card key={announcement.id} className="flex flex-col">
                    <CardHeader>
                        <CardTitle className="line-clamp-2">{announcement.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <p className="line-clamp-3 text-sm text-muted-foreground">{announcement.content}</p>
                    </CardContent>
                    <CardFooter className="flex justify-between items-center">
                         <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Avatar className="h-8 w-8">
                                <AvatarImage src="https://i.pravatar.cc/150?u=admin" />
                                <AvatarFallback>AD</AvatarFallback>
                            </Avatar>
                            <div>
                                <span className="font-semibold">{announcement.author}</span>
                                <p>{formatDistanceToNow(announcement.createdAt, { addSuffix: true })}</p>
                            </div>
                        </div>
                        <Button variant="outline" onClick={() => onReadMore(announcement)}>Read More</Button>
                    </CardFooter>
                </Card>
            ))}
        </div>
    );
}

export const AnnouncementsList = memo(AnnouncementsListComponent);
