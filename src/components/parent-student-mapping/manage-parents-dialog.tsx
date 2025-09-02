"use client";

import { useState, useEffect } from 'react';
import type { User } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2 } from 'lucide-react';

interface ManageParentsDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (studentId: string, parentIds: string[]) => void;
    student: User;
    parents: User[];
    initialParentIds: string[];
}

export function ManageParentsDialog({ isOpen, onClose, onSave, student, parents, initialParentIds }: ManageParentsDialogProps) {
    const [selectedParentIds, setSelectedParentIds] = useState<string[]>(initialParentIds);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setSelectedParentIds(initialParentIds);
    }, [initialParentIds]);

    const handleCheckboxChange = (parentId: string, checked: boolean) => {
        setSelectedParentIds(prev => {
            if (checked) {
                return [...prev, parentId];
            } else {
                return prev.filter(id => id !== parentId);
            }
        });
    };

    const handleSave = () => {
        setIsSaving(true);
        onSave(student.id, selectedParentIds);
        // isSaving will be reset by the parent component closing the dialog
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Manage Parents for {student.name}</DialogTitle>
                    <DialogDescription>
                        Select the parent(s) to be linked to this student.
                    </DialogDescription>
                </DialogHeader>
                
                <ScrollArea className="h-72 w-full rounded-md border p-4">
                    <div className="space-y-4">
                        {parents.length > 0 ? parents.map(parent => (
                            <div key={parent.id} className="flex items-center space-x-2">
                                <Checkbox
                                    id={`parent-${parent.id}`}
                                    checked={selectedParentIds.includes(parent.id)}
                                    onCheckedChange={(checked) => handleCheckboxChange(parent.id, !!checked)}
                                />
                                <Label htmlFor={`parent-${parent.id}`} className="font-normal">
                                    {parent.name} ({parent.email})
                                </Label>
                            </div>
                        )) : (
                            <p className="text-sm text-muted-foreground text-center">No parents available to link.</p>
                        )}
                    </div>
                </ScrollArea>
                
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
                        Cancel
                    </Button>
                    <Button type="button" onClick={handleSave} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
