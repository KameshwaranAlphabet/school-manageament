
"use client";

import { useState, useEffect } from 'react';
import type { TimetableEntry, TimetableViewType, Subject, User, Room, SchoolClass } from '@/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Button } from '../ui/button';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EditableTimetableCellProps {
    entry?: TimetableEntry;
    viewType: TimetableViewType;
    allSubjects: Subject[];
    allTeachers: User[];
    allRooms: Room[];
    allClasses: SchoolClass[];
    onUpdate: (updatedFields: Partial<Omit<TimetableEntry, 'id' | 'day' | 'period'>>) => void;
}

export function EditableTimetableCell({
    entry,
    viewType,
    allSubjects,
    allTeachers,
    allRooms,
    allClasses,
    onUpdate,
}: EditableTimetableCellProps) {
    
    const [subjectId, setSubjectId] = useState(entry?.subjectId || '');
    const [teacherId, setTeacherId] = useState(entry?.teacherId || '');
    const [roomId, setRoomId] = useState(entry?.roomId || '');
    const [classId, setClassId] = useState(entry?.classId || '');
    
    useEffect(() => {
        if (entry) {
            setSubjectId(entry.subjectId);
            setTeacherId(entry.teacherId);
            setRoomId(entry.roomId);
            setClassId(entry.classId);
        } else {
             setSubjectId('');
             setTeacherId('');
             setRoomId('');
             setClassId('');
        }
    }, [entry]);


    const handleUpdate = (field: keyof TimetableEntry, value: string) => {
        const updatedFields: any = {
            subjectId,
            teacherId,
            roomId,
            classId,
            [field]: value === 'none' ? undefined : value,
        };

        if (viewType === 'class') updatedFields.classId = entry?.classId;
        if (viewType === 'teacher') updatedFields.teacherId = entry?.teacherId;
        if (viewType === 'room') updatedFields.roomId = entry?.roomId;
        
        onUpdate(updatedFields);
    }
    
    const handleClear = () => {
        onUpdate({ subjectId: undefined, teacherId: undefined, roomId: undefined, classId: undefined });
    };

    const renderSelect = (
        value: string, 
        onChange: (val: string) => void, 
        placeholder: string, 
        options: {value: string, label: string}[]
    ) => (
         <Select value={value} onValueChange={onChange}>
            <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="none">Clear</SelectItem>
                {options.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );

    return (
        <div className="space-y-1 w-full h-full flex flex-col justify-center">
            {viewType === 'class' && (
                <>
                   {renderSelect(subjectId, (val) => { setSubjectId(val); handleUpdate('subjectId', val) }, "Subject", allSubjects.map(s => ({value: s.id, label: s.name})))}
                   {renderSelect(teacherId, (val) => { setTeacherId(val); handleUpdate('teacherId', val) }, "Teacher", allTeachers.map(t => ({value: t.id, label: t.name})))}
                   {renderSelect(roomId, (val) => { setRoomId(val); handleUpdate('roomId', val) }, "Room", allRooms.map(r => ({value: r.id, label: r.name})))}
                </>
            )}
             {viewType === 'teacher' && (
                <>
                   {renderSelect(subjectId, (val) => { setSubjectId(val); handleUpdate('subjectId', val) }, "Subject", allSubjects.map(s => ({value: s.id, label: s.name})))}
                   {renderSelect(classId, (val) => { setClassId(val); handleUpdate('classId', val) }, "Class", allClasses.map(c => ({value: c.id, label: c.name})))}
                   {renderSelect(roomId, (val) => { setRoomId(val); handleUpdate('roomId', val) }, "Room", allRooms.map(r => ({value: r.id, label: r.name})))}
                </>
            )}
             {viewType === 'room' && (
                <>
                   {renderSelect(classId, (val) => { setClassId(val); handleUpdate('classId', val) }, "Class", allClasses.map(c => ({value: c.id, label: c.name})))}
                   {renderSelect(subjectId, (val) => { setSubjectId(val); handleUpdate('subjectId', val) }, "Subject", allSubjects.map(s => ({value: s.id, label: s.name})))}
                   {renderSelect(teacherId, (val) => { setTeacherId(val); handleUpdate('teacherId', val) }, "Teacher", allTeachers.map(t => ({value: t.id, label: t.name})))}
                </>
            )}
             {entry && (
                <Button variant="ghost" size="icon" onClick={handleClear} className="h-6 w-6 self-end text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-3 w-3" />
                </Button>
            )}
        </div>
    );
}
