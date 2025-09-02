import type { SchoolEvent } from "@/types";
import { CalendarClient } from "./calendar-client";

interface CalendarViewProps {
    initialEvents: SchoolEvent[];
}

export function CalendarView({ initialEvents }: CalendarViewProps) {
  return <CalendarClient initialEvents={initialEvents} />;
}
