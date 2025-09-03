
"use client";

import { useAuth } from '@/hooks/use-auth';
import type { SchoolClass, User, SchoolHoliday, AttendanceDispute } from '@/types';
import { TeacherAttendanceView } from './teacher-attendance-view';
import { StudentAttendanceView } from './student-attendance-view';
import { AdminAttendanceView } from './admin-attendance-view';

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
                <AdminAttendanceView allUsers={initialUsers} />
            )
        default:
            return <div>You do not have permission to view this page.</div>;
    }
}
