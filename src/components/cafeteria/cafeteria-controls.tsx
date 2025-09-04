
"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Loader2, CalendarIcon } from "lucide-react";
import { format, startOfWeek } from "date-fns";

interface CafeteriaControlsProps {
    currentDate: Date;
    onPrevWeek: () => void;
    onNextWeek: () => void;
    onToday: () => void;
    isPending: boolean;
}

export function CafeteriaControls({
    currentDate,
    onPrevWeek,
    onNextWeek,
    onToday,
    isPending,
}: CafeteriaControlsProps) {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 }); // Monday
    const end = addDays(start, 4);

    return (
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-1 rounded-md border p-1 bg-card">
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={onPrevWeek}>
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="ghost" className="h-8 w-64 text-base font-semibold">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(start, "MMM d")} - {format(end, "MMM d, yyyy")}
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={onNextWeek}>
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
            <div className="flex items-center gap-2">
                {isPending && <Loader2 className="h-5 w-5 animate-spin" />}
                <Button variant="outline" onClick={onToday}>Today</Button>
            </div>
        </div>
    );
}

function addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
}
