
"use client";

import { useAuth } from '@/hooks/use-auth';
import type { SchoolClass, User, SchoolHoliday, LeaveRequest } from '@/types';
import { TeacherAttendanceView } from './teacher-attendance-view';
import { StudentAttendanceView } from './student-attendance-view';
import { AdminAttendanceView } from './admin-attendance-view';

interface AttendanceClientProps {
    initialUsers: User[];
    initialClasses: SchoolClass[];
    initialHolidays: SchoolHoliday[];
    initialLeaveRequests: LeaveRequest[];
}

export function AttendanceClient({ initialUsers, initialClasses, initialHolidays, initialLeaveRequests }: AttendanceClientProps) {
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
                    initialLeaveRequests={initialLeaveRequests}
                />
            );
        case 'student':
        case 'parent':
            return <StudentAttendanceView currentUser={user} allUsers={initialUsers} />;
        case 'admin':
            return (
                <AdminAttendanceView allUsers={initialUsers} initialLeaveRequests={initialLeaveRequests} />
            )
        default:
            return <div>You do not have permission to view this page.</div>;
    }
}
