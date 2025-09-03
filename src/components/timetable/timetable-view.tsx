
"use client";

import type { Timetable, TimetableViewType, User, SchoolClass, Room, Subject, TimetableEntry } from '@/types';
import { Card, CardContent } from '../ui/card';
import { cn } from '@/lib/utils';
import { Book, User as UserIcon, MapPin } from 'lucide-react';

interface TimetableViewProps {
    timetable: Timetable | null;
    viewType: TimetableViewType;
    allUsers: User[];
    allClasses: SchoolClass[];
    allRooms: Room[];
    allSubjects: Subject[];
}

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const periods = Array.from({ length: 8 }, (_, i) => i + 1);

export function TimetableView({ 
    timetable, 
    viewType,
    allUsers,
    allClasses,
    allRooms,
    allSubjects
}: TimetableViewProps) {

    const getEntryForCell = (day: string, period: number): TimetableEntry | undefined => {
        return timetable?.entries.find(e => e.day === day && e.period === period);
    };

    const getSubjectName = (id: string) => allSubjects.find(s => s.id === id)?.name || 'Unknown';
    const getTeacherName = (id: string) => allUsers.find(u => u.id === id)?.name || 'Unknown';
    const getRoomName = (id: string) => allRooms.find(r => r.id === id)?.name || 'Unknown';
    const getClassName = (id: string) => allClasses.find(c => c.id === id)?.name || 'Unknown';

    const renderCellContent = (entry: TimetableEntry) => {
        let mainText = '';
        let subText1 = '';
        let subText2 = '';

        switch (viewType) {
            case 'class':
                mainText = getSubjectName(entry.subjectId);
                subText1 = getTeacherName(entry.teacherId);
                subText2 = getRoomName(entry.roomId);
                break;
            case 'teacher':
                mainText = getSubjectName(entry.subjectId);
                subText1 = getClassName(entry.classId);
                subText2 = getRoomName(entry.roomId);
                break;
            case 'room':
                mainText = getClassName(entry.classId);
                subText1 = getTeacherName(entry.teacherId);
                subText2 = getSubjectName(entry.subjectId);
                break;
        }

        return (
            <div className="flex flex-col justify-center items-start text-left w-full h-full">
                <p className="font-bold text-sm leading-tight">{mainText}</p>
                <div className="text-xs text-muted-foreground mt-1 space-y-0.5">
                    <p className="flex items-center gap-1"><UserIcon className="w-3 h-3" />{subText1}</p>
                    <p className="flex items-center gap-1"><MapPin className="w-3 h-3" />{subText2}</p>
                </div>
            </div>
        );
    }
    
    if (!timetable) {
        return (
            <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                    <p>No timetable available for this selection.</p>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardContent className="p-2">
                <div className="grid grid-cols-[auto_repeat(8,1fr)] grid-rows-[auto_repeat(5,1fr)] gap-px bg-border rounded-lg overflow-hidden">
                    {/* Header corner */}
                    <div className="p-2 bg-card"></div>
                    
                    {/* Period headers */}
                    {periods.map(period => (
                        <div key={`period-${period}`} className="p-2 text-center font-semibold bg-card">
                            Period {period}
                        </div>
                    ))}

                    {/* Day headers and cells */}
                    {daysOfWeek.map(day => (
                        <React.Fragment key={day}>
                            <div className="p-2 text-center font-semibold bg-card flex items-center justify-center">
                                {day}
                            </div>
                            {periods.map(period => {
                                const entry = getEntryForCell(day, period);
                                return (
                                    <div key={`${day}-${period}`} className={cn(
                                        "p-2 bg-card min-h-[80px] transition-colors hover:bg-muted/50",
                                        entry ? 'flex' : 'flex items-center justify-center text-muted-foreground/50'
                                    )}>
                                        {entry ? renderCellContent(entry) : "-"}
                                    </div>
                                )
                            })}
                        </React.Fragment>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}

// Add this to avoid issues with React.Fragment
import React from 'react';
