
"use client";

import type { PointEvent, User, House, PointCriterion } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { TrendingDown, TrendingUp, History } from "lucide-react";
import { ScrollArea } from "../ui/scroll-area";
import { getUserInitials, getUserColor } from "@/lib/utils";

interface RecentEventsProps {
    events: PointEvent[];
    allUsers: User[];
    houses: House[];
    criteria: PointCriterion[];
}

export function RecentEvents({ events, allUsers, houses, criteria }: RecentEventsProps) {

    const getUserById = (id: string) => allUsers.find(u => u.id === id);
    const getCriterionById = (id: string) => criteria.find(c => c.id === id);
    const getHouseById = (id?: string) => houses.find(h => h.id === id);
    
    return (
        <Card className="flex flex-col h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <History className="h-6 w-6 text-primary" />
                    Recent Activity
                </CardTitle>
                <CardDescription>Latest point awards and deductions.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col p-0">
                <ScrollArea className="flex-grow h-[356px] px-6">
                    <ul className="space-y-4">
                    {events.map(event => {
                        const student = getUserById(event.studentId);
                        const assigner = getUserById(event.assignedBy);
                        const criterion = getCriterionById(event.criteriaId);
                        const house = getHouseById(student?.houseId);

                        if (!student || !criterion) return null;

                        return (
                                <li key={event.id} className="flex items-center gap-4">
                                    <Avatar className="h-10 w-10 border-2" style={{ borderColor: house?.color }}>
                                        <AvatarImage src={student.avatarUrl} />
                                        <AvatarFallback className={getUserColor(student.name)}>{getUserInitials(student.name)}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <p className="text-sm">
                                            <span className="font-semibold">{student.name}</span>
                                            <span className={event.points > 0 ? 'text-green-600' : 'text-red-600'}>
                                                {event.points > 0 ? ` earned ${event.points} points` : ` lost ${Math.abs(event.points)} points`}
                                            </span>
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            For "{criterion.name}" by {assigner?.name} &bull; {formatDistanceToNow(event.timestamp, { addSuffix: true })}
                                        </p>
                                    </div>
                                    {event.points > 0 ? (
                                        <TrendingUp className="h-5 w-5 text-green-500" />
                                    ) : (
                                        <TrendingDown className="h-5 w-5 text-red-500" />
                                    )}
                                </li>
                        )
                    })}
                    </ul>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
