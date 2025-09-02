"use client";

import { useState, useMemo, useTransition } from 'react';
import type { User, ParentStudentMapping } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getParentStudentMappings, updateParentStudentMapping } from '@/lib/parent-student-mapping';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { StudentList } from './student-list';
import { ParentSelector } from './parent-selector';
import { Loader2 } from 'lucide-react';
import { Input } from '../ui/input';

interface ParentStudentMappingClientProps {
    initialUsers: User[];
    initialMappings: ParentStudentMapping[];
}

export function ParentStudentMappingClient({ initialUsers, initialMappings }: ParentStudentMappingClientProps) {
    const [users, setUsers] = useState(initialUsers);
    const [mappings, setMappings] = useState(initialMappings);
    const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
    const [studentSearch, setStudentSearch] = useState('');
    const [isPending, startTransition] = useTransition();
    const router = useRouter();
    const { toast } = useToast();

    const students = useMemo(() => users.filter(u => u.role === 'student'), [users]);
    const parents = useMemo(() => users.filter(u => u.role === 'parent'), [users]);
    
    const filteredStudents = useMemo(() => 
        students.filter(s => s.name.toLowerCase().includes(studentSearch.toLowerCase()))
    , [students, studentSearch]);

    const handleSelectStudent = (student: User) => {
        setSelectedStudent(student);
    };

    const handleParentLinkChange = (studentId: string, parentId: string, isLinked: boolean) => {
        startTransition(async () => {
            const currentMapping = mappings.find(m => m.studentId === studentId);
            const currentParentIds = currentMapping?.parentIds || [];
            
            const newParentIds = isLinked
                ? [...currentParentIds, parentId]
                : currentParentIds.filter(id => id !== parentId);

            try {
                await updateParentStudentMapping(studentId, newParentIds);
                const updatedMappings = await getParentStudentMappings();
                setMappings(updatedMappings);
                toast({
                    title: "Mapping updated!",
                    description: "The parent-student relationship has been saved.",
                });
                router.refresh(); 
            } catch (error) {
                toast({
                    variant: 'destructive',
                    title: "Update failed",
                    description: "Could not save the mapping. Please try again.",
                });
            }
        });
    };

    const linkedParentIds = useMemo(() => {
        if (!selectedStudent) return [];
        return mappings.find(m => m.studentId === selectedStudent.id)?.parentIds || [];
    }, [selectedStudent, mappings]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Parent-Student Mapping</CardTitle>
                <CardDescription>Select a student to manage their linked parents. You can use the search boxes to filter students and parents.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-1">
                        <h3 className="text-lg font-semibold mb-2">Students</h3>
                        <Input 
                            placeholder="Search students..."
                            value={studentSearch}
                            onChange={(e) => setStudentSearch(e.target.value)}
                            className="mb-2"
                        />
                        <StudentList 
                            students={filteredStudents} 
                            selectedStudentId={selectedStudent?.id}
                            onSelectStudent={handleSelectStudent}
                        />
                    </div>
                    <div className="md:col-span-2">
                        <div className="flex items-center gap-4 mb-2">
                             <h3 className="text-lg font-semibold">
                                {selectedStudent ? `Linked Parents for ${selectedStudent.name}` : 'Select a Student'}
                            </h3>
                            {isPending && <Loader2 className="h-5 w-5 animate-spin" />}
                        </div>
                        {selectedStudent ? (
                             <ParentSelector 
                                key={selectedStudent.id}
                                studentId={selectedStudent.id}
                                parents={parents}
                                linkedParentIds={linkedParentIds}
                                onParentLinkChange={handleParentLinkChange}
                             />
                        ) : (
                            <div className="flex items-center justify-center h-full border-2 border-dashed rounded-lg">
                                <p className="text-muted-foreground">Select a student from the list to begin.</p>
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
