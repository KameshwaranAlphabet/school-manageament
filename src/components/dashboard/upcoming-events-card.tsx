
"use client";

import type { SchoolEvent } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import Link from 'next/link';
import { format, isToday } from 'date-fns';
import { Calendar } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { getEventCategories } from '@/lib/event-categories';
import { useEffect, useState } from 'react';
import type { EventCategory } from '@/types';

interface UpcomingEventsCardProps {
    events: SchoolEvent[];
}

export function UpcomingEventsCard({ events }: UpcomingEventsCardProps) {
    const [categories, setCategories] = useState<EventCategory[]>([]);

    useEffect(() => {
        const fetchCategories = async () => {
            const fetchedCategories = await getEventCategories();
            setCategories(fetchedCategories);
        };
        fetchCategories();
    }, []);

    const upcomingEvents = events
        .filter(event => new Date(event.start) >= new Date())
        .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
        .slice(0, 10);

    const getCategoryColor = (categoryId: string) => {
        return categories.find(c => c.id === categoryId)?.color || '#94a3b8';
    };
    
    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                    <Calendar className="h-5 w-5 text-primary" />
                    Upcoming Events
                </CardTitle>
                <CardDescription>What's happening at school this week.</CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[280px]">
                    <ul className="space-y-4 pr-4">
                        {upcomingEvents.map(event => (
                            <li key={event.id} className="flex items-start gap-4">
                                <div className="flex flex-col items-center">
                                    <div className="w-12 h-12 flex flex-col items-center justify-center rounded-md bg-muted">
                                        <span className="text-sm font-bold text-primary">{format(event.start, 'MMM')}</span>
                                        <span className="text-xl font-bold">{format(event.start, 'd')}</span>
                                    </div>
                                    <div className="w-1 h-4 bg-muted-foreground/20 mt-1" />
                                </div>
                                <div>
                                    <h4 className="font-semibold">{event.title}</h4>
                                    <p className="text-sm text-muted-foreground">
                                        {isToday(event.start) ? 'Today' : format(event.start, 'eeee')}
                                        {!event.allDay && ` at ${format(event.start, 'p')}`}
                                    </p>
                                    <div className="mt-1 h-2 w-12 rounded-full" style={{ backgroundColor: getCategoryColor(event.categoryId) }} />
                                </div>
                            </li>
                        ))}
                         {upcomingEvents.length === 0 && (
                            <div className="text-center text-muted-foreground py-10">
                                No upcoming events scheduled.
                            </div>
                        )}
                    </ul>
                </ScrollArea>
                 <Button asChild className="w-full mt-6" variant="secondary">
                    <Link href="/calendar">View Full Calendar</Link>
                </Button>
            </CardContent>
        </Card>
    );
}
