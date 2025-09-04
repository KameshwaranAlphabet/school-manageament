import { CalendarView } from "@/components/calendar/calendar-view";
import { getEvents } from "@/lib/events";
import { Card } from "@/components/ui/card";

export default async function CalendarPage() {
    const initialEvents = await getEvents();
    return (
        <div className="h-full w-full p-8 bg-muted/20 flex items-center justify-center">
            <Card className="h-full w-full shadow-2xl overflow-hidden">
                <CalendarView initialEvents={initialEvents} />
            </Card>
        </div>
    )
}
