
"use client";

import type { User } from '@/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { getUserInitials, getUserColor } from '@/lib/utils';

interface StudentListProps {
    students: User[];
    selectedStudentId: string | null;
    onSelectStudent: (student: User) => void;
}

export function StudentList({ students, selectedStudentId, onSelectStudent }: StudentListProps) {
    
    return (
        <ScrollArea className="h-[500px] w-full rounded-md border">
            <div className="p-2">
                {students.map(student => (
                    <button
                        key={student.id}
                        onClick={() => onSelectStudent(student)}
                        className={cn(
                            "w-full text-left p-2 rounded-md transition-colors flex items-center gap-3",
                            selectedStudentId === student.id 
                                ? "bg-primary text-primary-foreground"
                                : "hover:bg-accent"
                        )}
                    >
                         <Avatar className="h-8 w-8">
                            <AvatarImage src={student.avatarUrl} alt={student.name} />
                            <AvatarFallback className={getUserColor(student.name, selectedStudentId === student.id)}>{getUserInitials(student.name)}</AvatarFallback>
                        </Avatar>
                        {student.name}
                    </button>
                ))}
            </div>
        </ScrollArea>
    );
}
