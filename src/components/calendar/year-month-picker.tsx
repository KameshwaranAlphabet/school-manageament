
"use client";

import { useState } from 'react';
import { format, setMonth, setYear } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface YearMonthPickerProps {
    currentDate: Date;
    onDateChange: (date: Date) => void;
    onPrevMonth: () => void;
    onNextMonth: () => void;
}

export function YearMonthPicker({ currentDate, onDateChange, onPrevMonth, onNextMonth }: YearMonthPickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [pickerYear, setPickerYear] = useState(currentDate.getFullYear());

    const months = Array.from({ length: 12 }, (_, i) => ({
        value: i,
        label: format(new Date(0, i), 'MMMM'),
    }));

    const handleMonthSelect = (monthIndex: number) => {
        const newDate = setMonth(setYear(currentDate, pickerYear), monthIndex);
        onDateChange(newDate);
        setIsOpen(false);
    };

    return (
        <div className="flex items-center gap-1 rounded-md border p-1">
             <Button variant="outline" size="icon" className="h-8 w-8" onClick={onPrevMonth}>
                <ChevronLeft className="h-4 w-4" />
            </Button>
            <Popover open={isOpen} onOpenChange={setIsOpen}>
                <PopoverTrigger asChild>
                    <Button variant="ghost" className="h-8 w-48 text-base font-semibold">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {format(currentDate, 'MMMM yyyy')}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-2">
                    <div className="flex items-center justify-between mb-2">
                        <Button variant="ghost" size="icon" onClick={() => setPickerYear(y => y - 1)}>
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <div className="font-bold">{pickerYear}</div>
                        <Button variant="ghost" size="icon" onClick={() => setPickerYear(y => y + 1)}>
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                        {months.map(month => (
                            <Button
                                key={month.value}
                                variant={currentDate.getMonth() === month.value && currentDate.getFullYear() === pickerYear ? 'default' : 'ghost'}
                                size="sm"
                                onClick={() => handleMonthSelect(month.value)}
                            >
                                {month.label.substring(0, 3)}
                            </Button>
                        ))}
                    </div>
                </PopoverContent>
            </Popover>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={onNextMonth}>
                <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
    );
}

