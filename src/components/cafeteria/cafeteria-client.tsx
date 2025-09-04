
"use client";

import { useState, useTransition } from 'react';
import type { CafeteriaMenu } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { addDays, subDays } from 'date-fns';
import { getWeekMenu, updateMenu, deleteMenu } from '@/lib/cafeteria';
import { CafeteriaControls } from './cafeteria-controls';
import { Card } from '@/components/ui/card';
import { CafeteriaGrid } from './cafeteria-grid';
import { MenuDialog } from './menu-dialog';
import { useAuth } from '@/hooks/use-auth';

interface CafeteriaClientProps {
    initialMenu: CafeteriaMenu[];
}

export function CafeteriaClient({ initialMenu }: CafeteriaClientProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [menu, setMenu] = useState(initialMenu);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedDay, setSelectedDay] = useState<Date | null>(null);
    const [isPending, startTransition] = useTransition();

    const isAdmin = user?.role === 'admin';

    const fetchMenuForWeek = (date: Date) => {
        startTransition(async () => {
            const newMenu = await getWeekMenu(date);
            setMenu(newMenu);
        });
    };

    const handlePrevWeek = () => {
        const newDate = subDays(currentDate, 7);
        setCurrentDate(newDate);
        fetchMenuForWeek(newDate);
    };

    const handleNextWeek = () => {
        const newDate = addDays(currentDate, 7);
        setCurrentDate(newDate);
        fetchMenuForWeek(newDate);
    };

    const handleToday = () => {
        const newDate = new Date();
        setCurrentDate(newDate);
        fetchMenuForWeek(newDate);
    };
    
    const handleEdit = (date: Date) => {
        if (!isAdmin) return;
        setSelectedDay(date);
        setIsDialogOpen(true);
    };
    
    const handleDelete = async (date: Date) => {
        startTransition(async () => {
            try {
                await deleteMenu(date);
                const updatedMenu = await getWeekMenu(currentDate);
                setMenu(updatedMenu);
                toast({
                    title: "Menu Cleared",
                    description: "The menu for this day has been cleared.",
                });
            } catch (error) {
                 toast({
                    variant: "destructive",
                    title: "Delete Failed",
                    description: "Could not clear the menu. Please try again.",
                });
            }
        });
    }

    const handleSave = async (date: Date, meals: any) => { // 'any' because Meal type in dialog is slightly different
        startTransition(async () => {
            try {
                await updateMenu(date, meals);
                const updatedMenu = await getWeekMenu(currentDate);
                setMenu(updatedMenu);
                 toast({
                    title: "Menu Updated",
                    description: "The cafeteria menu has been successfully saved.",
                });
            } catch (error) {
                 toast({
                    variant: "destructive",
                    title: "Update Failed",
                    description: "Could not save the menu. Please try again.",
                });
            } finally {
                setIsDialogOpen(false);
            }
        });
    };

    return (
        <>
            <CafeteriaControls 
                currentDate={currentDate}
                onPrevWeek={handlePrevWeek}
                onNextWeek={handleNextWeek}
                onToday={handleToday}
                isPending={isPending}
            />
            <Card className="shadow-2xl mt-6">
                <CafeteriaGrid 
                    menu={menu}
                    currentDate={currentDate}
                    isAdmin={isAdmin}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            </Card>

            {selectedDay && (
                <MenuDialog
                    isOpen={isDialogOpen}
                    onClose={() => setIsDialogOpen(false)}
                    onSave={handleSave}
                    date={selectedDay}
                    menu={menu.find(m => m.date.getTime() === selectedDay.getTime())}
                    isSaving={isPending}
                />
            )}
        </>
    );
}
