
"use client";

import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Edit, Check, X, Plus } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Resource {
    id: string;
    name: string;
}

interface ResourceManagerProps<T extends Resource> {
    title: string;
    description: string;
    itemName: string;
    resources: T[];
    onAdd: (name: string) => Promise<any>;
    onUpdate: (resource: T) => Promise<any>;
    onDelete: (id: string) => Promise<any>;
}

export function ResourceManager<T extends Resource>({
    title,
    description,
    itemName,
    resources,
    onAdd,
    onUpdate,
    onDelete
}: ResourceManagerProps<T>) {

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingName, setEditingName] = useState('');
    const [newName, setNewName] = useState('');

    const handleStartEdit = (resource: T) => {
        setEditingId(resource.id);
        setEditingName(resource.name);
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setEditingName('');
    };

    const handleSaveEdit = async () => {
        if (!editingId || !editingName.trim()) return;
        await onUpdate({ id: editingId, name: editingName } as T);
        handleCancelEdit();
    };

    const handleAddNew = async () => {
        if (!newName.trim()) return;
        await onAdd(newName);
        setNewName('');
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="mb-4 flex gap-2">
                    <Input
                        placeholder={`New ${itemName} name...`}
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddNew()}
                    />
                    <Button onClick={handleAddNew}>
                        <Plus className="mr-2 h-4 w-4" /> Add {itemName}
                    </Button>
                </div>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{itemName} Name</TableHead>
                                <TableHead className="w-[120px] text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                    </Table>
                    <ScrollArea className="h-[calc(100vh-450px)]">
                        <Table>
                            <TableBody>
                                {resources.map(resource => (
                                    <TableRow key={resource.id}>
                                        <TableCell>
                                            {editingId === resource.id ? (
                                                <Input
                                                    value={editingName}
                                                    onChange={(e) => setEditingName(e.target.value)}
                                                    onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit()}
                                                    autoFocus
                                                />
                                            ) : (
                                                resource.name
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right space-x-2">
                                            {editingId === resource.id ? (
                                                <>
                                                    <Button variant="ghost" size="icon" onClick={handleSaveEdit}>
                                                        <Check className="h-4 w-4 text-green-500" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" onClick={handleCancelEdit}>
                                                        <X className="h-4 w-4 text-red-500" />
                                                    </Button>
                                                </>
                                            ) : (
                                                <>
                                                    <Button variant="ghost" size="icon" onClick={() => handleStartEdit(resource)}>
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button variant="ghost" size="icon">
                                                                <Trash2 className="h-4 w-4 text-destructive" />
                                                            </Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                                <AlertDialogDescription>
                                                                    This action cannot be undone. This will permanently delete this {itemName}.
                                                                </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                <AlertDialogAction onClick={() => onDelete(resource.id)} className="bg-destructive hover:bg-destructive/90">
                                                                    Delete
                                                                </AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                </>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                </div>
            </CardContent>
        </Card>
    );
}
