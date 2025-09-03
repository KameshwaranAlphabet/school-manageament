
"use client";

import { useState, useMemo } from 'react';
import type { User } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AttendancePieChart } from './attendance-pie-chart';
import { Button } from '../ui/button';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Lightbulb } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

interface StudentAttendanceViewProps {
    currentUser: User;
    allUsers: User[];
}

export function StudentAttendanceView({ currentUser, allUsers }: StudentAttendanceViewProps) {
    const { user: authUser } = useAuth();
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
        const { present, absent, late, earlyExit } = userToView.attendanceStats;
        const total = present + absent + late + earlyExit;
        if (total === 0) return [];
        
        return [
            { name: 'Present', value: present, fill: 'hsl(var(--chart-1))' },
            { name: 'Absent', value: absent, fill: 'hsl(var(--chart-2))' },
            { name: 'Late / Early Exit', value: late + earlyExit, fill: 'hsl(var(--chart-3))' },
        ];
    }, [userToView]);

    const totalDays = useMemo(() => {
        return attendanceData.reduce((sum, item) => sum + item.value, 0);
    }, [attendanceData]);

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
                 <Alert>
                    <Lightbulb className="h-4 w-4" />
                    <AlertTitle>Having an issue?</AlertTitle>
                    <AlertDescription>
                       If you see an incorrect entry, you can raise a dispute with the school administration.
                    </AlertDescription>
                    <Button className="mt-4 w-full">Raise a Dispute</Button>
                </Alert>
            </div>
        </div>
    );
}
