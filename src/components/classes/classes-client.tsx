"use client";

import { useState, useMemo } from 'react';
import type { SchoolClass, User } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { ClassesTable } from './classes-table';
import { ClassDialog } from './class-dialog';
import { addClass, updateClass, deleteClass, getClasses } from '@/lib/classes';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';

interface ClassesClientProps {
    initialClasses: SchoolClass[];
    initialUsers: User[];
}

export function ClassesClient({ initialClasses, initialUsers }: ClassesClientProps) {
    const [classes, setClasses] = useState(initialClasses);
    const [users, setUsers] = useState(initialUsers);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedClass, setSelectedClass] = useState<SchoolClass | null>(null);
    const { toast } = useToast();
    const router = useRouter();

    const teachers = useMemo(() => users.filter(u => u.role === 'staff'), [users]);
    const students = useMemo(() => users.filter(u => u.role === 'student'), [users]);

    const refreshClasses = async () => {
        const updatedClasses = await getClasses();
        setClasses(updatedClasses);
        router.refresh();
    };

    const handleOpenNewClassDialog = () => {
        setSelectedClass(null);
        setIsDialogOpen(true);
    };

    const handleOpenEditClassDialog = (cls: SchoolClass) => {
        setSelectedClass(cls);
        setIsDialogOpen(true);
    };

    const handleSaveClass = async (data: Omit<SchoolClass, 'id'>) => {
        try {
            if (selectedClass) {
                await updateClass({ ...data, id: selectedClass.id });
                toast({ title: "Class updated!", description: "The class details have been saved." });
            } else {
                await addClass(data);
                toast({ title: "Class created!", description: "The new class has been added." });
            }
            await refreshClasses();
        } catch (error) {
            toast({ variant: 'destructive', title: "Save failed", description: "Could not save the class. Please try again." });
        } finally {
            setIsDialogOpen(false);
        }
    };

    const handleDeleteClass = async (classId: string) => {
        try {
            await deleteClass(classId);
            await refreshClasses();
            toast({ title: "Class deleted", description: "The class has been successfully deleted." });
        } catch (error) {
            toast({ variant: 'destructive', title: "Delete failed", description: "Could not delete the class. Please try again." });
        }
    };

    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle>Class Management</CardTitle>
                    <CardDescription>Create, edit, and manage school classes.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="mb-4 flex justify-end">
                        <Button onClick={handleOpenNewClassDialog}>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Class
                        </Button>
                    </div>
                    <ClassesTable
                        classes={classes}
                        users={users}
                        onEditClass={handleOpenEditClassDialog}
                        onDeleteClass={handleDeleteClass}
                    />
                </CardContent>
            </Card>

            {isDialogOpen && (
                <ClassDialog
                    isOpen={isDialogOpen}
                    onClose={() => setIsDialogOpen(false)}
                    onSave={handleSaveClass}
                    classData={selectedClass}
                    teachers={teachers}
                    students={students}
                />
            )}
        </>
    );
}
