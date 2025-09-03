
"use client";

import { useState, useEffect, useMemo } from 'react';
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
import { getClasses } from '@/lib/classes';
import type { Activity, SchoolClass } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { useAuth } from '@/hooks/use-auth';
import { getUserInitials, getUserColor } from '@/lib/utils';

export function NotificationBell() {
    const { user } = useAuth();
    const [allActivities, setAllActivities] = useState<Activity[]>([]);
    const [allClasses, setAllClasses] = useState<SchoolClass[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        const fetchData = async () => {
            const [fetchedActivities, fetchedClasses] = await Promise.all([
                getActivities(),
                getClasses()
            ]);
            setAllActivities(fetchedActivities);
            setAllClasses(fetchedClasses);
        }
        fetchData();
    }, []);

    const filteredActivities = useMemo(() => {
        if (!user || user.role === 'admin') {
            return allActivities;
        }

        const userClassIds = user.classIds || [];
        const userClasses = allClasses.filter(c => userClassIds.includes(c.id));
        const userGrades = userClasses.map(c => c.grade).filter(Boolean) as string[];
        const userDepartments = userClasses.map(c => c.department).filter(Boolean);

        return allActivities.filter(activity => {
            if (!activity.target || activity.target.type === 'school') return true;
            if (activity.target.type === 'grade' && activity.target.value && userGrades.includes(activity.target.value)) return true;
            if (activity.target.type === 'department' && activity.target.value && userDepartments.includes(activity.target.value)) return true;
            return false;
        }).slice(0, 5);
    }, [allActivities, allClasses, user]);


    useEffect(() => {
        setUnreadCount(filteredActivities.length);
    }, [filteredActivities]);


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
                {filteredActivities.length > 0 ? (
                    filteredActivities.map(activity => (
                        <DropdownMenuItem key={activity.id} className="flex items-start gap-3 p-2">
                             <Avatar className="h-8 w-8 mt-1">
                                <AvatarImage src={activity.userAvatar} />
                                <AvatarFallback className={getUserColor(activity.userName)}>{getUserInitials(activity.userName)}</AvatarFallback>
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
