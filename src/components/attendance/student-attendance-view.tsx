
"use client";

import { useState, useMemo } from 'react';
import type { User } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AttendancePieChart } from './attendance-pie-chart';
import { Button } from '../ui/button';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Lightbulb } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { ApplyLeaveDialog } from './apply-leave-dialog';
import { useToast } from '@/hooks/use-toast';
import { applyForLeave } from '@/lib/attendance';

interface StudentAttendanceViewProps {
    currentUser: User;
    allUsers: User[];
}

export function StudentAttendanceView({ currentUser, allUsers }: StudentAttendanceViewProps) {
    const { user: authUser } = useAuth();
    const { toast } = useToast();
    const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false);
    
    const [selectedChildId, setSelectedChildId] = useState<string | undefined>(
        currentUser.role === 'parent' ? currentUser.childrenIds?.[0] : currentUser.id
    );

    const userToView = useMemo(() => {
        if (!authUser) return null;
        if (authUser.role === 'student') return authUser;
        if (authUser.role === 'parent') {
            return allUsers.find(u => u.id === selectedChildId);
        }
        return null;
    }, [authUser, selectedChildId, allUsers]);

    const attendanceData = useMemo(() => {
        if (!userToView || !userToView.attendanceStats) return [];
        const { present, absent, late, earlyExit, on_leave } = userToView.attendanceStats;
        const total = present + absent + late + earlyExit + (on_leave || 0);
        if (total === 0) return [];
        
        return [
            { name: 'Present', value: present, fill: 'hsl(var(--chart-1))' },
            { name: 'Absent', value: absent, fill: 'hsl(var(--chart-2))' },
            { name: 'Late / Early Exit', value: late + earlyExit, fill: 'hsl(var(--chart-3))' },
            { name: 'On Leave', value: on_leave || 0, fill: 'hsl(var(--chart-4))' },
        ];
    }, [userToView]);

    const totalDays = useMemo(() => {
        return attendanceData.reduce((sum, item) => sum + item.value, 0);
    }, [attendanceData]);

    const handleApplyLeave = async (studentId: string, startDate: Date, endDate: Date, reason: string) => {
        if (!authUser) return;
        try {
            await applyForLeave({
                studentId,
                parentId: authUser.id,
                startDate,
                endDate,
                reason,
            });
            toast({
                title: "Leave Request Submitted",
                description: "Your request has been sent to the admin for approval."
            });
            setIsLeaveDialogOpen(false);
        } catch (error) {
            toast({
                variant: 'destructive',
                title: "Submission Failed",
                description: "Could not submit your leave request. Please try again."
            })
        }
    }
    
    const children = authUser?.role === 'parent' 
        ? allUsers.filter(u => authUser.childrenIds?.includes(u.id))
        : [];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <Card className="lg:col-span-2">
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle>Attendance Summary</CardTitle>
                            <CardDescription>
                                {userToView ? `Showing summary for ${userToView.name}` : "Your attendance overview for this semester."}
                            </CardDescription>
                        </div>
                        {authUser?.role === 'parent' && (authUser.childrenIds?.length || 0) > 1 && (
                             <div className="flex gap-2">
                                {authUser.childrenIds?.map(childId => {
                                    const child = allUsers.find(u => u.id === childId);
                                    return child ? (
                                        <Button 
                                            key={childId}
                                            variant={selectedChildId === childId ? 'default' : 'outline'}
                                            onClick={() => setSelectedChildId(childId)}
                                        >
                                            {child.name.split(' ')[0]}
                                        </Button>
                                    ) : null;
                                })}
                             </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    {totalDays > 0 ? (
                        <div className="h-[400px]">
                            <AttendancePieChart data={attendanceData} />
                        </div>
                    ) : (
                         <div className="h-[400px] flex items-center justify-center text-muted-foreground">
                            No attendance data available yet.
                        </div>
                    )}
                </CardContent>
            </Card>
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-3">
                           {attendanceData.map(item => (
                               <li key={item.name} className="flex justify-between items-center text-sm">
                                   <div className="flex items-center gap-2">
                                       <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.fill }} />
                                       <span>{item.name}</span>
                                   </div>
                                   <span className="font-semibold">{item.value} days ({totalDays > 0 ? ((item.value/totalDays)*100).toFixed(0) : 0}%)</span>
                               </li>
                           ))}
                        </ul>
                    </CardContent>
                </Card>
                 {authUser?.role === 'parent' && (
                    <Alert>
                        <Lightbulb className="h-4 w-4" />
                        <AlertTitle>Need to request time off?</AlertTitle>
                        <AlertDescription>
                           If your child needs to be absent, you can apply for leave here.
                        </AlertDescription>
                        <Button className="mt-4 w-full" onClick={() => setIsLeaveDialogOpen(true)}>Apply for Leave</Button>
                    </Alert>
                 )}
            </div>
            {isLeaveDialogOpen && (
                <ApplyLeaveDialog 
                    isOpen={isLeaveDialogOpen}
                    onClose={() => setIsLeaveDialogOpen(false)}
                    onSubmit={handleApplyLeave}
                    students={children}
                />
            )}
        </div>
    );
}
