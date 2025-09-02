"use client";

import { useState, useMemo } from 'react';
import type { User } from '@/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Input } from '../ui/input';

interface ParentSelectorProps {
    studentId: string;
    parents: User[];
    linkedParentIds: string[];
    onParentLinkChange: (studentId: string, parentId: string, isLinked: boolean) => void;
}

export function ParentSelector({ studentId, parents, linkedParentIds, onParentLinkChange }: ParentSelectorProps) {
    const [parentSearch, setParentSearch] = useState('');

    const filteredParents = useMemo(() =>
        parents.filter(p => p.name.toLowerCase().includes(parentSearch.toLowerCase()))
    , [parents, parentSearch]);

    return (
        <div className="flex flex-col gap-2">
            <Input 
                placeholder="Search parents..."
                value={parentSearch}
                onChange={(e) => setParentSearch(e.target.value)}
            />
            <ScrollArea className="h-[460px] w-full rounded-md border p-4">
                 <div className="space-y-4">
                    {filteredParents.length > 0 ? filteredParents.map(parent => (
                        <div key={parent.id} className="flex items-center space-x-3 rounded-md p-2 hover:bg-muted/50 transition-colors">
                            <Checkbox
                                id={`parent-${studentId}-${parent.id}`}
                                checked={linkedParentIds.includes(parent.id)}
                                onCheckedChange={(checked) => onParentLinkChange(studentId, parent.id, !!checked)}
                            />
                            <Label htmlFor={`parent-${studentId}-${parent.id}`} className="font-normal w-full cursor-pointer">
                                <div>
                                    <p className="font-medium">{parent.name}</p>
                                    <p className="text-sm text-muted-foreground">{parent.email}</p>
                                </div>
                            </Label>
                        </div>
                    )) : (
                        <p className="text-sm text-muted-foreground text-center">No parents found.</p>
                    )}
                </div>
            </ScrollArea>
        </div>
    );
}
