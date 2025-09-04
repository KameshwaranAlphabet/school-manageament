

"use client";

import { useMemo } from "react";
import {
  eachDayOfInterval,
  endOfMonth,
  startOfMonth,
  startOfWeek,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  isWithinInterval,
  isSameDay,
  addDays,
  startOfDay,
  endOfDay,
} from "date-fns";
import { Button } from "@/components/ui/button";
import { Plus, School, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SchoolEvent, EventCategory, EventAudience } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { Card } from "../ui/card";

const audienceMapping: Record<EventAudience, { role: string; color: string; icon: React.ElementType }> = {
  school: { role: 'Whole School', color: '#3b82f6', icon: School },
  staff: { role: 'Staff', color: '#8b5cf6', icon: Briefcase },
};

interface CalendarGridProps {
    currentDate: Date;
    events: SchoolEvent[];
    categories: EventCategory[];
    onOpenNewEventDialog: (date: Date) => void;
    onOpenEditEventDialog: (event: SchoolEvent) => void;
}

export function CalendarGrid({
    currentDate,
    events,
    categories,
    onOpenNewEventDialog,
    onOpenEditEventDialog
}: CalendarGridProps) {
  const { user } = useAuth();
  
  const firstDayOfMonth = startOfMonth(currentDate);
  const lastDayOfMonth = endOfMonth(currentDate);
  const firstDayOfCalendar = startOfWeek(firstDayOfMonth);
  // Ensure the calendar always shows 6 weeks for consistent height
  const lastDayOfCalendar = addDays(firstDayOfCalendar, 41);


  const days = eachDayOfInterval({
    start: firstDayOfCalendar,
    end: lastDayOfCalendar,
  });

  const canCreateEvent = user?.role === "admin" || user?.role === "staff";

  const dayEvents = useMemo(() => {
    const eventMap = new Map<string, SchoolEvent[]>();
    days.forEach(day => {
        const dayKey = format(day, 'yyyy-MM-dd');
        const eventsForDay = events.filter(event => {
            const eventStart = startOfDay(event.start);
            const eventEnd = endOfDay(event.end);
            return isSameDay(day, eventStart) || isWithinInterval(day, { start: eventStart, end: eventEnd });
        }).sort((a,b) => a.start.getTime() - b.start.getTime());
        eventMap.set(dayKey, eventsForDay);
    });
    return eventMap;
  }, [events, days]);
  
  const getCategoryColor = (categoryId: string) => {
      return categories.find(c => c.id === categoryId)?.color || '#94a3b8'; // Default to a slate color
  }

  return (
    <Card className="h-full w-full shadow-2xl overflow-hidden flex flex-col min-h-0">
        <div className="grid grid-cols-7 border-b">
           {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="border-r last:border-r-0 p-2 text-center text-sm font-medium text-muted-foreground"
            >
              <span className="hidden md:inline">{day}</span>
              <span className="md:hidden">{day.charAt(0)}</span>
            </div>
          ))}
        </div>
        <div className="flex-1 grid grid-cols-7 grid-rows-6">
          {days.map((day) => (
            <div
              key={day.toString()}
              className={cn(
                "relative border-b border-r p-1.5 md:p-2 flex flex-col group",
                !isSameMonth(day, currentDate) && "bg-muted/50",
                "hover:bg-muted/70",
                canCreateEvent && "cursor-pointer"
              )}
              onClick={() => onOpenNewEventDialog(day)}
            >
              <span
                className={cn(
                  "mb-1.5 flex h-6 w-6 items-center justify-center rounded-full text-sm",
                  isToday(day) && "bg-primary text-primary-foreground font-semibold",
                  !isSameMonth(day, currentDate) && "text-muted-foreground"
                )}
              >
                {format(day, "d")}
              </span>
              <div className="flex-1 space-y-1 overflow-y-auto">
                {dayEvents.get(format(day, 'yyyy-MM-dd'))?.slice(0, 3).map((event) => {
                   const audInfo = audienceMapping[event.audience];
                   const Icon = audInfo?.icon || School;
                   const color = audInfo?.color || '#94a3b8';
                   return (
                     <div
                        key={event.id}
                        className={cn(
                        "rounded-md px-1.5 py-0.5 text-xs text-foreground cursor-pointer hover:opacity-80 flex items-center gap-1"
                        )}
                        style={{ backgroundColor: getCategoryColor(event.categoryId) + '33' }} // Add opacity
                        onClick={(e) => { e.stopPropagation(); onOpenEditEventDialog(event); }}
                    >
                    <div className="flex shrink-0">
                        <Icon className="h-3 w-3" style={{color: color}} />
                    </div>
                    <div className="flex-1 truncate">
                            {!event.allDay && <span className="font-semibold">{format(event.start, 'p')}</span>}
                            <span className={cn("ml-1", event.allDay && "font-semibold")}>{event.title}</span>
                    </div>
                    </div>
                   )
                })}
                {(dayEvents.get(format(day, 'yyyy-MM-dd'))?.length || 0) > 3 && (
                    <div className="text-xs text-muted-foreground px-2">
                        +{(dayEvents.get(format(day, 'yyyy-MM-dd'))?.length || 0) - 3} more
                    </div>
                )}
              </div>
               {canCreateEvent && 
                <Button 
                    size="icon" 
                    variant="ghost" 
                    className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {e.stopPropagation(); onOpenNewEventDialog(day)}}
                >
                    <Plus className="h-4 w-4"/>
                </Button>
               }
            </div>
          ))}
        </div>
      </Card>
  );
}
