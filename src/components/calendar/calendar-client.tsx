"use client";

import { useState, useMemo, useTransition } from "react";
import {
  eachDayOfInterval,
  endOfMonth,
  startOfMonth,
  startOfWeek,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  isSameDay,
  add,
  sub,
} from "date-fns";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Plus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { getEvents, addEvent, updateEvent, deleteEvent } from "@/lib/events";
import type { SchoolEvent } from "@/types";
import { eventColors } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { EventDialog } from "./event-dialog";
import { useRouter } from "next/navigation";

interface CalendarClientProps {
    initialEvents: SchoolEvent[];
}

export function CalendarClient({ initialEvents }: CalendarClientProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<SchoolEvent[]>(initialEvents);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<SchoolEvent | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);


  const firstDayOfMonth = startOfMonth(currentDate);
  const lastDayOfMonth = endOfMonth(currentDate);
  const firstDayOfCalendar = startOfWeek(firstDayOfMonth);
  const lastDayOfCalendar = endOfWeek(lastDayOfMonth);

  const days = eachDayOfInterval({
    start: firstDayOfCalendar,
    end: lastDayOfCalendar,
  });

  const canCreateEvent = user?.role === "admin" || user?.role === "staff";

  const handleNextMonth = () => {
    setCurrentDate(add(currentDate, { months: 1 }));
  };

  const handlePrevMonth = () => {
    setCurrentDate(sub(currentDate, { months: 1 }));
  };
  
  const handleOpenNewEventDialog = (date: Date) => {
    setSelectedEvent(null);
    setSelectedDate(date);
    setIsDialogOpen(true);
  }

  const handleOpenEditEventDialog = (event: SchoolEvent) => {
    setSelectedEvent(event);
    setSelectedDate(event.start);
    setIsDialogOpen(true);
  }
  
  const refreshEvents = () => {
      startTransition(async () => {
          const updatedEvents = await getEvents();
          setEvents(updatedEvents);
          router.refresh();
      });
  }

  const handleSaveEvent = async (data: Omit<SchoolEvent, "id" | "createdBy">) => {
    if (!user) return;

    if (selectedEvent) {
      await updateEvent({ ...data, id: selectedEvent.id, createdBy: selectedEvent.createdBy });
    } else {
      await addEvent({ ...data, createdBy: user.id });
    }
    refreshEvents();
  };
  
  const handleDeleteEvent = async (eventId: string) => {
      await deleteEvent(eventId);
      refreshEvents();
  }

  const dayEvents = useMemo(() => {
    const eventMap = new Map<string, SchoolEvent[]>();
    days.forEach(day => {
        const dayKey = format(day, 'yyyy-MM-dd');
        const eventsForDay = events.filter(event => isSameDay(day, event.start));
        eventMap.set(dayKey, eventsForDay);
    });
    return eventMap;
  }, [events, days]);


  return (
    <>
      <div className="flex flex-col h-full">
        <header className="flex flex-col md:flex-row items-center justify-between gap-4 border-b px-4 py-3 md:px-6">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={handlePrevMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-lg font-semibold md:text-xl">
              {format(currentDate, "MMMM yyyy")}
            </h2>
            <Button variant="outline" size="icon" onClick={handleNextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            {isPending && <Loader2 className="h-5 w-5 animate-spin" />}
          </div>
          {canCreateEvent && (
            <Button onClick={() => handleOpenNewEventDialog(new Date())} className="w-full md:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              New Event
            </Button>
          )}
        </header>
        <div className="flex-1 grid grid-cols-7 grid-rows-1">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="border-b border-r p-2 text-center text-sm font-medium text-muted-foreground"
            >
              <span className="hidden md:inline">{day}</span>
              <span className="md:hidden">{day.charAt(0)}</span>
            </div>
          ))}
        </div>
        <div className="flex-1 grid grid-cols-7 grid-rows-5 h-[calc(100vh_-_200px)]">
          {days.map((day) => (
            <div
              key={day.toString()}
              className={cn(
                "relative border-b border-r p-2 flex flex-col",
                !isSameMonth(day, currentDate) && "bg-muted/50 text-muted-foreground",
                canCreateEvent && "cursor-pointer hover:bg-muted/50"
              )}
              onClick={() => canCreateEvent && handleOpenNewEventDialog(day)}
            >
              <span
                className={cn(
                  "mb-1.5 flex h-6 w-6 md:h-7 md:w-7 items-center justify-center rounded-full text-sm",
                  isToday(day) && "bg-primary text-primary-foreground"
                )}
              >
                {format(day, "d")}
              </span>
              <div className="flex-1 space-y-1 overflow-y-auto">
                {dayEvents.get(format(day, 'yyyy-MM-dd'))?.slice(0, 3).map((event) => (
                   <div
                    key={event.id}
                    className={cn(
                      "cursor-pointer rounded-md px-2 py-0.5 text-xs text-white",
                      eventColors[event.category]
                    )}
                    onClick={(e) => { e.stopPropagation(); handleOpenEditEventDialog(event); }}
                  >
                   <span className="hidden md:inline">{event.title}</span>
                   <span className="md:hidden">Event</span>
                  </div>
                ))}
                {(dayEvents.get(format(day, 'yyyy-MM-dd'))?.length || 0) > 3 && (
                    <div className="text-xs text-muted-foreground">
                        +{(dayEvents.get(format(day, 'yyyy-MM-dd'))?.length || 0) - 3} more
                    </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      {isDialogOpen && (
         <EventDialog
            isOpen={isDialogOpen}
            onClose={() => setIsDialogOpen(false)}
            onSave={handleSaveEvent}
            onDelete={handleDeleteEvent}
            event={selectedEvent}
            selectedDate={selectedDate}
        />
      )}
    </>
  );
}
