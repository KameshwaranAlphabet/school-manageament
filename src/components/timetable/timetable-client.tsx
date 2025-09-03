
"use client";

import { useState, useMemo, useTransition } from 'react';
import type { Timetable, User, SchoolClass, Room, TimetableViewType, TimetableEntry } from '@/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TimetableView } from './timetable-view';
import { getSubjects } from '@/lib/subjects';
import { useEffect } from 'react';
import type { Subject } from '@/types';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { useAuth } from '@/hooks/use-auth';
import { updateTimetableEntry, getTimetables } from '@/lib/timetable';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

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
    const { user } = useAuth();
    const { toast } = useToast();
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const [timetables, setTimetables] = useState(initialTimetables);
    const [viewType, setViewType] = useState<TimetableViewType>('class');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [isEditMode, setIsEditMode] = useState(false);

    const isAdmin = user?.role === 'admin';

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
        if (viewOptions.length > 0 && !selectedId) {
            setSelectedId(viewOptions[0].value);
        }
    }, [viewType, viewOptions, selectedId]);

    const selectedTimetable = useMemo(() => {
        if (!selectedId) return null;
        return timetables.find(t => t.type === viewType && t.refId === selectedId) || null;
    }, [selectedId, viewType, timetables]);
    
    const refreshTimetables = async () => {
        const updatedData = await getTimetables();
        setTimetables(updatedData);
        router.refresh();
    }

    const handleUpdateEntry = (day: TimetableEntry['day'], period: number, updatedFields: Partial<Omit<TimetableEntry, 'id' | 'day' | 'period'>>) => {
        if (!selectedId || !selectedTimetable) return;
        
        startTransition(async () => {
            try {
                await updateTimetableEntry(selectedTimetable.id, day, period, updatedFields);
                await refreshTimetables();
                 toast({
                    title: "Timetable updated",
                    description: `The slot for ${day}, Period ${period} has been saved.`,
                });
            } catch (error) {
                 toast({
                    variant: "destructive",
                    title: "Update Failed",
                    description: "Could not save the timetable entry. Please try again.",
                });
            }
        });
    }


    return (
        <div className="space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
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
                 {isAdmin && (
                    <div className="flex items-center space-x-2">
                        <Switch id="edit-mode" checked={isEditMode} onCheckedChange={setIsEditMode} />
                        <Label htmlFor="edit-mode">Edit Timetable</Label>
                    </div>
                )}
            </div>
            
            <TimetableView 
                timetable={selectedTimetable}
                viewType={viewType}
                allUsers={initialUsers}
                allClasses={initialClasses}
                allRooms={initialRooms}
                allSubjects={subjects}
                isEditMode={isEditMode}
                onUpdateEntry={handleUpdateEntry}
                isLoading={isPending}
            />

        </div>
    );
}
