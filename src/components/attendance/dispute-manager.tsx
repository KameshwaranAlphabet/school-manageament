
"use client";

import type { AttendanceDispute, User } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import { Check, X, ShieldQuestion } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Skeleton } from '../ui/skeleton';
import { getUserInitials, getUserColor } from '@/lib/utils';

interface DisputeManagerProps {
    disputes: AttendanceDispute[];
    allUsers: User[];
    onResolve: (disputeId: string, status: 'approved' | 'rejected') => void;
    loading: boolean;
}

export function DisputeManager({ disputes, allUsers, onResolve, loading }: DisputeManagerProps) {
    const getUser = (id: string) => allUsers.find(u => u.id === id);
    
    if (loading) {
        return (
            <Card className="h-full">
                <CardHeader>
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent className="space-y-4">
                     {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="h-full flex flex-col">
            <CardHeader>
                <CardTitle>Dispute Management</CardTitle>
                <CardDescription>Review and resolve attendance disputes.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow p-0">
                <ScrollArea className="h-[380px]">
                    {disputes.length > 0 ? (
                        <div className="space-y-1 px-6">
                            {disputes.map(dispute => {
                                const student = getUser(dispute.studentId);
                                if (!student) return null;
                                return (
                                    <div key={dispute.id} className="p-3 rounded-lg border bg-card hover:bg-muted/50">
                                        <div className="flex items-start gap-3">
                                            <Avatar className="h-9 w-9 mt-1">
                                                <AvatarImage src={student?.avatarUrl} />
                                                <AvatarFallback className={getUserColor(student.name)}>{getUserInitials(student.name)}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1">
                                                <p className="text-sm font-semibold">{student?.name}</p>
                                                <p className="text-xs text-muted-foreground italic">"{dispute.reason}"</p>
                                                <p className="text-xs text-muted-foreground mt-1">{formatDistanceToNow(dispute.submittedAt, { addSuffix: true })}</p>
                                            </div>
                                        </div>
                                        <div className="flex justify-end gap-2 mt-2">
                                            <Button variant="outline" size="sm" onClick={() => onResolve(dispute.id, 'rejected')}>
                                                <X className="h-4 w-4 mr-1" /> Reject
                                            </Button>
                                            <Button size="sm" onClick={() => onResolve(dispute.id, 'approved')}>
                                                <Check className="h-4 w-4 mr-1" /> Approve
                                            </Button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center px-4">
                            <ShieldQuestion className="h-12 w-12 mb-2" />
                            <p className="font-semibold">No Pending Disputes</p>
                            <p className="text-sm">All attendance records are currently undisputed.</p>
                        </div>
                    )}
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
