import { CalendarView } from "@/components/calendar/calendar-view";
import { getEvents } from "@/lib/events";

export default async function CalendarPage() {
    const initialEvents = await getEvents();
    return (
        <div className="h-full">
            <CalendarView initialEvents={initialEvents} />
        </div>
    )
}
