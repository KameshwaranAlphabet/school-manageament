
"use client";

import { useState, useMemo, useTransition } from 'react';
import type { CafeteriaMenu } from '@/types';
import { useAuth } from '@/hooks/use-auth';
import { addDays, startOfWeek, format, isToday, subDays } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, ChevronLeft, ChevronRight, Loader2, CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { MenuDialog } from './menu-dialog';
import { updateMenu, deleteMenu, getWeekMenu } from '@/lib/cafeteria';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';


interface CafeteriaViewProps {
    initialMenu: CafeteriaMenu[];
}

export function CafeteriaView({ initialMenu }: CafeteriaViewProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [menu, setMenu] = useState(initialMenu);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedDay, setSelectedDay] = useState<Date | null>(null);
    const [isPending, startTransition] = useTransition();

    const weekDays = useMemo(() => {
        const start = startOfWeek(currentDate, { weekStartsOn: 1 }); // Monday
        return Array.from({ length: 5 }, (_, i) => addDays(start, i));
    }, [currentDate]);

    const menuByDay = useMemo(() => {
        const map = new Map<string, CafeteriaMenu>();
        menu.forEach(m => map.set(format(m.date, 'yyyy-MM-dd'), m));
        return map;
    }, [menu]);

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
            <div className="flex justify-between items-center p-6 border-b">
                <div className="flex items-center gap-1 rounded-md border p-1">
                     <Button variant="outline" size="icon" className="h-8 w-8" onClick={handlePrevWeek}>
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" className="h-8 w-64 text-base font-semibold">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                         {format(weekDays[0], "MMM d")} - {format(weekDays[4], "MMM d, yyyy")}
                    </Button>
                     <Button variant="outline" size="icon" className="h-8 w-8" onClick={handleNextWeek}>
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
                 <div className="flex items-center gap-2">
                    {isPending && <Loader2 className="h-5 w-5 animate-spin" />}
                    <Button variant="outline" onClick={handleToday}>Today</Button>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 p-6">
                {weekDays.map(day => {
                    const dayKey = format(day, 'yyyy-MM-dd');
                    const dayMenu = menuByDay.get(dayKey);

                    return (
                        <Card key={dayKey} className={cn("flex flex-col transition-all", isToday(day) ? "border-primary ring-2 ring-primary/50" : "hover:shadow-md")}>
                            <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                                <div>
                                    <CardTitle className="text-xl">{format(day, 'eeee')}</CardTitle>
                                    <CardDescription>{format(day, 'do MMMM')}</CardDescription>
                                </div>
                                {isAdmin && (
                                    <div className="flex gap-1">
                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(day)}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        {dayMenu && dayMenu.meals.length > 0 && (
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                     <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            This will clear the menu for this day. You can add a new one later.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDelete(day)} className="bg-destructive hover:bg-destructive/90">
                                                            Clear Menu
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        )}
                                    </div>
                                )}
                            </CardHeader>
                            <CardContent className="flex-grow flex flex-col justify-center gap-4">
                                {(dayMenu && dayMenu.meals.length > 0) ? (
                                    dayMenu.meals.map(meal => (
                                        <div key={meal.type} className="space-y-2">
                                             <h4 className="font-semibold flex items-center gap-2 text-primary">
                                                <Image src={`/icons/meals/${meal.icon}.svg`} alt={meal.icon} width={20} height={20} />
                                                {meal.type}
                                            </h4>
                                            <p className="text-sm text-muted-foreground pl-7">{meal.description}</p>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center text-muted-foreground py-10">
                                        <p>No menu set for today.</p>
                                        {isAdmin && <Button variant="link" size="sm" onClick={() => handleEdit(day)}>Add Menu</Button>}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
            {selectedDay && (
                <MenuDialog
                    isOpen={isDialogOpen}
                    onClose={() => setIsDialogOpen(false)}
                    onSave={handleSave}
                    date={selectedDay}
                    menu={menuByDay.get(format(selectedDay, 'yyyy-MM-dd'))}
                    isSaving={isPending}
                />
            )}
        </>
    );
}
