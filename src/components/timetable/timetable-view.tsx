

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
const periods = Array.from({ length: 8 }, (_, i) => i + 1);

const BreakColumn = ({ title, icon: Icon, className }: { title: string, icon: React.ElementType, className?: string }) => (
    <div className={cn("flex flex-col items-center justify-center h-full text-muted-foreground bg-muted/30 p-1", className)}>
        <Icon className="w-6 h-6" />
        <span className="text-sm font-semibold mt-2 writing-mode-vertical-rl rotate-180">{title}</span>
    </div>
);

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
                <div className="grid gap-px bg-border rounded-lg overflow-hidden" 
                     style={{ gridTemplateColumns: 'auto repeat(2, 1fr) auto repeat(2, 1fr) auto repeat(4, 1fr)'}}>
                    {/* Header Row */}
                    <div className="p-2 bg-card row-start-1 col-start-1"></div>
                    {periods.slice(0, 2).map(p => <div key={`ph-${p}`} className="p-2 text-center font-semibold bg-card min-w-[100px] row-start-1">Period {p}</div>)}
                    <div className="p-2 text-center font-semibold bg-card row-start-1"></div>
                    {periods.slice(2, 4).map(p => <div key={`ph-${p}`} className="p-2 text-center font-semibold bg-card min-w-[100px] row-start-1">Period {p}</div>)}
                     <div className="p-2 text-center font-semibold bg-card row-start-1"></div>
                    {periods.slice(4).map(p => <div key={`ph-${p}`} className="p-2 text-center font-semibold bg-card min-w-[100px] row-start-1">Period {p}</div>)}

                    {/* Day Rows and Content */}
                    {daysOfWeek.map((day, dayIndex) => (
                        <React.Fragment key={day}>
                            <div className="p-2 text-center font-semibold bg-card flex items-center justify-center" style={{gridRow: dayIndex + 2}}>
                                {day}
                            </div>
                            {periods.map(period => {
                                const entry = getEntryForCell(day, period);
                                return (
                                    <div key={`${day}-period-${period}`} className={cn(
                                        "bg-card min-h-[90px] transition-colors",
                                        isEditMode && "p-1",
                                        !entry && "flex items-center justify-center text-muted-foreground/50",
                                        !isEditMode && "hover:bg-muted/50 p-0"
                                    )} style={{gridRow: dayIndex + 2}}>
                                        {isEditMode ? (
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

                    {/* Break Columns */}
                    <div className="row-start-1 row-span-full col-start-4 bg-card">
                         <BreakColumn title="Snack Break" icon={Coffee} />
                    </div>
                    <div className="row-start-1 row-span-full col-start-7 bg-card">
                        <BreakColumn title="Lunch Break" icon={Sandwich} />
                    </div>

                </div>
            </CardContent>
        </Card>
    );
}
