"use client";

import { useState, useEffect } from 'react';
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getActivities } from '@/lib/activity';
import type { Activity } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Badge } from '../ui/badge';

const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('');
}


export function NotificationBell() {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        const fetchActivities = async () => {
            const fetchedActivities = await getActivities();
            const recentActivities = fetchedActivities.slice(0, 5);
            setActivities(recentActivities);
            setUnreadCount(recentActivities.length);
        }
        fetchActivities();
    }, []);

    const handleOpenChange = (isOpen: boolean) => {
        if (isOpen) {
            setUnreadCount(0);
        }
    }

    return (
        <DropdownMenu onOpenChange={handleOpenChange}>
            <DropdownMenuTrigger asChild>
                 <Button variant="outline" size="icon" className="relative">
                    <Bell className="h-[1.2rem] w-[1.2rem]" />
                    {unreadCount > 0 && (
                        <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 justify-center p-0">{unreadCount}</Badge>
                    )}
                    <span className="sr-only">Toggle notifications</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-80 md:w-96" align="end">
                <DropdownMenuLabel>Recent Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {activities.length > 0 ? (
                    activities.map(activity => (
                        <DropdownMenuItem key={activity.id} className="flex items-start gap-3 p-2">
                             <Avatar className="h-8 w-8 mt-1">
                                <AvatarImage src={activity.userAvatar} />
                                <AvatarFallback>{getInitials(activity.userName)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 whitespace-normal">
                                <p className="text-sm">
                                    <span className="font-semibold">{activity.userName}</span> {activity.text}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                                </p>
                            </div>
                        </DropdownMenuItem>
                    ))
                ) : (
                    <DropdownMenuItem disabled>No new notifications</DropdownMenuItem>
                )}
                 <DropdownMenuSeparator />
                <DropdownMenuItem className="justify-center">
                    <p className="text-sm text-muted-foreground">View all notifications</p>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
