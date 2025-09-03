
"use client";

import { useState, useTransition } from 'react';
import type { Room } from '@/types';
import { ResourceManager } from './resource-manager';
import { addRoom, updateRoom, deleteRoom, getRooms } from '@/lib/rooms';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

interface RoomsClientProps {
    initialRooms: Room[];
}

export function RoomsClient({ initialRooms }: RoomsClientProps) {
    const [rooms, setRooms] = useState(initialRooms);
    const [isPending, startTransition] = useTransition();
    const router = useRouter();
    const { toast } = useToast();

    const refreshData = () => {
        startTransition(async () => {
            const data = await getRooms();
            setRooms(data);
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
                title="Room Management"
                description="Add, edit, and delete rooms and labs available for timetables."
                itemName="Room"
                resources={rooms}
                onAdd={(name) => handleAction(addRoom(name), "Room added successfully.", "Failed to add room.")}
                onUpdate={(room) => handleAction(updateRoom(room), "Room updated successfully.", "Failed to update room.")}
                onDelete={(id) => handleAction(deleteRoom(id), "Room deleted successfully.", "Failed to delete room.")}
            />
        </div>
    );
}
