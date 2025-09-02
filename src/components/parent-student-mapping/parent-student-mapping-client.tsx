"use client";

import { useState, useMemo } from 'react';
import type { User, ParentStudentMapping } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ParentStudentMappingTable } from './parent-student-mapping-table';
import { ManageParentsDialog } from './manage-parents-dialog';
import { updateParentStudentMapping, getParentStudentMappings } from '@/lib/parent-student-mapping';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

interface ParentStudentMappingClientProps {
    initialUsers: User[];
    initialMappings: ParentStudentMapping[];
}

export function ParentStudentMappingClient({ initialUsers, initialMappings }: ParentStudentMappingClientProps) {
    const [users, setUsers] = useState(initialUsers);
    const [mappings, setMappings] = useState(initialMappings);
    const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const router = useRouter();
    const { toast } = useToast();

    const students = useMemo(() => users.filter(u => u.role === 'student'), [users]);
    const parents = useMemo(() => users.filter(u => u.role === 'parent'), [users]);

    const handleManageParents = (student: User) => {
        setSelectedStudent(student);
        setIsDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setSelectedStudent(null);
        setIsDialogOpen(false);
    };

    const handleSaveMapping = async (studentId: string, parentIds: string[]) => {
        try {
            await updateParentStudentMapping(studentId, parentIds);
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
        } finally {
            handleCloseDialog();
        }
    };

    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle>Parent-Student Mapping</CardTitle>
                    <CardDescription>Link parent accounts to their children.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ParentStudentMappingTable
                        students={students}
                        users={users}
                        mappings={mappings}
                        onManageParents={handleManageParents}
                    />
                </CardContent>
            </Card>
            {isDialogOpen && selectedStudent && (
                <ManageParentsDialog
                    isOpen={isDialogOpen}
                    onClose={handleCloseDialog}
                    onSave={handleSaveMapping}
                    student={selectedStudent}
                    parents={parents}
                    initialParentIds={mappings.find(m => m.studentId === selectedStudent.id)?.parentIds || []}
                />
            )}
        </>
    );
}
