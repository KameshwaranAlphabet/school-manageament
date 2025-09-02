"use client";

import type { Announcement } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Skeleton } from '../ui/skeleton';
import { memo } from 'react';

interface AnnouncementsListProps {
    announcements: Announcement[];
    loading?: boolean;
}

function AnnouncementsListComponent({ announcements, loading }: AnnouncementsListProps) {

    if (loading) {
        return (
            <div className="space-y-6">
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
                        <CardFooter>
                            <div className="flex items-center gap-2">
                                <Skeleton className="h-8 w-8 rounded-full" />
                                <div className="space-y-1">
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-3 w-16" />
                                </div>
                            </div>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        )
    }

    if (announcements.length === 0) {
        return (
             <Card className="text-center">
                <CardContent className="p-8">
                    <p className="text-muted-foreground">There are no announcements yet.</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            {announcements.map((announcement) => (
                <Card key={announcement.id}>
                    <CardHeader>
                        <CardTitle>{announcement.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="whitespace-pre-wrap">{announcement.content}</p>
                    </CardContent>
                    <CardFooter>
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
                    </CardFooter>
                </Card>
            ))}
        </div>
    );
}

export const AnnouncementsList = memo(AnnouncementsListComponent);
