
"use client";

import { useMemo } from 'react';
import type { CafeteriaMenu } from '@/types';
import { startOfWeek, format, isToday, addDays } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';

interface CafeteriaGridProps {
    menu: CafeteriaMenu[];
    currentDate: Date;
    isAdmin: boolean;
    onEdit: (date: Date) => void;
    onDelete: (date: Date) => void;
}

export function CafeteriaGrid({ menu, currentDate, isAdmin, onEdit, onDelete }: CafeteriaGridProps) {
    const weekDays = useMemo(() => {
        const start = startOfWeek(currentDate, { weekStartsOn: 1 }); // Monday
        return Array.from({ length: 5 }, (_, i) => addDays(start, i));
    }, [currentDate]);

    const menuByDay = useMemo(() => {
        const map = new Map<string, CafeteriaMenu>();
        menu.forEach(m => map.set(format(m.date, 'yyyy-MM-dd'), m));
        return map;
    }, [menu]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 p-6">
            {weekDays.map(day => {
                const dayKey = format(day, 'yyyy-MM-dd');
                const dayMenu = menuByDay.get(dayKey);

                return (
                    <Card key={dayKey} className={cn("flex flex-col transition-all", isToday(day) ? "border-primary ring-2 ring-primary/50" : "hover:shadow-md")}>
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle className="text-xl">{format(day, 'eeee')}</CardTitle>
                                    <CardDescription>{format(day, 'do MMMM')}</CardDescription>
                                </div>
                                {isAdmin && (
                                    <div className="flex gap-1">
                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(day)}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        {dayMenu && dayMenu.meals.length > 0 && (
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                                                        <Trash2 className="h-4 w-4" />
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
                                                        <AlertDialogAction onClick={() => onDelete(day)} className="bg-destructive hover:bg-destructive/90">
                                                            Clear Menu
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        )}
                                    </div>
                                )}
                            </div>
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
                                    {isAdmin && <Button variant="link" size="sm" onClick={() => onEdit(day)}>Add Menu</Button>}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
