
"use client";

import { useState, useMemo } from 'react';
import type { Timetable, User, SchoolClass, Room, TimetableViewType } from '@/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TimetableView } from './timetable-view';
import { getSubjects } from '@/lib/subjects';
import { useEffect } from 'react';
import type { Subject } from '@/types';

interface TimetableClientProps {
    initialTimetables: Timetable[];
    initialUsers: User[];
    initialClasses: SchoolClass[];
    initialRooms: Room[];
}

export function TimetableClient({ 
    initialTimetables, 
    initialUsers, 
    initialClasses, 
    initialRooms 
}: TimetableClientProps) {
    const [viewType, setViewType] = useState<TimetableViewType>('class');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [subjects, setSubjects] = useState<Subject[]>([]);

     useEffect(() => {
        const fetchSubjects = async () => {
            const fetchedSubjects = await getSubjects();
            setSubjects(fetchedSubjects);
        };
        fetchSubjects();
    }, []);

    const viewOptions = useMemo(() => {
        switch (viewType) {
            case 'class':
                return initialClasses.map(c => ({ value: c.id, label: c.name }));
            case 'teacher':
                return initialUsers.filter(u => u.role === 'staff').map(u => ({ value: u.id, label: u.name }));
            case 'room':
                return initialRooms.map(r => ({ value: r.id, label: r.name }));
        }
    }, [viewType, initialClasses, initialUsers, initialRooms]);

    useEffect(() => {
        if (viewOptions.length > 0) {
            setSelectedId(viewOptions[0].value);
        } else {
            setSelectedId(null);
        }
    }, [viewType, viewOptions]);

    const selectedTimetable = useMemo(() => {
        if (!selectedId) return null;
        return initialTimetables.find(t => t.type === viewType && t.refId === selectedId) || null;
    }, [selectedId, viewType, initialTimetables]);


    return (
        <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
                <Select value={viewType} onValueChange={(v) => setViewType(v as TimetableViewType)}>
                    <SelectTrigger className="w-full md:w-[180px]">
                        <SelectValue placeholder="Select view type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="class">Class View</SelectItem>
                        <SelectItem value="teacher">Teacher View</SelectItem>
                        <SelectItem value="room">Room View</SelectItem>
                    </SelectContent>
                </Select>
                 <Select value={selectedId || ''} onValueChange={setSelectedId}>
                    <SelectTrigger className="w-full md:w-[300px]">
                        <SelectValue placeholder={`Select a ${viewType}...`} />
                    </SelectTrigger>
                    <SelectContent>
                        {viewOptions.map(opt => (
                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            
            <TimetableView 
                timetable={selectedTimetable}
                viewType={viewType}
                allUsers={initialUsers}
                allClasses={initialClasses}
                allRooms={initialRooms}
                allSubjects={subjects}
            />

        </div>
    );
}
