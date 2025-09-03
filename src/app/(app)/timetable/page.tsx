
import { TimetableClient } from "@/components/timetable/timetable-client";
import { getClasses } from "@/lib/classes";
import { getTimetables }from "@/lib/timetable";
import { getUsers } from "@/lib/users";
import { getRooms } from "@/lib/rooms";

export default async function TimetablePage() {
    const [
        initialTimetables, 
        initialUsers, 
        initialClasses,
        initialRooms
    ] = await Promise.all([
        getTimetables(),
        getUsers(),
        getClasses(),
        getRooms()
    ]);

    return (
        <div className="p-4 md:p-8 h-full">
            <div className="mb-6">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Timetables</h1>
                <p className="text-lg text-muted-foreground mt-1">
                    View and manage class, teacher, and room schedules.
                </p>
            </div>
            <TimetableClient 
                initialTimetables={initialTimetables}
                initialUsers={initialUsers}
                initialClasses={initialClasses}
                initialRooms={initialRooms}
            />
        </div>
    );
}
