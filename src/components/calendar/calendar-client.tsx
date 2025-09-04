

"use client";

import { useState, useMemo, useTransition, useEffect } from "react";
import {
  add,
  sub,
} from "date-fns";
import { addEvent, updateEvent, deleteEvent, getEvents } from "@/lib/events";
import type { SchoolEvent, EventCategory, EventAudience } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { EventDialog } from "./event-dialog";
import { useRouter } from "next/navigation";
import { CalendarGrid } from "./calendar-grid";
import { CalendarControls } from "./calendar-controls";


interface CalendarClientProps {
  initialEvents: SchoolEvent[];
  initialCategories: EventCategory[];
}

export function CalendarClient({ initialEvents, initialCategories }: CalendarClientProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<SchoolEvent[]>(initialEvents);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<SchoolEvent | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [audienceFilter, setAudienceFilter] = useState<EventAudience[]>([]);

  const canCreateEvent = user?.role === "admin" || user?.role === "staff";

  const handleNextMonth = () => {
    setCurrentDate(add(currentDate, { months: 1 }));
  };

  const handlePrevMonth = () => {
    setCurrentDate(sub(currentDate, { months: 1 }));
  };
  
  const handleOpenNewEventDialog = (date: Date) => {
    if (!canCreateEvent) return;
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
    if (!user || !canCreateEvent || !user.email) return;

    const eventData = { ...data, createdBy: user.email };

    if (selectedEvent) {
      await updateEvent({ ...eventData, id: selectedEvent.id });
    } else {
      await addEvent(eventData);
    }
    refreshEvents();
  };
  
  const handleDeleteEvent = async (eventId: string) => {
      if (!canCreateEvent) return;
      await deleteEvent(eventId);
      refreshEvents();
  }

  const filteredEvents = useMemo(() => {
    if (!user) return [];
    
    const isPrivilegedUser = user.role === 'admin' || user.role === 'staff';
    
    // 1. Determine base visibility based on role
    const visibleEvents = isPrivilegedUser 
        ? events 
        : events.filter(event => event.audience === 'school');
        
    // 2. Apply audience filter if any are selected
    if (audienceFilter.length > 0) {
        return visibleEvents.filter(event => audienceFilter.includes(event.audience));
    }
    
    // 3. If no filters, return all role-visible events
    return visibleEvents;

  }, [events, user, audienceFilter]);

  
  return (
    <>
      <CalendarControls 
        currentDate={currentDate}
        isPending={isPending}
        onNextMonth={handleNextMonth}
        onPrevMonth={handlePrevMonth}
        onSetCurrentDate={setCurrentDate}
        audienceFilter={audienceFilter}
        onAudienceFilterChange={setAudienceFilter}
        onNewEvent={() => handleOpenNewEventDialog(new Date())}
      />
      <div className="flex-grow mt-6">
         <CalendarGrid 
            currentDate={currentDate}
            events={filteredEvents}
            categories={initialCategories}
            onOpenNewEventDialog={handleOpenNewEventDialog}
            onOpenEditEventDialog={handleOpenEditEventDialog}
         />
      </div>
     
      {isDialogOpen && (
         <EventDialog
            isOpen={isDialogOpen}
            onClose={() => setIsDialogOpen(false)}
            onSave={handleSaveEvent}
            onDelete={handleDeleteEvent}
            event={selectedEvent}
            selectedDate={selectedDate}
            categories={initialCategories}
        />
      )}
    </>
  );
}
