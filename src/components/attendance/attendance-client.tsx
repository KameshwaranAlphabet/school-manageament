
"use client";

import { useAuth } from '@/hooks/use-auth';
import type { SchoolClass, User, SchoolHoliday } from '@/types';
import { TeacherAttendanceView } from './teacher-attendance-view';
import { StudentAttendanceView } from './student-attendance-view';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface AttendanceClientProps {
    initialUsers: User[];
    initialClasses: SchoolClass[];
    initialHolidays: SchoolHoliday[];
}

export function AttendanceClient({ initialUsers, initialClasses, initialHolidays }: AttendanceClientProps) {
    const { user } = useAuth();

    if (!user) {
        return <div>Loading...</div>; // Or some other loading state
    }

    switch (user.role) {
        case 'staff':
            return (
                <TeacherAttendanceView 
                    teacher={user}
                    allClasses={initialClasses}
                    allUsers={initialUsers}
                />
            );
        case 'student':
        case 'parent':
            return <StudentAttendanceView currentUser={user} allUsers={initialUsers} />;
        case 'admin':
            return (
                <Card>
                    <CardHeader><CardTitle>Admin Attendance Dashboard</CardTitle></CardHeader>
                    <CardContent><p className="text-muted-foreground">The admin dashboard with charts and dispute management is under construction.</p></CardContent>
                </Card>
            )
        default:
            return <div>You do not have permission to view this page.</div>;
    }
}
