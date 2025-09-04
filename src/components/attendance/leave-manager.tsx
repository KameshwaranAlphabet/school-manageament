
"use client";

import type { LeaveRequest, User } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import { Check, X, CalendarClock } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { Skeleton } from '../ui/skeleton';
import { getUserInitials, getUserColor } from '@/lib/utils';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useState } from 'react';

interface LeaveManagerProps {
    requests: LeaveRequest[];
    allUsers: User[];
    onApprove: (requestId: string) => void;
    onReject: (requestId: string) => void;
    loading: boolean;
}

export function LeaveManager({ requests, allUsers, onApprove, onReject, loading }: LeaveManagerProps) {
    const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
    
    const getUser = (id: string) => allUsers.find(u => u.id === id);

    const filteredRequests = requests.filter(r => r.status === activeTab);
    
    if (loading) {
        return (
            <Card className="h-full">
                <CardHeader>
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent className="space-y-4">
                     {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
                </CardContent>
            </Card>
        )
    }

    const formatDateRange = (start: Date, end: Date) => {
        if (format(start, 'yyyy-MM-dd') === format(end, 'yyyy-MM-dd')) {
            return format(start, 'do MMM yyyy');
        }
        return `${format(start, 'do MMM')} - ${format(end, 'do MMM yyyy')}`;
    }

    return (
        <Card className="h-full flex flex-col">
            <CardHeader>
                <CardTitle>Leave Management</CardTitle>
                <CardDescription>Review and resolve student leave requests.</CardDescription>
            </CardHeader>
            <div className="px-6">
                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="pending">Pending</TabsTrigger>
                        <TabsTrigger value="approved">Approved</TabsTrigger>
                        <TabsTrigger value="rejected">Rejected</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>
            <CardContent className="flex-grow p-0 mt-4">
                <ScrollArea className="h-[320px]">
                    {filteredRequests.length > 0 ? (
                        <div className="space-y-1 px-6">
                            {filteredRequests.map(request => {
                                const student = getUser(request.studentId);
                                const parent = getUser(request.parentId);
                                if (!student || !parent) return null;
                                return (
                                    <div key={request.id} className="p-3 rounded-lg border bg-card hover:bg-muted/50">
                                        <div className="flex items-start gap-3">
                                            <Avatar className="h-9 w-9 mt-1">
                                                <AvatarImage src={student?.avatarUrl} />
                                                <AvatarFallback className={getUserColor(student.name)}>{getUserInitials(student.name)}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1">
                                                <p className="text-sm font-semibold">{student?.name}</p>
                                                <p className="text-xs text-muted-foreground">Request by: {parent.name}</p>
                                                <p className="text-xs text-muted-foreground font-semibold flex items-center gap-1 mt-1">
                                                    <CalendarClock className="h-3 w-3"/> {formatDateRange(request.startDate, request.endDate)}
                                                </p>
                                                <p className="text-sm text-foreground/80 italic mt-2">"{request.reason}"</p>
                                            </div>
                                        </div>
                                        {request.status === 'pending' && (
                                            <div className="flex justify-end gap-2 mt-2">
                                                <Button variant="outline" size="sm" onClick={() => onReject(request.id)}>
                                                    <X className="h-4 w-4 mr-1" /> Reject
                                                </Button>
                                                <Button size="sm" onClick={() => onApprove(request.id)}>
                                                    <Check className="h-4 w-4 mr-1" /> Approve
                                                </Button>
                                            </div>
                                        )}
                                        {request.status !== 'pending' && (
                                            <div className="flex justify-end mt-2">
                                                <Badge variant={request.status === 'approved' ? 'default' : 'destructive'}>
                                                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                                                </Badge>
                                            </div>
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center px-4">
                            <CalendarClock className="h-12 w-12 mb-2" />
                            <p className="font-semibold">No {activeTab} requests</p>
                        </div>
                    )}
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
