
import { AttendanceClient } from "@/components/attendance/attendance-client";
import { getClasses } from "@/lib/classes";
import { getUsers } from "@/lib/users";
import { getHolidaysForMonth } from "@/lib/attendance";

export default async function AttendancePage() {
    const [initialUsers, initialClasses, initialHolidays] = await Promise.all([
        getUsers(),
        getClasses(),
        getHolidaysForMonth(new Date())
    ]);

    return (
        <div className="p-4 md:p-8 h-full">
            <div className="mb-6">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Attendance</h1>
                <p className="text-lg text-muted-foreground mt-1">
                    Track and manage student attendance records.
                </p>
            </div>
            <AttendanceClient 
                initialUsers={initialUsers}
                initialClasses={initialClasses}
                initialHolidays={initialHolidays}
            />
        </div>
    );
}
