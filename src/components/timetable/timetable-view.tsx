

"use client";

import type { Timetable, TimetableViewType, User, SchoolClass, Room, Subject, TimetableEntry } from '@/types';
import { Card, CardContent } from '../ui/card';
import { cn } from '@/lib/utils';
import { Book, User as UserIcon, MapPin, Loader2, Coffee, Sandwich } from 'lucide-react';
import React from 'react';
import { EditableTimetableCell } from './editable-timetable-cell';

interface TimetableViewProps {
    timetable: Timetable | null;
    viewType: TimetableViewType;
    allUsers: User[];
    allClasses: SchoolClass[];
    allRooms: Room[];
    allSubjects: Subject[];
    isEditMode: boolean;
    onUpdateEntry: (day: TimetableEntry['day'], period: number, updatedFields: Partial<Omit<TimetableEntry, 'id' | 'day' | 'period'>>) => void;
    isLoading: boolean;
}

const daysOfWeek: TimetableEntry['day'][] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const periods = Array.from({ length: 10 }, (_, i) => i + 1);
const BREAK_SUBJECT_ID = 'sub-break';
const LUNCH_SUBJECT_ID = 'sub-lunch';

export function TimetableView({ 
    timetable, 
    viewType,
    allUsers,
    allClasses,
    allRooms,
    allSubjects,
    isEditMode,
    onUpdateEntry,
    isLoading,
}: TimetableViewProps) {

    const getEntryForCell = (day: string, period: number): TimetableEntry | undefined => {
        return timetable?.entries.find(e => e.day === day && e.period === period);
    };

    const getSubjectName = (id?: string) => id ? (allSubjects.find(s => s.id === id)?.name || 'Unknown') : 'Select Subject';
    const getTeacherName = (id?: string) => id ? (allUsers.find(u => u.id === id)?.name || 'Unknown') : 'Select Teacher';
    const getRoomName = (id?: string) => id ? (allRooms.find(r => r.id === id)?.name || 'Unknown') : 'Select Room';
    const getClassName = (id?: string) => id ? (allClasses.find(c => c.id === id)?.name || 'Unknown') : 'Select Class';

    const renderCellContent = (entry: TimetableEntry) => {
        if (entry.subjectId === BREAK_SUBJECT_ID) {
            return (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <Coffee className="w-5 h-5" />
                    <span className="text-xs font-medium mt-1">Snack Break</span>
                </div>
            )
        }
        if (entry.subjectId === LUNCH_SUBJECT_ID) {
             return (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <Sandwich className="w-5 h-5" />
                    <span className="text-xs font-medium mt-1">Lunch Break</span>
                </div>
            )
        }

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
            <div className="flex flex-col justify-center items-start text-left w-full h-full p-2">
                <p className="font-bold text-sm leading-tight">{mainText}</p>
                <div className="text-xs text-muted-foreground mt-1 space-y-0.5">
                    <p className="flex items-center gap-1"><UserIcon className="w-3 h-3" />{subText1}</p>
                    <p className="flex items-center gap-1"><MapPin className="w-3 h-3" />{subText2}</p>
                </div>
            </div>
        );
    }
    
    if (!timetable && !isEditMode) {
        return (
            <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                    <p>No timetable available for this selection.</p>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="relative">
             {isLoading && (
                <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
                    <Loader2 className="h-8 w-8 animate-spin" />
                </div>
            )}
            <CardContent className="p-2">
                <div className="grid grid-cols-[auto_repeat(10,1fr)] grid-rows-[auto_repeat(5,1fr)] gap-px bg-border rounded-lg overflow-hidden">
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
                                const isBreak = entry?.subjectId === BREAK_SUBJECT_ID || entry?.subjectId === LUNCH_SUBJECT_ID;
                                
                                return (
                                    <div key={`${day}-${period}`} className={cn(
                                        "bg-card min-h-[90px] transition-colors",
                                        isEditMode && !isBreak && "p-1",
                                        isBreak && "bg-muted/30",
                                        !entry && "flex items-center justify-center text-muted-foreground/50",
                                        !isEditMode && "hover:bg-muted/50 p-0"
                                    )}>
                                        {isEditMode && !isBreak ? (
                                            <EditableTimetableCell 
                                                entry={entry}
                                                viewType={viewType}
                                                allSubjects={allSubjects}
                                                allTeachers={allUsers.filter(u => u.role === 'staff')}
                                                allRooms={allRooms}
                                                allClasses={allClasses}
                                                onUpdate={(fields) => onUpdateEntry(day, period, fields)}
                                            />
                                        ) : entry ? renderCellContent(entry) : "-"}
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


