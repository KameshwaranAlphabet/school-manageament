
"use client";

import { useState, useTransition } from 'react';
import type { Subject } from '@/types';
import { ResourceManager } from './resource-manager';
import { addSubject, updateSubject, deleteSubject, getSubjects } from '@/lib/subjects';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

interface SubjectsClientProps {
    initialSubjects: Subject[];
}

export function SubjectsClient({ initialSubjects }: SubjectsClientProps) {
    const [subjects, setSubjects] = useState(initialSubjects);
    const [isPending, startTransition] = useTransition();
    const router = useRouter();
    const { toast } = useToast();

    const refreshData = () => {
        startTransition(async () => {
            const data = await getSubjects();
            setSubjects(data);
            router.refresh();
        });
    };

    const handleAction = async (action: Promise<any>, successMessage: string, errorMessage: string) => {
        try {
            await action;
            toast({ title: "Success", description: successMessage });
            refreshData();
        } catch (error) {
            toast({ variant: 'destructive', title: "Error", description: errorMessage });
        }
    };
    
    return (
        <div className="relative">
            {isPending && (
                <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
                    <Loader2 className="h-8 w-8 animate-spin" />
                </div>
            )}
            <ResourceManager
                title="Subject Management"
                description="Add, edit, and delete subjects available for timetables."
                itemName="Subject"
                resources={subjects}
                onAdd={(name) => handleAction(addSubject(name), "Subject added successfully.", "Failed to add subject.")}
                onUpdate={(subject) => handleAction(updateSubject(subject), "Subject updated successfully.", "Failed to update subject.")}
                onDelete={(id) => handleAction(deleteSubject(id), "Subject deleted successfully.", "Failed to delete subject.")}
            />
        </div>
    );
}
