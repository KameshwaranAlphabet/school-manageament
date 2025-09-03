
"use client";

import { useState, useMemo } from 'react';
import type { CafeteriaMenu, Meal, MealType } from '@/types';
import { useAuth } from '@/hooks/use-auth';
import { addDays, startOfWeek, format, isToday } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { MenuDialog } from './menu-dialog';
import { updateMenu, deleteMenu, getWeekMenu } from '@/lib/cafeteria';
import { useToast } from '@/hooks/use-toast';

interface CafeteriaViewProps {
    initialMenu: CafeteriaMenu[];
}

const mealIcons: Record<MealType, string> = {
    'Morning Snack': '/icons/croissant.svg',
    'Lunch': '/icons/lunch-box.svg',
};

const mealImages: Record<MealType, string> = {
    'Morning Snack': 'https://picsum.photos/400/200?random=1',
    'Lunch': 'https://picsum.photos/400/200?random=2',
}

export function CafeteriaView({ initialMenu }: CafeteriaViewProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [menu, setMenu] = useState(initialMenu);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedDay, setSelectedDay] = useState<Date | null>(null);

    const weekDays = useMemo(() => {
        const start = startOfWeek(new Date(), { weekStartsOn: 1 }); // Monday
        return Array.from({ length: 5 }, (_, i) => addDays(start, i));
    }, []);

    const menuByDay = useMemo(() => {
        const map = new Map<string, CafeteriaMenu>();
        menu.forEach(m => map.set(format(m.date, 'yyyy-MM-dd'), m));
        return map;
    }, [menu]);

    const isAdmin = user?.role === 'admin';

    const handleEdit = (date: Date) => {
        if (!isAdmin) return;
        setSelectedDay(date);
        setIsDialogOpen(true);
    };
    
    const handleDelete = async (date: Date) => {
        try {
            await deleteMenu(date);
            const updatedMenu = await getWeekMenu(new Date());
            setMenu(updatedMenu);
            toast({
                title: "Menu Deleted",
                description: "The menu for this day has been cleared.",
            });
        } catch (error) {
             toast({
                variant: "destructive",
                title: "Delete Failed",
                description: "Could not delete the menu. Please try again.",
            });
        }
    }

    const handleSave = async (date: Date, meals: Meal[]) => {
        try {
            await updateMenu(date, meals);
            const updatedMenu = await getWeekMenu(new Date());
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
    };

    return (
        <>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {weekDays.map(day => {
                    const dayKey = format(day, 'yyyy-MM-dd');
                    const dayMenu = menuByDay.get(dayKey);

                    return (
                        <Card key={dayKey} className={cn("flex flex-col transition-all", isToday(day) ? "border-primary shadow-lg" : "hover:shadow-md")}>
                            <CardHeader className="flex-row items-center justify-between space-y-0">
                                <div>
                                    <CardTitle className="text-xl">{format(day, 'eeee')}</CardTitle>
                                    <CardDescription>{format(day, 'do MMMM')}</CardDescription>
                                </div>
                                {isAdmin && (
                                     <div className="flex gap-1">
                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(day)}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        {dayMenu && <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDelete(day)}>
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>}
                                    </div>
                                )}
                            </CardHeader>
                            <CardContent className="flex-grow flex flex-col justify-center gap-4">
                                {dayMenu ? (
                                    dayMenu.meals.map(meal => (
                                        <div key={meal.type} className="space-y-2">
                                            <h4 className="font-semibold flex items-center gap-2 text-primary">
                                                <Image src={mealIcons[meal.type]} alt={meal.type} width={20} height={20} />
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
                />
            )}
        </>
    );
}
